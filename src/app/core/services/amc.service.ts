import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment.dev';
import { AMCContract, ServiceTicket } from '../models/amc.model';

@Injectable({
    providedIn: 'root'
})
export class AMCService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/amc`;

    private contractsSignal = signal<AMCContract[]>([]);
    private ticketsSignal = signal<ServiceTicket[]>([]);
    public isLoading = signal<boolean>(false);

    constructor() {
        this.fetchContracts().subscribe();
        this.fetchTickets().subscribe();
    }

    getContracts() {
        return this.contractsSignal.asReadonly();
    }

    getTickets() {
        return this.ticketsSignal.asReadonly();
    }

    fetchContracts(): Observable<AMCContract[]> {
        this.isLoading.set(true);
        return this.http.get<{ success: boolean, data: any[] }>(this.apiUrl).pipe(
            map(res => res.data.map(c => this.mapToAMCContract(c))),
            tap(contracts => {
                this.contractsSignal.set(contracts);
                this.isLoading.set(false);
            }),
            catchError(err => {
                console.error('Error fetching AMC contracts:', err);
                this.isLoading.set(false);
                return of([]);
            })
        );
    }

    fetchTickets(): Observable<ServiceTicket[]> {
        this.isLoading.set(true);
        return this.http.get<{ success: boolean, data: any[] }>(`${this.apiUrl}/tickets`).pipe(
            map(res => res.data.map(t => this.mapToServiceTicket(t))),
            tap(tickets => {
                this.ticketsSignal.set(tickets);
                this.isLoading.set(false);
            }),
            catchError(err => {
                console.error('Error fetching AMC tickets:', err);
                this.isLoading.set(false);
                return of([]);
            })
        );
    }

    getContractById(id: number | string): Observable<AMCContract> {
        return this.http.get<{ success: boolean, data: any }>(`${this.apiUrl}/${id}`).pipe(
            map(res => this.mapToAMCContract(res.data))
        );
    }

    getTicketById(id: number | string): Observable<ServiceTicket> {
        return this.http.get<{ success: boolean, data: any }>(`${this.apiUrl}/tickets/${id}`).pipe(
            map(res => this.mapToServiceTicket(res.data))
        );
    }

    addContract(contract: Partial<AMCContract>): Observable<any> {
        return this.http.post(this.apiUrl, this.mapToApiContract(contract)).pipe(
            tap(() => this.fetchContracts().subscribe())
        );
    }

    updateContract(id: number | string, contract: Partial<AMCContract>): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}`, this.mapToApiContract(contract)).pipe(
            tap(() => this.fetchContracts().subscribe())
        );
    }

    addTicket(ticket: Partial<ServiceTicket>): Observable<any> {
        return this.http.post(`${this.apiUrl}/tickets`, this.mapToApiTicket(ticket)).pipe(
            tap(() => this.fetchTickets().subscribe())
        );
    }

    updateTicketStatus(id: number | string, status: string, actualTime?: string): Observable<any> {
        return this.http.patch(`${this.apiUrl}/tickets/${id}/status`, { status, actual_time: actualTime }).pipe(
            tap(() => this.fetchTickets().subscribe())
        );
    }

    exportContract(id: number | string): Observable<any> {
        return this.http.get(`${this.apiUrl}/${id}/export`, { responseType: 'blob' as 'json' });
    }

    auditContract(id: number | string): Observable<any> {
        return this.http.post(`${this.apiUrl}/${id}/audit`, {});
    }

    // Mappers
    private mapToAMCContract(api: any): AMCContract {
        return {
            id: api.id,
            amcNumber: api.amc_number,
            amcName: api.amc_name,
            customer: api.customer,
            amcType: api.amc_type,
            numberOfUnits: api.number_of_units,
            startDate: api.start_date,
            endDate: api.end_date,
            totalAmcValue: Number(api.total_amc_value),
            paymentFrequency: api.payment_frequency,
            responseTimeSLA: api.response_time_sla,
            resolutionTimeSLA: api.resolution_time_sla,
            penaltyPerHour: Number(api.penalty_per_hour),
            autoRenewal: api.auto_renewal,
            status: api.status
        };
    }

    private mapToApiContract(c: any): any {
        return {
            amc_number: c.amcNumber,
            amc_name: c.amcName,
            customer: c.customer,
            amc_type: c.amcType,
            number_of_units: c.numberOfUnits,
            start_date: c.startDate,
            end_date: c.endDate,
            total_amc_value: c.totalAmcValue,
            payment_frequency: c.paymentFrequency,
            response_time_sla: c.responseTimeSLA,
            resolution_time_sla: c.resolutionTimeSLA,
            penalty_per_hour: c.penaltyPerHour,
            auto_renewal: c.autoRenewal
        };
    }

    private mapToServiceTicket(api: any): ServiceTicket {
        return {
            id: api.id,
            ticketNumber: api.ticket_number,
            amcId: api.amc_id,
            amcContractName: api.amc_contract_name || api.amc_name || '',
            callDateTime: api.call_date_time,
            callType: api.call_type,
            equipmentUnit: api.equipment_unit,
            reportedBy: api.reported_by,
            contactNumber: api.contact_number,
            problemDescription: api.problem_description,
            priority: api.priority,
            assignedTo: api.assigned_to,
            responseDueBy: api.response_due_by,
            resolutionDueBy: api.resolution_due_by,
            status: api.status,
            responseActualDateTime: api.response_actual_datetime,
            resolutionActualDateTime: api.resolution_actual_datetime
        };
    }

    private mapToApiTicket(t: any): any {
        return {
            ticket_number: t.ticketNumber,
            amc_id: t.amcId,
            call_date_time: t.callDateTime,
            call_type: t.callType,
            equipment_unit: t.equipmentUnit,
            reported_by: t.reportedBy,
            contact_number: t.contactNumber,
            problem_description: t.problemDescription,
            priority: t.priority,
            assigned_to: t.assignedTo,
            response_due_by: t.responseDueBy,
            resolution_due_by: t.resolutionDueBy
        };
    }
}

