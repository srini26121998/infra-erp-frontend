import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment.dev';
import { Observable, tap, map, catchError, of } from 'rxjs';
import { LeaveRequest, LeaveStatus } from '../models/leave.model';

export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    meta?: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface LeaveEmployee {
    id: string;          // UUID — used as backupSupportId in API payload
    employeeId: string;  // Display ID, e.g. "EMP-0002"
    name: string;
}

@Injectable({
    providedIn: 'root'
})
export class LeaveService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/leave`;
    private employeesApiUrl = `${environment.apiBaseUrl}/employees`;

    // --- Reactive state ---
    private _leaves = signal<LeaveRequest[]>([]);
    private _employees = signal<LeaveEmployee[]>([]);
    private _isLoading = signal<boolean>(false);

    leaves     = computed(() => this._leaves());
    employees  = computed(() => this._employees());
    isLoading  = computed(() => this._isLoading());

    pendingLeaves  = computed(() => this._leaves().filter(l => l.status === 'Pending'));
    approvedLeaves = computed(() => this._leaves().filter(l => l.status === 'Approved'));
    rejectedLeaves = computed(() => this._leaves().filter(l => l.status === 'Rejected'));

    // ─────────────────────────────────────────────
    //  GET /leave  — fetch all leave requests
    // ─────────────────────────────────────────────
    fetchLeaves(page: number = 1, limit: number = 100, status?: string): Observable<ApiResponse<LeaveRequest[]>> {
        this._isLoading.set(true);

        let params = new HttpParams()
            .set('page', page.toString())
            .set('limit', limit.toString());

        if (status) {
            params = params.set('status', status);
        }

        return this.http.get<ApiResponse<any[]>>(this.apiUrl, { params }).pipe(
            map(res => ({
                ...res,
                data: Array.isArray(res.data) ? res.data.map(d => this.mapToLeaveRequest(d)) : []
            })),
            tap(res => {
                this._leaves.set(res.data);
                this._isLoading.set(false);
            }),
            catchError(err => {
                console.error('[LeaveService] fetchLeaves error:', err);
                this._isLoading.set(false);
                return of({ success: false, data: [] as LeaveRequest[], message: err?.error?.message || 'Failed to fetch leaves' });
            })
        );
    }

    // ─────────────────────────────────────────────
    //  GET /leave/:id  — fetch single leave by ID
    // ─────────────────────────────────────────────
    getLeaveById(id: number | string): Observable<ApiResponse<LeaveRequest>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
            map(res => ({
                ...res,
                data: res.data ? this.mapToLeaveRequest(res.data) : null as any
            })),
            catchError(err => {
                console.error('[LeaveService] getLeaveById error:', err);
                return of({ success: false, data: null as any, message: err?.error?.message || 'Failed to fetch leave' });
            })
        );
    }

    // ─────────────────────────────────────────────
    //  POST /leave  — apply for leave
    //  API body: { type, startDate, endDate, reason }
    //  Optional: startTime, endTime (for Permission type)
    // ─────────────────────────────────────────────
    applyLeave(request: any): Observable<ApiResponse<LeaveRequest>> {
        const payload = this.buildPostPayload(request);
        return this.http.post<ApiResponse<any>>(this.apiUrl, payload).pipe(
            map(res => ({
                ...res,
                data: res.data ? this.mapToLeaveRequest(res.data) : null as any
            })),
            tap(res => {
                if (res.success && res.data) {
                    this._leaves.update(prev => [res.data, ...prev]);
                }
            }),
            catchError(err => {
                console.error('[LeaveService] applyLeave error:', err);
                return of({ success: false, data: null as any, message: err?.error?.message || 'Failed to submit leave request' });
            })
        );
    }

    // ─────────────────────────────────────────────
    //  PUT /leave/:id — update leave details (Edit mode)
    // ─────────────────────────────────────────────
    updateLeaveDetails(id: number | string, request: any): Observable<ApiResponse<LeaveRequest>> {
        const payload = this.buildPostPayload(request);
        return this.http.put<ApiResponse<any>>(`${this.apiUrl}/${id}`, payload).pipe(
            map(res => ({
                ...res,
                data: res.data ? this.mapToLeaveRequest(res.data) : null as any
            })),
            tap(res => {
                if (res.success && res.data) {
                    this._leaves.update(prev => prev.map(l => l.id === Number(id) ? res.data : l));
                }
            }),
            catchError(err => {
                console.error('[LeaveService] updateLeaveDetails error:', err);
                return of({ success: false, data: null as any, message: err?.error?.message || 'Failed to update leave details' });
            })
        );
    }

    // ─────────────────────────────────────────────
    //  PATCH /leave/:id  — update leave status (manager action)
    // ─────────────────────────────────────────────
    updateLeaveStatus(id: number | string, status: LeaveStatus, comment?: string): Observable<ApiResponse<any>> {
        const payload: any = { status };
        if (comment !== undefined && comment !== null) {
            payload.managerComment = comment;
        }

        return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/${id}/status`, payload).pipe(
            tap(res => {
                if (res.success) {
                    const now = new Date().toISOString();
                    this._leaves.update(prev =>
                        prev.map(l =>
                            l.id === Number(id)
                                ? { ...l, status, managerComment: comment, updatedAt: now }
                                : l
                        )
                    );
                }
            }),
            catchError(err => {
                console.error('[LeaveService] updateLeaveStatus error:', err);
                return of({ success: false, data: null, message: err?.error?.message || 'Failed to update leave status' });
            })
        );
    }

    // ─────────────────────────────────────────────
    //  GET /leave/balance/:employeeId — fetch leave balance
    // ─────────────────────────────────────────────
    getLeaveBalance(employeeId: string): Observable<ApiResponse<any>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/balance/${employeeId}`).pipe(
            catchError(err => {
                console.error('[LeaveService] getLeaveBalance error:', err);
                return of({ success: false, data: null, message: err?.error?.message || 'Failed to fetch leave balance' });
            })
        );
    }

    // ─────────────────────────────────────────────
    //  DELETE /leave/:id  — withdraw / delete leave
    // ─────────────────────────────────────────────
    deleteLeave(id: number | string): Observable<ApiResponse<any>> {
        return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
            tap(res => {
                if (res.success) {
                    this._leaves.update(prev => prev.filter(l => l.id !== Number(id)));
                }
            }),
            catchError(err => {
                console.error('[LeaveService] deleteLeave error:', err);
                return of({ success: false, data: null, message: err?.error?.message || 'Failed to delete leave request' });
            })
        );
    }

    // ─────────────────────────────────────────────
    //  GET /employees  — load employee list for backup selector
    // ─────────────────────────────────────────────
    fetchEmployees(): Observable<any> {
        return this.http.get<ApiResponse<any[]>>(`${this.employeesApiUrl}?page=1&limit=100`).pipe(
            tap(res => {
                if (res.success && Array.isArray(res.data)) {
                    const mapped: LeaveEmployee[] = res.data.map((e: any) => ({
                        // id must be the DB UUID so the backend can accept it as backupSupportId
                        id: e.uuid ?? e._id ?? e.id ?? '',
                        employeeId: e.employee_id ?? e.employeeId ?? '',
                        name: e.name || e.full_name || e.employee_name || 'Unknown'
                    }));
                    this._employees.set(mapped);
                }
            }),
            catchError(err => {
                console.error('[LeaveService] fetchEmployees error:', err);
                return of({ success: false, data: [] });
            })
        );
    }

    /** Build POST /leave body — matches exact API contract */
    private buildPostPayload(leave: any): any {
        const payload: any = {
            type: leave.type,
            startDate: leave.startDate,
            endDate: leave.endDate ?? leave.startDate,   // Off-day / Permission share startDate
            reason: leave.reason
        };
        // Permission type: include time range
        if (leave.type === 'Permission') {
            if (leave.startTime) payload.startTime = leave.startTime;
            if (leave.endTime)   payload.endTime   = leave.endTime;
        }
        // Optional handover fields
        if (leave.backupSupportId)   payload.backupSupportId   = leave.backupSupportId;
        if (leave.backupSupportName) payload.backupSupportName = leave.backupSupportName;
        return payload;
    }

    /** Map API response → frontend LeaveRequest (handles snake_case & camelCase) */
    private mapToLeaveRequest(api: any): LeaveRequest {
        return {
            id: api.id ?? api.leave_id ?? api._id ?? 0,
            employeeId: api.employee_id ?? api.emp_id ?? api.employeeId ?? '',
            employeeName: api.employee_name ?? api.name ?? api.employeeName ?? 'N/A',
            type: api.type ?? api.leave_type ?? 'Full Day',
            startDate: this.formatDate(api.start_date ?? api.startDate),
            endDate: this.formatDate(api.end_date ?? api.endDate),
            startTime: api.start_time ?? api.startTime,
            endTime: api.end_time ?? api.endTime,
            reason: api.reason ?? '',
            status: api.status ?? 'Pending',
            managerId: api.manager_id ?? api.managerId,
            managerComment: api.manager_comment ?? api.managerComment,
            appliedDate: api.applied_date ?? api.appliedDate ?? api.created_at ?? new Date().toISOString(),
            updatedAt: api.updated_at ?? api.updatedAt ?? new Date().toISOString(),
            backupSupportId: api.backup_support_id ?? api.backupSupportId,
            backupSupportName: api.backup_support_name ?? api.backupSupportName,
            departmentName: api.department_name ?? api.departmentName,
            designationName: api.designation_name ?? api.designationName
        };
    }

    /** Legacy snake_case mapper — kept for PATCH / edit payload use */
    private mapToApiPayload(leave: any): any {
        return {
            employee_id: leave.employeeId,
            type: leave.type,
            start_date: leave.startDate,
            end_date: leave.endDate,
            start_time: leave.startTime,
            end_time: leave.endTime,
            reason: leave.reason,
            backup_support_id: leave.backupSupportId,
            backup_support_name: leave.backupSupportName,
            status: leave.status ?? 'Pending'
        };
    }
    private formatDate(date: any): string {
        if (!date) return '';
        try {
            // If it's already a string in YYYY-MM-DD, return it
            if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
            
            const d = new Date(date);
            if (isNaN(d.getTime())) return '';
            
            // Format to YYYY-MM-DD
            return d.toISOString().split('T')[0];
        } catch {
            return '';
        }
    }
}
