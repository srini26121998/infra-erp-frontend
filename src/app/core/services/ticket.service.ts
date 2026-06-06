import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment.dev';
import { Observable, tap, map } from 'rxjs';
import { NotificationService } from './notification.service';

export type TicketStatus = 'Pending' | 'Assigned' | 'Under Review' | 'Approved' | 'Rejected';

export interface Ticket {
    id: string;
    subject: string;
    description: string;
    status: TicketStatus;
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    created: string;
    requester?: string;
    companyName?: string;
    assigneeName?: string;
    employee?: string; // Legacy support
    assignedEmployee?: string; // Legacy support
    mobileNumber?: string;
    emailId?: string;
    assignedEmployeeId?: string | null;
    deadline?: string | null;
    acknowledgedAt?: string | null;
    submissionText?: string | null;
    submissionScreenshot?: string | null;
    hardwareModel?: string | null;
    hardwareCharges?: string | null;
    timeElapsed?: string | null;
    managerFeedback?: string | null;
    responseSlaTime?: string;
    resolutionSlaTime?: string;
    escalationLevel?: 0 | 1 | 2;
    slaStatus?: string;
    timeline?: { event: string; timestamp: string; user: string }[];
}

export interface TicketStats {
    pending: number;
    assigned: number;
    under_review: number;
    resolved: number;
    overdue: number;
    critical: number;
}

export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

@Injectable({
    providedIn: 'root'
})
export class TicketService {
    private http = inject(HttpClient);
    private notificationService = inject(NotificationService);
    private apiUrl = `${environment.apiBaseUrl}/tickets`;

    private ticketsSignal = signal<Ticket[]>([]);
    private statsSignal = signal<TicketStats | null>(null);

    tickets = computed(() => this.ticketsSignal());
    stats = computed(() => this.statsSignal());

    constructor() {
        this.fetchTickets().subscribe();
        this.fetchStats().subscribe();
    }

    fetchTickets(params: { status?: string; page?: number; limit?: number; search?: string } = {}): Observable<ApiResponse<any[]>> {
        let httpParams = new HttpParams();
        if (params.status) httpParams = httpParams.set('status', params.status);
        if (params.page) httpParams = httpParams.set('page', params.page.toString());
        if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
        if (params.search) httpParams = httpParams.set('search', params.search);

        return this.http.get<ApiResponse<any[]>>(this.apiUrl, { params: httpParams }).pipe(
            tap(res => {
                if (res.success) {
                    this.ticketsSignal.set(res.data.map(this.mapToTicket));
                }
            })
        );
    }

    fetchStats(): Observable<ApiResponse<TicketStats>> {
        return this.http.get<ApiResponse<TicketStats>>(`${this.apiUrl}/stats`).pipe(
            tap(res => {
                if (res.success) this.statsSignal.set(res.data);
            })
        );
    }

