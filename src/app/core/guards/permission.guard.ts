import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { PermissionService, PermissionAction } from '../services/permission.service';

/**
 * Permission-based Route Guard
 * Provides granular permission checking at the route level.
 * 
 * Usage in routes:
 *   { path: 'employees/new', canActivate: [permissionGuard], 
 *     data: { permission: { module: 'employees', action: 'create' } } }
 * 
 * If no `data.permission` is specified, allows access for any authenticated user.
 */
export const permissionGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const permissionService = inject(PermissionService);
  const router = inject(Router);

  // Must be logged in
  if (!authService.isLoggedIn()) {
    router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }

  // Get permission requirement from route data
  const permissionData = route.data?.['permission'] as { module: string; action: PermissionAction } | undefined;

  // If no permission specified, allow any authenticated user
  if (!permissionData) {
    return true;
  }

  // Check permission
  if (permissionService.hasPermission(permissionData.module, permissionData.action)) {
    return true;
  }

  // Redirect to dashboard with a message
  router.navigate(['/dashboard']);
  return false;
};
