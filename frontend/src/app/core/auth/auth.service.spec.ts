import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { of } from 'rxjs';
import { AuthService } from './auth.service';
import { ApiService } from '../../services/api.service';

class MemoryStorage {
  private readonly store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

function makeToken(payload: Record<string, unknown>): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

const future = Math.floor(Date.now() / 1000) + 3600;
const past = Math.floor(Date.now() / 1000) - 3600;

describe('AuthService', () => {
  let storage: MemoryStorage;
  let api: {
    login: jest.Mock;
    logout: jest.Mock;
    refresh: jest.Mock;
  };
  let service: AuthService;

  beforeEach(() => {
    storage = new MemoryStorage();
    (globalThis as unknown as { localStorage: Storage }).localStorage =
      storage as unknown as Storage;
    api = {
      login: jest.fn(),
      logout: jest.fn(() => ({ subscribe: () => undefined })),
      refresh: jest.fn(),
    };
    service = new AuthService(api as unknown as ApiService);
  });

  it('reports no session when nothing is stored', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.getCurrentUser()).toBeNull();
  });

  it('reports a session when an access token is stored', () => {
    storage.setItem('nux_access_token', makeToken({ sub: 'u1', exp: future }));

    expect(service.isAuthenticated()).toBe(true);
  });

  it('derives the signed-in identity from the access token', () => {
    storage.setItem(
      'nux_access_token',
      makeToken({ sub: 'u1', email: 'ada@example.com', role: 'ADMIN', exp: future }),
    );

    const user = service.getCurrentUser();

    expect(user?.id).toBe('u1');
    expect(user?.email).toBe('ada@example.com');
    expect(user?.role).toBe('ADMIN');
  });

  it('ignores an expired access token', () => {
    storage.setItem(
      'nux_access_token',
      makeToken({ sub: 'u1', email: 'ada@example.com', exp: past }),
    );

    expect(service.getCurrentUser()).toBeNull();
  });

  it('keeps the session when the stored user object is unusable', () => {
    storage.setItem('nux_access_token', makeToken({ sub: 'u1', email: 'ada@example.com', exp: future }));
    storage.setItem('nux_user', 'undefined');

    expect(service.getCurrentUser()?.id).toBe('u1');
  });

  it('stores a usable session when the login response carries no user object', () => {
    const token = makeToken({ sub: 'u42', email: 'ada@example.com', role: 'USER', exp: future });
    api.login.mockReturnValue(of({ accessToken: token, refreshToken: 'refresh-token' }));

    service.login({ email: 'ada@example.com', password: 'secret123' }).subscribe();

    expect(storage.getItem('nux_access_token')).toBe(token);
    expect(storage.getItem('nux_refresh_token')).toBe('refresh-token');
    expect(service.getCurrentUser()?.id).toBe('u42');
    expect(JSON.parse(storage.getItem('nux_user')!)).toMatchObject({ id: 'u42' });
  });

  it('prefers the user object supplied by the API when present', () => {
    const token = makeToken({ sub: 'u42', exp: future });
    api.login.mockReturnValue(
      of({
        accessToken: token,
        refreshToken: 'refresh-token',
        user: { id: 'u42', name: 'Ada Lovelace', email: 'ada@example.com', role: 'USER' },
      }),
    );

    service.login({ email: 'ada@example.com', password: 'secret123' }).subscribe();

    expect(service.getCurrentUser()?.name).toBe('Ada Lovelace');
  });

  it('clears the session on logout', () => {
    storage.setItem('nux_access_token', makeToken({ sub: 'u1', exp: future }));
    storage.setItem('nux_refresh_token', 'refresh-token');
    service.logout();

    expect(service.isAuthenticated()).toBe(false);
    expect(service.getCurrentUser()).toBeNull();
    expect(storage.getItem('nux_access_token')).toBeNull();
  });
});
