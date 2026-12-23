import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { AuthResponse, LoginDto, RegisterDto, User } from '../../models/api.models';

const TOKEN_KEY = 'nux_access_token';
const REFRESH_TOKEN_KEY = 'nux_refresh_token';
const USER_KEY = 'nux_user';

interface TokenPayload {
  sub?: string;
  email?: string;
  role?: string;
  exp?: number;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(this.getStoredUser());
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private readonly api: ApiService) {}

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  getAccessToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  getStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as User | null;
        if (parsed && parsed.id) return parsed;
      }
    } catch {
      // Stored user is unusable; fall back to the access token below.
    }
    return this.userFromToken();
  }

  getCurrentUser(): User | null {
    // Re-read from storage when no live session is held, so a token that was
    // persisted after start-up is still recognised.
    return this.currentUserSubject.value ?? this.getStoredUser();
  }

  login(dto: LoginDto): Observable<AuthResponse> {
    return this.api.login(dto).pipe(
      tap((res) => {
        this.setSession(res.accessToken, res.refreshToken, res.user);
      })
    );
  }

  register(dto: RegisterDto): Observable<User> {
    return this.api.register(dto);
  }

  refresh(): Observable<AuthResponse> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token');
    }
    return this.api.refresh(refreshToken).pipe(
      tap((res) => {
        this.setSession(res.accessToken, res.refreshToken, res.user);
      })
    );
  }

  logout(): void {
    const refreshToken = this.getRefreshToken();
    if (refreshToken) {
      this.api.logout(refreshToken).subscribe({
        error: () => {
          // ignore logout errors; always clear local state
        },
      });
    }
    this.clearSession();
  }

  private setSession(accessToken: string, refreshToken: string, user?: User): void {
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    const resolved = user ?? this.userFromToken(accessToken);
    if (resolved) {
      localStorage.setItem(USER_KEY, JSON.stringify(resolved));
    } else {
      localStorage.removeItem(USER_KEY);
    }
    this.currentUserSubject.next(resolved);
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUserSubject.next(null);
  }

  /**
   * The auth endpoints return tokens only, so the identity is read back from the
   * access token payload. This is display information only — every permission
   * decision is still enforced server side.
   */
  private userFromToken(token?: string): User | null {
    const accessToken = token ?? this.getAccessToken();
    if (!accessToken) return null;
    const payload = this.decodeTokenPayload(accessToken);
    if (!payload?.sub) return null;
    if (payload.exp && payload.exp * 1000 <= Date.now()) return null;
    return {
      id: payload.sub,
      name: payload.email ?? payload.sub,
      email: payload.email ?? '',
      role: payload.role ?? 'USER',
      permissions: [],
      isActive: true,
      createdAt: '',
      updatedAt: '',
    };
  }

  private decodeTokenPayload(token: string): TokenPayload | null {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const json = decodeURIComponent(
        atob(padded)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join(''),
      );
      return JSON.parse(json) as TokenPayload;
    } catch {
      return null;
    }
  }
}
