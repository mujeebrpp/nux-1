import { test, expect, Page } from '@playwright/test';

const API_URL = 'https://api.nux.localdev';
const APP_URL = 'https://app.nux.localdev';

interface ApiResult<T = unknown> {
  status: number;
  body: T;
}

/**
 * Calls the API from inside the browser page, so the request uses the same
 * origin handling and CORS rules that the Angular application uses.
 */
async function apiCall<T = unknown>(
  page: Page,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: string,
  payload?: unknown,
): Promise<ApiResult<T>> {
  return page.evaluate(
    async ({ method, path, payload, apiUrl }) => {
      const response = await fetch(`${apiUrl}${path}`, {
        method,
        headers: payload ? { 'Content-Type': 'application/json' } : undefined,
        body: payload ? JSON.stringify(payload) : undefined,
      });
      const text = await response.text();
      return {
        status: response.status,
        body: text ? JSON.parse(text) : null,
      };
    },
    { method, path, payload, apiUrl: API_URL },
  );
}

test.describe('Nux platform', () => {
  test('opens the Angular homepage over a trusted HTTPS connection', async ({ page }) => {
    await page.goto(APP_URL);

    expect(page.url()).toBe(APP_URL + '/');
    expect(page.url().startsWith('https://')).toBe(true);
    await expect(page).toHaveTitle(/Nux Platform/);
    await expect(page.getByRole('heading', { name: 'Nux Platform' })).toBeVisible();
  });

  test('shows that the backend is reachable', async ({ page }) => {
    await page.goto(APP_URL);

    await expect(page.getByText('Backend connection')).toBeVisible();
    await expect(page.getByText('Backend reachable')).toBeVisible({ timeout: 20000 });
  });

  test('shows that the database is reachable through the backend API', async ({ page }) => {
    await page.goto(APP_URL);

    await expect(page.getByText('Database health')).toBeVisible();
    await expect(page.getByText('Database reachable')).toBeVisible({ timeout: 20000 });
  });

  test('shows the current API URL, frontend URL and environment', async ({ page }) => {
    await page.goto(APP_URL);

    await expect(page.getByText('https://api.nux.localdev/api')).toBeVisible();
    await expect(page.getByText('https://app.nux.localdev')).toBeVisible();
    await expect(page.getByText('development')).toBeVisible();
  });

  test('loads without critical browser console errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));

    await page.goto(APP_URL);
    await expect(page.getByText('Backend reachable')).toBeVisible({ timeout: 20000 });

    expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toHaveLength(0);
  });

  test('refreshes the service health on demand', async ({ page }) => {
    await page.goto(APP_URL);
    await expect(page.getByText('Backend reachable')).toBeVisible({ timeout: 20000 });

    await page.getByRole('button', { name: 'Refresh status' }).click();

    await expect(page.getByText('Backend reachable')).toBeVisible({ timeout: 20000 });
    await expect(page.getByText('Database reachable')).toBeVisible({ timeout: 20000 });
  });

  test('opens the Swagger UI', async ({ page }) => {
    await page.goto(`${API_URL}/docs`);

    await expect(page.getByText('Nux Platform API')).toBeVisible({ timeout: 20000 });
  });

  test('serves the health endpoints', async ({ page }) => {
    await page.goto(APP_URL);

    const health = await apiCall<{ status: string }>(page, 'GET', '/api/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('healthy');

    const database = await apiCall<{ databaseStatus: string }>(
      page,
      'GET',
      '/api/health/database',
    );
    expect(database.status).toBe(200);
    expect(database.body.databaseStatus).toBe('up');
    expect(JSON.stringify(database.body)).not.toContain('postgresql://');
  });

  test('runs a full user CRUD workflow through the API', async ({ page }) => {
    await page.goto(APP_URL);

    const uniqueEmail = `e2e-${Date.now()}@example.com`;

    // Create a test user.
    const created = await apiCall<{ id: string; email: string }>(
      page,
      'POST',
      '/api/users',
      { name: 'E2E User', email: uniqueEmail, password: 'password123' },
    );
    expect(created.status).toBe(201);
    expect(created.body.email).toBe(uniqueEmail);
    expect(created.body).not.toHaveProperty('passwordHash');

    // Read the test user.
    const list = await apiCall<Array<{ email: string }>>(page, 'GET', '/api/users');
    expect(list.status).toBe(200);
    expect(list.body.find((user) => user.email === uniqueEmail)).toBeDefined();

    const single = await apiCall<{ id: string }>(page, 'GET', `/api/users/${created.body.id}`);
    expect(single.status).toBe(200);
    expect(single.body.id).toBe(created.body.id);

    // Update the test user.
    const updated = await apiCall<{ name: string }>(
      page,
      'PUT',
      `/api/users/${created.body.id}`,
      { name: 'E2E User Updated' },
    );
    expect(updated.status).toBe(200);
    expect(updated.body.name).toBe('E2E User Updated');
    expect(updated.body).not.toHaveProperty('passwordHash');

    // Delete the test user.
    const deleted = await apiCall(page, 'DELETE', `/api/users/${created.body.id}`);
    expect(deleted.status).toBeLessThan(400);

    // Verify it is gone.
    const verify = await apiCall(page, 'GET', `/api/users/${created.body.id}`);
    expect(verify.status).toBeGreaterThanOrEqual(400);
  });

  test('rejects an invalid user payload with a validation error', async ({ page }) => {
    await page.goto(APP_URL);

    const response = await apiCall(page, 'POST', '/api/users', {
      name: 'Invalid',
      email: 'not-an-email',
      password: 'short',
    });
    expect(response.status).toBe(400);
  });
});