    getTicketById(id: string): Observable<ApiResponse<Ticket>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
            map(res => ({
                ...res,
                data: this.mapToTicket(res.data)
            }))
        );
    }

    addTicket(ticket: any): Observable<ApiResponse<Ticket>> {
        return this.http.post<ApiResponse<any>>(this.apiUrl, ticket).pipe(
            tap(res => {
                if (res.success) {
                    this.ticketsSignal.update(ts => [this.mapToTicket(res.data), ...ts]);
                    this.fetchStats().subscribe();
                }
            })
        );
    }

    assignTicket(id: string, payload: { employeeId: string, deadline: string, assigneeType?: string }): Observable<ApiResponse<Ticket>> {
        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${id}/assign`, payload).pipe(
            tap(res => {
                if (res.success) {
                    this.updateLocalTicket(this.mapToTicket(res.data));
                    this.fetchStats().subscribe();
                }
            })
        );
    }

    submitWork(id: string, submission: { text: string; screenshot: string; model?: string; charges?: string; time?: string }): Observable<ApiResponse<Ticket>> {
        const payload = {
            text: submission.text,
            screenshot: submission.screenshot,
            hardwareModel: submission.model,
            hardwareCharges: submission.charges,
            timeElapsed: submission.time
        };
        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${id}/submit`, payload).pipe(
            tap(res => {
                if (res.success) {
                    this.updateLocalTicket(this.mapToTicket(res.data));
                    this.fetchStats().subscribe();
                }
            })
        );
    }

    reviewWork(id: string, status: TicketStatus, feedback: string): Observable<ApiResponse<Ticket>> {
        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${id}/review`, { status, feedback }).pipe(
            tap(res => {
                if (res.success) {
                    this.updateLocalTicket(this.mapToTicket(res.data));
                    this.fetchStats().subscribe();
                }
            })
        );
    }

    acknowledgeTicket(id: string): Observable<ApiResponse<Ticket>> {
        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${id}/acknowledge`, {}).pipe(
            tap(res => {
                if (res.success) {
                    this.updateLocalTicket(this.mapToTicket(res.data));
                }
            })
        );
    }

    acknowledgeAll(): Observable<ApiResponse<void>> {
        return this.http.post<ApiResponse<void>>(`${this.apiUrl}/acknowledge-all`, {}).pipe(
            tap(res => {
                if (res.success) {
                    this.fetchTickets().subscribe();
                }
            })
        );
    }

    // Specialized computed getters for role-based workflows
    getCompanyTickets() {
        return computed(() => this.ticketsSignal().filter(t => !!t.companyName));
    }

    getEmployeeTasks(employeeName: string) {
        return computed(() => this.ticketsSignal().filter(t => t.assigneeName === employeeName || t.employee === employeeName));
    }

    getIncomingTickets() {
        return computed(() => this.ticketsSignal().filter(t => t.status === 'Pending'));
    }

    getApprovalHistory() {
        return computed(() => this.ticketsSignal().filter(t => t.status === 'Approved' || t.status === 'Rejected'));
    }

    getPendingApprovals() {
        return computed(() => this.ticketsSignal().filter(t => t.status === 'Under Review'));
    }

    exportTickets(format: string = 'excel'): Observable<ApiResponse<any>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/export`, { params: { format } });
    }

    private updateLocalTicket(ticket: Ticket) {
        this.ticketsSignal.update(ts => ts.map(t => t.id === ticket.id ? ticket : t));
    }

    private mapToTicket(apiData: any): Ticket {
        const ticket: Ticket = {
            id: apiData.id,
            subject: apiData.subject,
            description: apiData.description,
            status: apiData.status,
            priority: apiData.priority,
            created: apiData.created_at,
            requester: apiData.requester,
            companyName: apiData.company_name,
            assigneeName: apiData.assignee_name,
            employee: apiData.assignee_name, // Map to employee for legacy
            assignedEmployee: apiData.assignee_name, // Map for legacy
            mobileNumber: apiData.mobile_number,
            emailId: apiData.email_id,
            assignedEmployeeId: apiData.assigned_employee_id,
            deadline: apiData.deadline,
            acknowledgedAt: apiData.acknowledged_at,
            submissionText: apiData.submission_text,
            submissionScreenshot: apiData.submission_screenshot,
            hardwareModel: apiData.hardware_model,
            hardwareCharges: apiData.hardware_charges,
            timeElapsed: apiData.time_elapsed,
            managerFeedback: apiData.manager_feedback,
            responseSlaTime: apiData.response_sla_time,
            resolutionSlaTime: apiData.resolution_sla_time,
            escalationLevel: apiData.escalation_level,
            slaStatus: apiData.sla_status,
            timeline: apiData.timeline ? apiData.timeline.map((ev: any) => ({
                event: ev.event,
                timestamp: ev.created_at,
                user: ev.actor
            })) : []
        };
        return ticket;
    }
}
