import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment.dev';

export interface Company {
    id: string;
    name: string;
    code: string;
    industry?: string;
    status: 'Active' | 'Pending' | 'Inactive';
    email?: string;
    phone?: string;
    location?: string;
    address?: string;
    coordinates?: string;
    head?: string;
    subscriptionPlan?: string;
    billingCycle?: string;
    activationDate?: string;
    renewalDate?: string;
    monthlyCost?: number;
    annualCost?: number;
    totalSpent?: number;
    branchCount?: number;
}

@Injectable({
    providedIn: 'root'
})
export class CompanyService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/companies`;
    
    private _companies = signal<Company[]>([]);
    readonly companies = this._companies.asReadonly();
    public isLoading = signal<boolean>(false);

    fetchCompanies(filters?: any): Observable<Company[]> {
        this.isLoading.set(true);
        let params = new HttpParams();
        if (filters?.status) params = params.set('status', filters.status);
        if (filters?.name) params = params.set('name', filters.name);

        return this.http.get<{success: boolean, data: any[]}>(this.apiUrl, { params }).pipe(
            map(res => res.data.map(c => this.mapToCompany(c))),
            tap(companies => {
                this._companies.set(companies);
                this.isLoading.set(false);
            }),
            catchError(err => {
                console.error('Error fetching companies:', err);
                this.isLoading.set(false);
                return of([]);
            })
        );
    }

    getCompanyById(id: string): Observable<Company> {
        return this.http.get<{success: boolean, data: any}>(`${this.apiUrl}/${id}`).pipe(
            map(res => this.mapToCompany(res.data))
        );
    }

    addCompany(company: Partial<Company>): Observable<any> {
        return this.http.post(this.apiUrl, this.mapToApiCompany(company)).pipe(
            tap(() => this.fetchCompanies().subscribe())
        );
    }

    updateCompany(id: string, updatedCompany: Partial<Company>): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}`, this.mapToApiCompany(updatedCompany)).pipe(
            tap(() => this.fetchCompanies().subscribe())
        );
    }

    patchStatus(id: string, status: string): Observable<any> {
        return this.http.patch(`${this.apiUrl}/${id}/status`, { status }).pipe(
            tap(() => this.fetchCompanies().subscribe())
        );
    }

    deleteCompany(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`).pipe(
            tap(() => this.fetchCompanies().subscribe())
        );
    }

    private mapToCompany(api: any): Company {
        return {
            id: api.id,
            name: api.name,
            code: api.code,
            industry: api.industry,
            status: api.status,
            email: api.email,
            phone: api.phone,
            location: api.location,
            address: api.address,
            coordinates: api.coordinates,
            head: api.head,
            subscriptionPlan: api.subscription_plan,
            billingCycle: api.billing_cycle,
            activationDate: api.activation_date,
            renewalDate: api.renewal_date,
            monthlyCost: Number(api.monthly_cost || 0),
            annualCost: Number(api.annual_cost || 0),
            totalSpent: Number(api.total_spent || 0),
            branchCount: Number(api.branch_count || 0)
        };
    }

    private mapToApiCompany(c: any): any {
        return {
            name: c.name,
            industry: c.industry,
            head: c.head,
            email: c.email,
            phone: c.phone,
            location: c.location,
            address: c.address,
            coordinates: c.coordinates,
            status: c.status,
            subscription_plan: c.subscriptionPlan,
            billing_cycle: c.billingCycle,
            activation_date: c.activationDate,
            renewal_date: c.renewalDate,
            monthly_cost: c.monthlyCost,
            annual_cost: c.annualCost
        };
    }
}

