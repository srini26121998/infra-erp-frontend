import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.dev';
import { Observable, tap } from 'rxjs';

export interface Role {
    id: number;
    name: string;
    description?: string;
    permissions: string[];
    permissionsCount: string;
    usersCount: string;
    status: string;
}

@Injectable({
    providedIn: 'root'
})
export class RoleService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/roles`;
    
    private rolesSignal = signal<Role[]>([]);
    roles = this.rolesSignal.asReadonly();

    private _permissionGroups = [
        { name: 'Dashboard', permissions: ['view_dashboard'] },
        { name: 'Employees', permissions: ['view_employees', 'edit_employees', 'delete_employees'] },
        { name: 'Assets', permissions: ['view_assets', 'edit_assets', 'delete_assets'] },
        { name: 'Reports', permissions: ['view_reports'] },
        { name: 'Settings', permissions: ['manage_settings'] }
    ];

    getPermissionGroups(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/permissions/groups`);
    }

    get permissionGroups() {
        return this._permissionGroups;
    }

    fetchRoles(): Observable<any> {
        return this.http.get<any>(this.apiUrl).pipe(
            tap(res => {
                if (res.success) {
                    const mapped = res.data.map((r: any) => ({
                        id: r.id,
                        name: r.name,
                        description: r.description,
                        permissions: r.permissions || [],
                        permissionsCount: this.getPermissionsCount(r.permissions || []),
                        usersCount: r.user_count || '0',
                        status: 'Active'
                    }));
                    this.rolesSignal.set(mapped);
                }
            })
        );
    }

    getRoleById(id: number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${id}`);
    }

    createRole(role: any): Observable<any> {
        return this.http.post<any>(this.apiUrl, role).pipe(
            tap(() => this.fetchRoles().subscribe())
        );
    }

    updateRole(id: number, role: any): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${id}`, role).pipe(
            tap(() => this.fetchRoles().subscribe())
        );
    }

    deleteRole(id: number): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
            tap(() => this.fetchRoles().subscribe())
        );
    }

    updatePermissions(roleId: number, permissions: string[]): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${roleId}/permissions`, { permissions }).pipe(
            tap(() => this.fetchRoles().subscribe())
        );
    }

    getAllPermissions(): string[] {
        return this.permissionGroups.flatMap(group => group.permissions);
    }

    getPermissionsCount(permissions: string[]): string {
        const totalPermissions = this.getAllPermissions().length;
        if (permissions.includes('all') || permissions.length === totalPermissions) {
            return 'All Access';
        }
        return `${permissions.length} Access`;
    }
}
