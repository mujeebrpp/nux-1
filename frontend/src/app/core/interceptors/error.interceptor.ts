import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { Router } from '@angular/router';
import { ApiError } from '../../models/api.models';

export const errorInterceptor: HttpInterceptorFn = (req, next): Observable<any> => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return next(req).pipe(
    catchError((error: any) => {
      if (error?.status === 401) {
        auth.logout();
        router.navigate(['/login'], {
          queryParams: { returnUrl: router.url },
        });
      }
      const apiError: ApiError =
        error?.error?.error ?? {
          code: String(error?.status),
          message: error?.message ?? 'Request failed',
          details: {},
          timestamp: new Date().toISOString(),
          path: '',
        };
      return throwError(() => apiError);
    })
  );
};
