import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment.dev';
import { Contract } from '../models/contract.model';

@Injectable({
    providedIn: 'root'
})
export class ContractService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/contracts`;
    private contractsSignal = signal<Contract[]>([]);

    public contracts = computed(() => this.contractsSignal());

    constructor() {
        this.getContractsList().subscribe();
    }

    getContracts() {
        return this.contracts;
    }

    getContractsList(filters: any = {}): Observable<any> {
        return this.http.get<any>(this.apiUrl, { params: filters }).pipe(
            tap(res => {
                if (res.success) {
                    const mapped = res.data.map((c: any) => this.mapContract(c));
                    this.contractsSignal.set(mapped);
                }
            })
        );
    }

    getContractById(id: string): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${id}`);
    }

    addContract(contract: any): Observable<any> {
        const payload = this.mapToBackend(contract);
        return this.http.post<any>(this.apiUrl, payload).pipe(
            tap(() => this.getContractsList().subscribe())
        );
    }

    updateContract(id: string, updates: any): Observable<any> {
        const payload = this.mapToBackend(updates);
        return this.http.put<any>(`${this.apiUrl}/${id}`, payload).pipe(
            tap(() => this.getContractsList().subscribe())
        );
    }

    advanceStatus(id: number, status: string): Observable<any> {
        return this.http.patch<any>(`${this.apiUrl}/${id}/status`, { status }).pipe(
            tap(() => this.getContractsList().subscribe())
        );
    }

    deleteContract(id: string): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
            tap(() => this.getContractsList().subscribe())
        );
    }

    private mapContract(data: any): Contract {
        return {
            id: data.id,
            contractNumber: data.contract_number,
            contractName: data.contract_name,
            contractType: data.contract_type,
            client: data.client,
            contractValue: Number(data.contract_value),
            contractDate: data.contract_date,
            startDate: data.start_date,
            endDate: data.end_date,
            projectManager: data.project_manager,
            paymentTerms: data.payment_terms,
            retentionPercentage: Number(data.retention_percentage),
            mobilizationAdvPercentage: Number(data.mobilization_adv_percentage),
            escalationClause: data.escalation_clause,
            penaltyClause: data.penalty_clause,
            location: data.location || [],
            status: data.status,
            createdAt: data.created_at,
            updatedAt: data.updated_at
        };
    }

    private mapToBackend(contract: any) {
        return {
            contract_name: contract.contractName,
            contract_type: contract.contractType,
            client: contract.client,
            contract_value: contract.contractValue,
            contract_date: contract.contractDate,
            start_date: contract.startDate,
            end_date: contract.endDate,
            project_manager: contract.projectManager,
            payment_terms: contract.paymentTerms,
            retention_percentage: contract.retentionPercentage,
            mobilization_adv_percentage: contract.mobilizationAdvPercentage,
            escalation_clause: contract.escalationClause,
            penalty_clause: contract.penaltyClause,
            location: contract.location,
            status: contract.status
        };
    }
}
