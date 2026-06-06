import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment.dev';
import { Observable, tap, map, catchError, of } from 'rxjs';
import { PayrollRecord, SalaryStructure, AttendanceSummary } from '../models/payroll.model';
import { CompanyPayrollConfig, EmployeePayrollMap } from '../models/payroll.config.model';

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

@Injectable({
    providedIn: 'root'
})
export class PayrollService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/payroll`;
    private structuresUrl = `${environment.apiBaseUrl}/salary-structures`;

    private payrollsSignal = signal<PayrollRecord[]>([]);
    public payrolls = computed(() => this.payrollsSignal());

    public companyConfigs = signal<CompanyPayrollConfig[]>([]);
    public employeeMaps = signal<EmployeePayrollMap[]>([]);
    public isLoading = signal<boolean>(false);

    constructor() {
        this.loadInitialData();
    }

    private loadInitialData() {
        this.fetchSettings().subscribe();
        this.fetchEmployeeMaps().subscribe();
    }

    // ─────────────────────────────────────────────────────────────
    // Payroll Records
    // ─────────────────────────────────────────────────────────────

    fetchPayrolls(month?: string, year?: number, companyId?: string, search?: string): Observable<ApiResponse<PayrollRecord[]>> {
        this.isLoading.set(true);
        let params = new HttpParams();
        if (month) params = params.set('month', month);
        if (year) params = params.set('year', year.toString());
        if (companyId) params = params.set('companyId', companyId);
        if (search) params = params.set('search', search);

        return this.http.get<ApiResponse<any[]>>(this.apiUrl, { params }).pipe(
            map(res => ({
                ...res,
                data: Array.isArray(res.data) ? res.data.map(d => this.mapToPayrollRecord(d)) : []
            })),
            tap(res => {
                this.payrollsSignal.set(res.data);
                this.isLoading.set(false);
            }),
            catchError(err => {
                this.isLoading.set(false);
                return of({ success: false, data: [] as PayrollRecord[] });
            })
        );
    }

    processPayroll(month: string, year: number, companyId: string): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/process`, { month, year, companyId }).pipe(
            tap(res => {
                if (res.success) {
                    this.fetchPayrolls(month, year, companyId).subscribe();
                }
            })
        );
    }

    getPayrollById(id: string): Observable<ApiResponse<PayrollRecord>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
            map(res => ({
                ...res,
                data: res.data ? this.mapToPayrollRecord(res.data) : null as any
            }))
        );
    }

    createPayroll(record: any): Observable<ApiResponse<PayrollRecord>> {
        const payload = this.mapToApiRecord(record);
        return this.http.post<ApiResponse<any>>(this.apiUrl, payload).pipe(
            map(res => ({
                ...res,
                data: res.data ? this.mapToPayrollRecord(res.data) : null as any
            })),
            tap(res => {
                if (res.success) {
                    this.payrollsSignal.update(prev => [res.data, ...prev]);
                }
            })
        );
    }

    updatePayroll(id: string, record: any): Observable<ApiResponse<PayrollRecord>> {
        const payload = this.mapToApiRecord(record);
        return this.http.put<ApiResponse<any>>(`${this.apiUrl}/${id}`, payload).pipe(
            map(res => ({
                ...res,
                data: res.data ? this.mapToPayrollRecord(res.data) : null as any
            })),
            tap(res => {
                if (res.success) {
                    this.payrollsSignal.update(prev => prev.map(p => p.id === id ? res.data : p));
                }
            })
        );
    }

    deletePayroll(id: string): Observable<ApiResponse<any>> {
        return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
            tap(res => {
                if (res.success) {
                    this.payrollsSignal.update(prev => prev.filter(p => p.id !== id));
                }
            })
        );
    }

    getPayslip(id: string): Observable<ApiResponse<any>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}/payslip`);
    }

    // ─────────────────────────────────────────────────────────────
    // Payroll Settings / Configs
    // ─────────────────────────────────────────────────────────────

    fetchSettings(): Observable<ApiResponse<CompanyPayrollConfig[]>> {
        return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/settings`).pipe(
            map(res => ({
                ...res,
                data: Array.isArray(res.data) ? res.data.map(d => this.mapToCompanyConfig(d)) : []
            })),
            tap(res => this.companyConfigs.set(res.data))
        );
    }

    updateSettings(companyId: string, config: any): Observable<ApiResponse<CompanyPayrollConfig>> {
        return this.http.put<ApiResponse<any>>(`${this.apiUrl}/settings/${companyId}`, config).pipe(
            map(res => ({
                ...res,
                data: res.data ? this.mapToCompanyConfig(res.data) : null as any
            })),
            tap(res => {
                if (res.success) {
                    this.companyConfigs.update(prev => {
                        const idx = prev.findIndex(c => c.companyId === companyId);
                        if (idx > -1) {
                            const updated = [...prev];
                            updated[idx] = res.data;
                            return updated;
                        }
                        return [...prev, res.data];
                    });
                }
            })
        );
    }

    // ─────────────────────────────────────────────────────────────
    // Employee Payroll Maps
    // ─────────────────────────────────────────────────────────────

    fetchEmployeeMaps(companyId?: string): Observable<ApiResponse<EmployeePayrollMap[]>> {
        let params = new HttpParams();
        if (companyId) params = params.set('companyId', companyId);

        return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/employee-maps`, { params }).pipe(
            map(res => ({
                ...res,
                data: Array.isArray(res.data) ? res.data.map(d => this.mapToEmployeeMap(d)) : []
            })),
            tap(res => this.employeeMaps.set(res.data))
        );
    }

    updateEmployeeMap(employeeId: string, data: any): Observable<ApiResponse<EmployeePayrollMap>> {
        return this.http.put<ApiResponse<any>>(`${this.apiUrl}/employee-maps/${employeeId}`, data).pipe(
            map(res => ({
                ...res,
                data: res.data ? this.mapToEmployeeMap(res.data) : null as any
            })),
            tap(res => {
                if (res.success) {
                    this.employeeMaps.update(prev => {
                        const idx = prev.findIndex(m => m.employeeId === employeeId);
                        if (idx > -1) {
                            const updated = [...prev];
                            updated[idx] = res.data;
                            return updated;
                        }
                        return [...prev, res.data];
                    });
                }
            })
        );
    }

    // ─────────────────────────────────────────────────────────────
    // Mappers
    // ─────────────────────────────────────────────────────────────

    private mapToPayrollRecord(api: any): PayrollRecord {
        return {
            id: api.id,
            organizationCode: api.company_id,
            employeeId: api.employee_id,
            employeeCode: api.emp_code,
            employeeName: api.employee_name,
            designation: api.designation || 'Staff',
            month: api.month,
            year: api.year,
            attendance: typeof api.attendance === 'string' ? JSON.parse(api.attendance) : api.attendance,
            salary: {
                basic: Number(api.basic || 0),
                hra: Number(api.hra || 0),
                conveyance: Number(api.conveyance || 0),
                da: Number(api.da || 0),
                medical: Number(api.medical || 0),
                otherAllowances: Number(api.other_allowances || 0),
                grossSalary: Number(api.gross_salary || 0)
            },
            deductions: {
                lopDays: Number(api.lop_days || 0),
                lopAmount: Number(api.lop_amount || 0),
                pf: Number(api.pf || 0),
                esi: Number(api.esi || 0),
                totalDeductions: Number(api.total_deductions || 0)
            },
            netSalary: Number(api.net_salary || 0),
            status: api.status,
            processedDate: api.processed_date
        };
    }

    private mapToCompanyConfig(api: any): CompanyPayrollConfig {
        return {
            companyId: api.company_id,
            payCycle: api.pay_cycle,
            calculationBasis: api.calculation_basis,
            statutory: {
                pfEnabled: api.pf_enabled,
                pfRate: api.pf_rate,
                pfEmployerRate: api.pf_employer_rate,
                esiEnabled: api.esi_enabled,
                esiRate: api.esi_rate,
                esiEmployerRate: api.esi_employer_rate,
                ptEnabled: api.pt_enabled,
                tdsEnabled: api.tds_enabled
            },
            salaryComponents: typeof api.salary_components === 'string' ? JSON.parse(api.salary_components) : api.salary_components
        };
    }

    private mapToEmployeeMap(api: any): EmployeePayrollMap {
        return {
            employeeId: api.employee_id,
            companyId: api.company_id,
            pfNumber: api.pf_number,
            esiNumber: api.esi_number,
            bankAccount: api.bank_account,
            salaryStructure: {
                baseSalary: Number(api.base_salary || 0),
                components: typeof api.component_overrides === 'string' ? JSON.parse(api.component_overrides) : (api.component_overrides || {})
            }
        };
    }

    private mapToApiRecord(record: any): any {
        return {
            company_id: record.organizationCode,
            employee_id: record.employeeCode || record.employeeId,
            employee_name: record.employeeName,
            designation: record.designation,
            month: record.month,
            year: record.year,
            basic: record.salary?.basic,
            hra: record.salary?.hra,
            conveyance: record.salary?.conveyance,
            da: record.salary?.da,
            medical: record.salary?.medical,
            other_allowances: record.salary?.otherAllowances,
            gross_salary: record.salary?.grossSalary,
            lop_days: record.deductions?.lopDays,
            lop_amount: record.deductions?.lopAmount,
            pf: record.deductions?.pf,
            esi: record.deductions?.esi,
            total_deductions: record.deductions?.totalDeductions,
            net_salary: record.netSalary,
            status: record.status,
            attendance: JSON.stringify(record.attendance || {})
        };
    }
}
