import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.dev';
import { Observable, tap } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class WorkflowService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/workflows`;

    private workflowsSignal = signal<any[]>([]);
    workflows = this.workflowsSignal.asReadonly();

    fetchWorkflows(): Observable<any> {
        return this.http.get<any>(this.apiUrl).pipe(
            tap(res => {
                if (res.success) {
                    this.workflowsSignal.set(res.data);
                }
            })
        );
    }

    getWorkflowById(id: number | string): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${id}`);
    }

    createWorkflow(workflow: any): Observable<any> {
        return this.http.post<any>(this.apiUrl, workflow).pipe(
            tap(() => this.fetchWorkflows().subscribe())
        );
    }

    updateWorkflow(id: number | string, workflow: any): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${id}`, workflow).pipe(
            tap(() => this.fetchWorkflows().subscribe())
        );
    }

    deleteWorkflow(id: number | string): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
            tap(() => this.fetchWorkflows().subscribe())
        );
    }
}
