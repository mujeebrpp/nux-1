import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { AuthResponse, LoginDto, RegisterDto, User } from '../../models/api.models';

const TOKEN_KEY = 'nux_access_token';
const REFRESH_TOKEN_KEY = 'nux_refresh_token';
const USER_KEY = 'nux_user';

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
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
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

  private setSession(accessToken: string, refreshToken: string, user: User): void {
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUserSubject.next(null);
  }
}
