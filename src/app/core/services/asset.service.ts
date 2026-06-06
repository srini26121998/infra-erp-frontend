import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment.dev';

export interface EmployeeAsset {
    id: string | number;
    tag: string;
    employeeId: string;
    name: string;
    category: string;
    employeeName: string;
    emp_code?: string;
    distributedOn: string;
    returnedOn?: string;
    status: string;
    notes?: string;
    processor?: string;
    memory?: string;
    storage?: string;
    network?: string;
    encryption?: string;
}

export interface CompanyAsset {
    id: string | number;
    name: string;
    category: string;
    quantity: number;
    purchaseDate: string;
    warrantyExpiry: string;
    status: string;
    subscriptionPlan?: string;
    billingCycle?: string;
    monthlyCost?: number;
    annualCost?: number;
    totalSpent?: number;
    activationDate?: string;
    renewalDate?: string;
    companyName?: string;
    email?: string;
    phoneNumber?: string;
    address?: string;
    companyStatus?: string;
}

export interface AssetMaintenance {
    id?: string | number;
    assetId?: string | number;
    assetName: string;
    assetTag?: string;
    serviceType: string;
    cost: number;
    maintenanceDate: string;
    description: string;
    status: string;
    performedBy?: string;
}

export interface AssetAudit {
    id: string | number;
    assetId?: number;
    assetTag: string;
    action: string;
    custodianName: string;
    notes: string;
    createdAt: string;
    performedByName: string;
}

