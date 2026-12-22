import {
  CanMatchFn,
  Route,
  UrlSegment,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  CanActivateFn,
} from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { Router } from '@angular/router';

/**
 * Route guard that requires the authenticated user to hold at least one of the
 * listed permission codes. Permission codes are resolved from the user's role
 * (RBAC). Falls back to denying access when the user's permissions are unknown.
 */
export function requirePermissions(...codes: string[]): CanMatchFn {
  return (_route: Route, _segments: UrlSegment[]) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.getCurrentUser();
    if (!user) {
      router.navigate(['/login']);
      return false;
    }
    const userPermissions = user.permissions ?? [];
    const granted = codes.some((c) => userPermissions.includes(c));
    if (granted) return true;
    router.navigate(['/unauthorized']);
    return false;
  };
}

export function requirePermissionsActivate(...codes: string[]): CanActivateFn {
  return (_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.getCurrentUser();
    if (!user) {
      router.navigate(['/login']);
      return false;
    }
    const userPermissions = user.permissions ?? [];
    const granted = codes.some((c) => userPermissions.includes(c));
    if (granted) return true;
    router.navigate(['/unauthorized']);
    return false;
  };
}
