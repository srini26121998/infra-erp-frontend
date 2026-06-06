import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment.dev';
import { TimesheetEntry } from '../models/timesheet.model';

@Injectable({
    providedIn: 'root'
})
export class TimesheetService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/payroll/timesheets`;

    private timesheetsSignal = signal<TimesheetEntry[]>([]);
    public isLoading = signal<boolean>(false);

    getTimesheets() {
        return this.timesheetsSignal.asReadonly();
    }

    fetchTimesheets(employeeId?: string, month?: number, year?: number): Observable<TimesheetEntry[]> {
        this.isLoading.set(true);
        let params = new HttpParams();
        if (employeeId) params = params.set('employeeId', employeeId);
        if (month) params = params.set('month', month.toString());
        if (year) params = params.set('year', year.toString());

        return this.http.get<{ success: boolean, data: any[] }>(this.apiUrl, { params }).pipe(
            map(res => res.data.map(t => this.mapToTimesheetEntry(t))),
            tap(entries => {
                this.timesheetsSignal.set(entries);
                this.isLoading.set(false);
            }),
            catchError(err => {
                console.error('Error fetching timesheets:', err);
                this.isLoading.set(false);
                return of([]);
            })
        );
    }

    submitTimesheetEntries(entries: Partial<TimesheetEntry>[]): Observable<any> {
        // The backend seems to expect individual entries. 
        // For a week, we might need multiple calls or a bulk endpoint.
        // Assuming individual for now as per model.js
        return this.http.post(this.apiUrl, entries.map(e => this.mapToApiTimesheet(e)));
    }

    private mapToTimesheetEntry(api: any): TimesheetEntry {
        return {
            id: api.id,
            employeeId: api.employee_id,
            projectId: api.project_id,
            amcId: api.amc_id,
            workDate: api.work_date,
            hoursWorked: Number(api.hours_worked),
            description: api.description,
            status: api.status,
            approvedBy: api.approved_by,
            approvedAt: api.approved_at
        };
    }

    private mapToApiTimesheet(t: any): any {
        return {
            employee_id: t.employeeId,
            project_id: t.projectId,
            amc_id: t.amcId,
            work_date: t.workDate,
            hours_worked: t.hoursWorked,
            description: t.description,
            status: t.status
        };
    }
}
