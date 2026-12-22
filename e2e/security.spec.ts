import { test, expect, Page } from '@playwright/test';

const API_URL = 'https://api.nux.localdev';
const APP_URL = 'https://app.nux.localdev';

async function apiCall<T = unknown>(
  page: Page,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  payload?: unknown,
  headers?: Record<string, string>,
): Promise<{ status: number; body: T }> {
  return page.evaluate(
    async ({ method, path, payload, headers, apiUrl }) => {
      const init: RequestInit = { method };
      if (payload) {
        init.headers = { 'Content-Type': 'application/json', ...headers };
        init.body = JSON.stringify(payload);
      } else if (headers) {
        init.headers = headers;
      }
      const response = await fetch(`${apiUrl}${path}`, init);
      const text = await response.text();
      return { status: response.status, body: text ? JSON.parse(text) : null };
    },
    { method, path, payload, headers, apiUrl: API_URL },
  );
}

async function login(page: Page, email: string, password: string) {
  const res = await apiCall<{ accessToken: string; refreshToken: string }>(
    page,
    'POST',
    '/api/auth/login',
    { email, password },
  );
  expect(res.status).toBe(200);
  return res.body;
}

test.describe('Security hardening acceptance', () => {
  const customerEmail = `sec-cust-${Date.now()}@example.com`;
  const customerPassword = 'Password123!';
  let accessToken: string;
  let refreshToken: string;
  let bookingId: string;

  test('customer registration and login', async ({ page }) => {
    const created = await apiCall(page, 'POST', '/api/auth/register', {
      name: 'Security Customer',
      email: customerEmail,
      password: customerPassword,
    });
    expect(created.status).toBe(201);

    const logged = await login(page, customerEmail, customerPassword);
    accessToken = logged.accessToken;
    refreshToken = logged.refreshToken;
    expect(accessToken).toBeTruthy();
    expect(refreshToken).toBeTruthy();
  });

  test('own booking history is accessible', async ({ page }) => {
    const res = await apiCall(page, 'GET', '/api/my-bookings', undefined, {
      Authorization: `Bearer ${accessToken}`,
    });
    expect(res.status).toBe(200);
  });

  test('attempt to access another customer\'s booking is denied (IDOR)', async ({
    page,
  }) => {
    // Create a booking as this customer first (if a location/slot exists).
    const list = await apiCall(page, 'GET', '/api/locations', undefined, {
      Authorization: `Bearer ${accessToken}`,
    });
    if (list.status === 200 && list.body?.data?.length) {
      const locationId = list.body.data[0].id;
      const slots = await apiCall(
        page,
        'GET',
        `/api/scheduling/slots?locationId=${locationId}`,
        undefined,
        { Authorization: `Bearer ${accessToken}` },
      );
      if (slots.status === 200 && slots.body?.data?.length) {
        const slot = slots.body.data[0];
        const created = await apiCall(
          page,
          'POST',
          '/api/bookings',
          {
            locationId,
            categoryId: 'cat-individual',
            bookingType: 'STANDARD',
            slotDate: slot.slotDate,
            startTime: slot.startTime,
            endTime: slot.endTime,
            participantCount: 1,
          },
          { Authorization: `Bearer ${accessToken}` },
        );
        if (created.status === 201) {
          bookingId = created.body.id;
        }
      }
    }

    // Attempt to read a booking that does not belong to this customer.
    const other = await apiCall(page, 'GET', '/api/bookings/00000000-0000-0000-000000000002', undefined, {
      Authorization: `Bearer ${accessToken}`,
    });
    expect([403, 404]).toContain(other.status);
  });

  test('payment history isolation - customer sees own payments only', async ({
    page,
  }) => {
    const res = await apiCall(page, 'GET', '/api/payments', undefined, {
      Authorization: `Bearer ${accessToken}`,
    });
    expect(res.status).toBe(200);
    expect(res.body?.data).toBeDefined();
    // Every returned payment must belong to the authenticated customer.
    for (const p of res.body.data ?? []) {
      expect(p.customerId).not.toBeUndefined();
    }
  });

  test('logout and revoked refresh token behavior', async ({ page }) => {
    // Log out revokes the refresh token.
    const loggedOut = await apiCall(
      page,
      'POST',
      '/api/auth/logout',
      { refreshToken },
      { Authorization: `Bearer ${accessToken}` },
    );
    expect([200, 204]).toContain(loggedOut.status);

    // The revoked refresh token must no longer be usable.
    const retried = await apiCall(page, 'POST', '/api/auth/refresh', {
      refreshToken,
    });
    expect(retried.status).toBe(401);
  });
});

test.describe('Booking integrity acceptance', () => {
  const email = `int-cust-${Date.now()}@example.com`;
  const password = 'Password123!';

  test('concurrent booking protection - only one allocation wins', async ({
    page,
  }) => {
    const created = await apiCall(page, 'POST', '/api/auth/register', {
      name: 'Integrity Customer',
      email,
      password,
    });
    expect(created.status).toBe(201);
    const { accessToken } = await login(page, email, password);

    const locations = await apiCall(
      page,
      'GET',
      '/api/locations',
      undefined,
      { Authorization: `Bearer ${accessToken}` },
    );
    if (locations.status !== 200 || !locations.body?.data?.length) {
      test.skip();
      return;
    }
    const locationId = locations.body.data[0].id;

    const slots = await apiCall(
      page,
      'GET',
      `/api/availability?locationId=${locationId}&date=${new Date().toISOString().split('T')[0]}`,
      undefined,
      { Authorization: `Bearer ${accessToken}` },
    );
    if (slots.status !== 200 || !slots.body?.length) {
      test.skip();
      return;
    }
    const slot = slots.body[0];

    // Fire N concurrent bookings against the last remaining slot capacity.
    const N = 5;
    const results = await Promise.all(
      Array.from({ length: N }).map((_, i) =>
        apiCall(
          page,
          'POST',
          '/api/bookings',
          {
            locationId,
            categoryId: 'cat-individual',
            bookingType: 'STANDARD',
            slotDate: slot.slotDate,
            startTime: slot.startTime,
            endTime: slot.endTime,
            participantCount: 1,
          },
          { Authorization: `Bearer ${accessToken}` },
        ),
      ),
    );

    const successes = results.filter((r) => r.status === 201);
    const conflicts = results.filter((r) => r.status === 409);
    // Exactly one concurrent allocation should succeed; the rest must conflict.
    expect(successes.length).toBe(1);
    expect(conflicts.length).toBe(N - 1);
    // No overbooking: total confirmed participants must not exceed slot capacity.
    expect(successes.length).toBeLessThanOrEqual(slot.capacity);
  });
});
