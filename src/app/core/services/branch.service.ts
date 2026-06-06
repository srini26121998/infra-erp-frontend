import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment.dev';

export interface Branch {
    id: string | number;
    companyId: string;
    companyName?: string;
    name: string;
    code: string;
    location: string;
    address: string;
    phone: string;
    email: string;
    manager: string;
    status: 'Active' | 'Inactive';
    coordinates?: string;
    employeeCount?: number;
}

@Injectable({
    providedIn: 'root'
})
export class BranchService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/branches`;

    private _branches = signal<Branch[]>([]);
    readonly branches = computed(() => this._branches());
    public isLoading = signal<boolean>(false);

    constructor() {
        this.fetchBranches().subscribe();
    }

    fetchBranches(filters?: any): Observable<Branch[]> {
        this.isLoading.set(true);
        let params = new HttpParams();
        if (filters?.companyId) params = params.set('companyId', filters.companyId);
        if (filters?.status) params = params.set('status', filters.status);

        return this.http.get<{ success: boolean, data: any[] }>(this.apiUrl, { params }).pipe(
            map(res => res.data.map(b => this.mapToBranch(b))),
            tap(branches => {
                this._branches.set(branches);
                this.isLoading.set(false);
            }),
            catchError(err => {
                console.error('Error fetching branches:', err);
                this.isLoading.set(false);
                return of([]);
            })
        );
    }

    getBranchById(id: string | number): Observable<Branch> {
        return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
            map(res => {
                console.log('Branch API response:', JSON.stringify(res, null, 2));

                // Try to extract branch data from response
                // Standard format: { success, data: { id, ... } }
                // Direct format: { id, ... } (no wrapper)
                // Nested format: { success, data: { branch: { id, ... } } }
                let branchData: any;

                if (res && typeof res === 'object' && 'data' in res) {
                    // Wrapped { success, data } format
                    branchData = res.data;
                } else {
                    // Direct response format (no wrapper)
                    branchData = res;
                }

                // If data is null/undefined, the branch doesn't exist
                if (branchData === null || branchData === undefined) {
                    console.error('Branch not found - data is', branchData);
                    throw new Error('Invalid branch data received from API');
                }

                // If the extracted data doesn't have an id, check for a nested entity object
                if (!branchData.id && typeof branchData === 'object' && !Array.isArray(branchData)) {
                    const nestedEntity = Object.values(branchData).find(
                        (v): v is Record<string, unknown> =>
                            v !== null && typeof v === 'object' && !Array.isArray(v) && 'id' in v
                    );
                    if (nestedEntity) {
                        branchData = nestedEntity as any;
                    }
                }

                if (!branchData || !branchData.id) {
                    console.error('Invalid branch data structure:', branchData);
                    throw new Error('Invalid branch data received from API');
                }
                return this.mapToBranch(branchData);
            }),
            catchError(err => {
                console.error('Error fetching branch by ID:', err);
                throw err;
            })
        );
    }

    addBranch(branch: Partial<Branch>): Observable<any> {
        return this.http.post(this.apiUrl, this.mapToApiBranch(branch)).pipe(
            tap(() => this.fetchBranches().subscribe())
        );
    }

    updateBranch(id: string | number, updatedBranch: Partial<Branch>): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}`, this.mapToApiBranch(updatedBranch)).pipe(
            tap(() => this.fetchBranches().subscribe())
        );
    }

    deleteBranch(id: string | number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`).pipe(
            tap(() => this.fetchBranches().subscribe())
        );
    }

    private mapToBranch(api: any): Branch {
        return {
            id: api.id,
            companyId: api.company_id,
            companyName: api.company_name,
            name: api.name,
            code: api.code,
            location: api.location,
            address: api.address,
            phone: api.phone,
            email: api.email,
            manager: api.manager,
            status: api.status,
            coordinates: api.coordinates,
            employeeCount: Number(api.employee_count || 0)
        };
    }

    private mapToApiBranch(b: any): any {
        return {
            company_id: b.companyId,
            name: b.name,
            code: b.code,
            location: b.location,
            address: b.address,
            phone: b.phone,
            email: b.email,
            manager: b.manager,
            coordinates: b.coordinates,
            status: b.status
        };
    }
}

