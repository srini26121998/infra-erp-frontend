import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../../environments/environment.dev';
import { tap, catchError, of } from 'rxjs';

/**
 * Permission matrix type definition.
 * Maps role → module → allowed actions.
 */
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'export' | 'approve';

export interface RolePermissions {
  [module: string]: PermissionAction[];
}

/**
 * Industry-standard RBAC Permission Service
 * Provides granular permission checking across all ERP modules.
 * Supports both static role-based matrix and dynamic server-fetched permissions.
 */
@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  /** Server-synced permissions (overrides static if available) */
  private dynamicPermissions = signal<RolePermissions | null>(null);

  /** Static RBAC permission matrix — industry-standard defaults */
  private static readonly PERMISSION_MATRIX: Record<string, RolePermissions> = {
    'super-admin': {
      dashboard: ['view', 'export'],
      employees: ['view', 'create', 'edit', 'delete', 'export'],
      attendance: ['view', 'create', 'edit', 'delete', 'export', 'approve'],
      leave: ['view', 'create', 'edit', 'delete', 'approve'],
      payroll: ['view', 'create', 'edit', 'delete', 'export', 'approve'],
      assets: ['view', 'create', 'edit', 'delete', 'export'],
      subscriptions: ['view', 'create', 'edit', 'delete', 'export'],
      tickets: ['view', 'create', 'edit', 'delete', 'export'],
      contracts: ['view', 'create', 'edit', 'delete', 'export', 'approve'],
      revenue: ['view', 'create', 'edit', 'delete', 'export', 'approve'],
      amc: ['view', 'create', 'edit', 'delete', 'export'],
      companies: ['view', 'create', 'edit', 'delete'],
      branches: ['view', 'create', 'edit', 'delete'],
      departments: ['view', 'create', 'edit', 'delete'],
      designations: ['view', 'create', 'edit', 'delete'],
      jobs: ['view', 'create', 'edit', 'delete'],
      invoices: ['view', 'create', 'edit', 'delete', 'export'],
      projects: ['view', 'create', 'edit', 'delete'],
      roles: ['view', 'create', 'edit', 'delete'],
      workflow: ['view', 'create', 'edit', 'delete', 'approve'],
      reports: ['view', 'export'],
      'audit-logs': ['view', 'export'],
      settings: ['view', 'edit'],
      tracking: ['view'],
      notifications: ['view', 'edit', 'delete'],
      escalations: ['view', 'create', 'edit', 'delete']
    },
    'admin': {
      dashboard: ['view', 'export'],
      employees: ['view', 'create', 'edit', 'delete', 'export'],
      attendance: ['view', 'create', 'edit', 'export', 'approve'],
      leave: ['view', 'create', 'edit', 'approve'],
      payroll: ['view', 'create', 'edit', 'export', 'approve'],
      assets: ['view', 'create', 'edit', 'delete', 'export'],
      subscriptions: ['view', 'create', 'edit', 'export'],
      tickets: ['view', 'create', 'edit', 'delete', 'export'],
      contracts: ['view', 'create', 'edit', 'export'],
      revenue: ['view', 'create', 'edit', 'export'],
      amc: ['view', 'create', 'edit', 'export'],
      companies: ['view', 'create', 'edit'],
      branches: ['view', 'create', 'edit'],
      departments: ['view', 'create', 'edit'],
      designations: ['view', 'create', 'edit'],
      jobs: ['view', 'create', 'edit'],
      invoices: ['view', 'create', 'edit', 'export'],
      projects: ['view', 'create', 'edit'],
      roles: ['view'],
      workflow: ['view', 'create', 'edit', 'approve'],
      reports: ['view', 'export'],
      'audit-logs': ['view'],
      settings: ['view'],
      tracking: ['view'],
      notifications: ['view', 'edit'],
      escalations: ['view', 'create', 'edit']
    },
    'hr': {
      dashboard: ['view'],
      employees: ['view', 'create', 'edit', 'export'],
      attendance: ['view', 'create', 'edit', 'export'],
      leave: ['view', 'create', 'edit', 'approve'],
      payroll: ['view', 'create', 'edit', 'export'],
      departments: ['view', 'create', 'edit'],
      designations: ['view', 'create', 'edit'],
      jobs: ['view', 'create', 'edit', 'delete'],
      projects: ['view'],
      companies: ['view'],
      branches: ['view'],
      reports: ['view', 'export'],
      notifications: ['view'],
      tracking: ['view']
    },
    'manager': {
      dashboard: ['view'],
      employees: ['view'],
      attendance: ['view'],
      leave: ['view', 'approve'],
      workflow: ['view', 'approve'],
      projects: ['view'],
      reports: ['view'],
      tickets: ['view', 'create'],
      notifications: ['view'],
      tracking: ['view']
    },
    'employee': {
      dashboard: ['view'],
      attendance: ['view'],
      leave: ['view', 'create'],
      tickets: ['view', 'create'],
      assets: ['view'],
      workflow: ['view'],
      notifications: ['view'],
      tracking: ['view']
    },
    'company': {
      dashboard: ['view'],
      workflow: ['view', 'create'],
      tickets: ['view', 'create'],
      notifications: ['view'],
      invoices: ['view']
    },
    'helpdesk': {
      dashboard: ['view'],
      tickets: ['view', 'create', 'edit'],
      workflow: ['view', 'edit', 'approve'],
      employees: ['view'],
      escalations: ['view'],
      reports: ['view'],
      notifications: ['view']
    }
  };

  constructor() {
    this.loadDynamicPermissions();
  }

  /**
   * Check if current user has permission for a specific action on a module.
   */
  hasPermission(module: string, action: PermissionAction): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;

    const role = user.role || 'employee';

    // Check dynamic permissions first (server-synced)
    const dynamic = this.dynamicPermissions();
    if (dynamic && dynamic[module]) {
      return dynamic[module].includes(action);
    }

    // Fall back to static matrix
    const rolePerms = PermissionService.PERMISSION_MATRIX[role];
    if (!rolePerms || !rolePerms[module]) return false;

    return rolePerms[module].includes(action);
  }

  /**
   * Check if current user can access a specific module (any action).
   */
  canAccess(module: string): boolean {
    return this.hasPermission(module, 'view');
  }

  /**
   * Check if current user has ANY of the specified roles.
   */
  hasRole(...roles: string[]): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;
    return roles.includes(user.role);
  }

  /**
   * Get all permissions for the current user's role.
   */
  getCurrentPermissions(): RolePermissions {
    const user = this.authService.currentUser();
    if (!user) return {};

    const dynamic = this.dynamicPermissions();
    if (dynamic) return dynamic;

    return PermissionService.PERMISSION_MATRIX[user.role] || {};
  }

  /**
   * Load permissions from server (for custom role configurations).
   */
  private loadDynamicPermissions() {
    const user = this.authService.currentUser();
    if (!user) return;

    this.http.get<any>(`${environment.apiBaseUrl}/roles/${user.role}/permissions`, {
      headers: { 'X-Skip-Loading': 'true' }
    }).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.dynamicPermissions.set(res.data);
        }
      }),
      catchError(() => of(null)) // Silently fall back to static matrix
    ).subscribe();
  }
}