@Injectable({
    providedIn: 'root'
})
export class AssetService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/assets`;

    private employeeAssetsSignal = signal<EmployeeAsset[]>([]);
    private companyAssetsSignal = signal<CompanyAsset[]>([]);
    private maintenanceLogsSignal = signal<AssetMaintenance[]>([]);
    private auditLogsSignal = signal<AssetAudit[]>([]);

    public employeeAssets = computed(() => this.employeeAssetsSignal());
    public companyAssets = computed(() => this.companyAssetsSignal());
    public maintenanceLogs = computed(() => this.maintenanceLogsSignal());
    public auditLogs = computed(() => this.auditLogsSignal());
    public assets = computed(() => [...this.employeeAssetsSignal(), ...this.companyAssetsSignal()]);

    /** ─── Employee Assets ───────────────────────────────────────── */
    // ... (rest of methods)

    getEmployeeAssets(employeeId?: string): Observable<any> {
        const url = employeeId ? `${this.apiUrl}/employee?employeeId=${employeeId}` : `${this.apiUrl}/employee`;
        return this.http.get<any>(url).pipe(
            tap(res => {
                if (res.success) {
                    const mapped = res.data.map((a: any) => this.mapEmployeeAsset(a));
                    this.employeeAssetsSignal.set(mapped);
                }
            })
        );
    }

    getEmployeeAssetById(id: string | number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/employee/${id}`);
    }

    getAssetHistory(id: string | number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/employee/${id}/history`);
    }

    saveEmployeeAsset(asset: any): Observable<any> {
        if (asset.id && asset.id !== 0) {
            return this.http.put<any>(`${this.apiUrl}/employee/${asset.id}`, asset).pipe(
                tap(() => this.getEmployeeAssets().subscribe())
            );
        } else {
            const { id, ...payload } = asset;
            return this.http.post<any>(`${this.apiUrl}/employee`, payload).pipe(
                tap(() => this.getEmployeeAssets().subscribe())
            );
        }
    }

    deleteEmployeeAsset(id: string | number): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/employee/${id}`).pipe(
            tap(() => this.getEmployeeAssets().subscribe())
        );
    }

    private mapEmployeeAsset(data: any): EmployeeAsset {
        return {
            id: data.id,
            tag: data.tag,
            employeeId: data.employee_id,
            name: data.name,
            category: data.category,
            employeeName: data.employee_name || 'N/A',
            emp_code: data.emp_code,
            distributedOn: data.distributed_on,
            returnedOn: data.returned_on,
            status: data.status,
            notes: data.notes,
            processor: data.processor || 'N/A',
            memory: data.memory || 'N/A',
            storage: data.storage || 'N/A',
            network: data.network || 'N/A',
            encryption: data.encryption || 'N/A'
        };
    }

    /** ─── Company Assets ────────────────────────────────────────── */

    getCompanyAssets(filters: any = {}): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/company`, { params: filters }).pipe(
            tap(res => {
                if (res.success) {
                    const mapped = res.data.map((a: any) => this.mapCompanyAsset(a));
                    this.companyAssetsSignal.set(mapped);
                }
            })
        );
    }

    saveCompanyAsset(asset: any): Observable<any> {
        // Build payload using snake_case to match the API's expected format
        const payload: any = {
            company_name:      asset.companyName      ?? '',
            email:            asset.email            ?? '',
            phone_number:     asset.phoneNumber      ?? '',
            name:             asset.name             ?? '',
            category:         asset.category         ?? '',
            quantity:         Number(asset.quantity) || 0,
            purchase_date:    asset.purchaseDate     ?? '',
            warranty_expiry:  asset.warrantyExpiry   ?? '',
            address:          asset.address          ?? '',
            status:           asset.status           ?? 'Active',
            company_status:   asset.companyStatus    ?? 'Active',
            monthly_cost:     Number(asset.monthlyCost)  || 0,
            annual_cost:      Number(asset.annualCost)   || 0,
            total_spent:      Number(asset.totalSpent)   || 0,
            subscription_plan: asset.subscriptionPlan ?? '',
            billing_cycle:    asset.billingCycle     ?? 'Monthly',
            activation_date:  asset.activationDate   ?? '',
            renewal_date:     asset.renewalDate      ?? '',
        };

        if (asset.id && asset.id !== 0) {
            // Edit: include id in body too (some APIs require it)
            return this.http.put<any>(`${this.apiUrl}/company/${asset.id}`, { ...payload, id: asset.id }).pipe(
                tap(() => this.getCompanyAssets().subscribe())
            );
        } else {
            // Create: no id in body
            return this.http.post<any>(`${this.apiUrl}/company`, payload).pipe(
                tap(() => this.getCompanyAssets().subscribe())
            );
        }
    }

    deleteCompanyAsset(id: string | number): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/company/${id}`).pipe(
            tap(() => this.getCompanyAssets().subscribe())
        );
    }

    getCompanyAssetById(id: string | number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/company/${id}`);
    }

    deactivateCompanyService(id: string | number): Observable<any> {
        return this.http.patch<any>(`${this.apiUrl}/company/${id}/deactivate`, {});
    }

    private mapCompanyAsset(data: any): CompanyAsset {
        return {
            id: data.id,
            name: data.name,
            category: data.category,
            quantity: data.quantity,
            purchaseDate: data.purchase_date,
            warrantyExpiry: data.warranty_expiry,
            status: data.status,
            subscriptionPlan: data.subscription_plan,
            billingCycle: data.billing_cycle,
            monthlyCost: data.monthly_cost,
            annualCost: data.annual_cost,
            totalSpent: data.total_spent,
            activationDate: data.activation_date,
            renewalDate: data.renewal_date,
            companyName: data.vendor_name || data.company_name,
            email: data.email,
            phoneNumber: data.phone_number,
            address: data.address,
            companyStatus: data.company_status || data.status
        };
    }

    /** ─── Asset Maintenance ────────────────────────────────────── */

    getMaintenanceLogs(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/maintenance`).pipe(
            tap(res => {
                if (res.success) {
                    const mapped = res.data.map((m: any) => this.mapMaintenanceLog(m));
                    this.maintenanceLogsSignal.set(mapped);
                }
            })
        );
    }

    saveMaintenanceLog(log: any): Observable<any> {
        if (log.id && log.id !== 0) {
            return this.http.put<any>(`${this.apiUrl}/maintenance/${log.id}`, log).pipe(
                tap(() => this.getMaintenanceLogs().subscribe())
            );
        } else {
            const { id, ...payload } = log;
            return this.http.post<any>(`${this.apiUrl}/maintenance`, payload).pipe(
                tap(() => this.getMaintenanceLogs().subscribe())
            );
        }
    }

    deleteMaintenanceLog(id: string | number): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/maintenance/${id}`).pipe(
            tap(() => this.getMaintenanceLogs().subscribe())
        );
    }

    private mapMaintenanceLog(data: any): AssetMaintenance {
        return {
            id: data.id,
            assetId: data.asset_id,
            assetName: data.asset_name,
            assetTag: data.asset_tag,
            serviceType: data.service_type,
            cost: Number(data.cost),
            maintenanceDate: data.maintenance_date,
            description: data.description,
            status: data.status,
            performedBy: data.performed_by
        };
    }

    /** ─── Asset Audits ─────────────────────────────────────────── */

    getAuditLogs(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/audits`).pipe(
            tap(res => {
                if (res.success) {
                    const mapped = res.data.map((a: any) => this.mapAuditLog(a));
                    this.auditLogsSignal.set(mapped);
                }
            })
        );
    }

    private mapAuditLog(data: any): AssetAudit {
        return {
            id: data.id,
            assetId: data.asset_id,
            assetTag: data.asset_tag,
            action: data.action,
            custodianName: data.custodian_name,
            notes: data.notes,
            createdAt: data.created_at,
            performedByName: data.performed_by_name || 'System'
        };
    }
}

