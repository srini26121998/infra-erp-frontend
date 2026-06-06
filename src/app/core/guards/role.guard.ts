import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

/**
 * Role-based Route Guard
 * Protects routes by checking if the current user's role is in the allowed list.
 * 
 * Usage in routes:
 *   { path: 'admin', canActivate: [roleGuard], data: { roles: ['super-admin', 'admin'] } }
 * 
 * If no `data.roles` is specified, any authenticated user can access the route.
 */
export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Must be logged in
  if (!authService.isLoggedIn()) {
    router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }

  // Get allowed roles from route data
  const allowedRoles = route.data?.['roles'] as string[] | undefined;

  // If no roles specified, allow any authenticated user
  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }

  // Check user's role
  const currentUser = authService.currentUser();
  if (!currentUser || !currentUser.role) {
    router.navigate(['/auth/login']);
    return false;
  }

  if (allowedRoles.includes(currentUser.role)) {
    return true;
  }

  // Redirect to dashboard with insufficient permissions
  router.navigate(['/dashboard']);
  return false;
};
