import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment.dev';
import { Employee } from '../models/employee.model';
import { Observable, tap, map } from 'rxjs';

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
export class EmployeeService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/employees`;

    private employeesSignal = signal<Employee[]>([]);
    employees = computed(() => this.employeesSignal());

    listEmployees(): Observable<ApiResponse<any[]>> {
        return this.http.get<ApiResponse<any[]>>(this.apiUrl);
    }

    fetchEmployees(page: number = 1, limit: number = 20, status: string = ''): Observable<ApiResponse<any[]>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('limit', limit.toString())
            .set('status', status);

        return this.http.get<ApiResponse<any[]>>(this.apiUrl, { params }).pipe(
            tap(res => {
                if (res.success && Array.isArray(res.data)) {
                    const mappedEmployees = res.data.map(this.mapToEmployee);
                    this.employeesSignal.set(mappedEmployees);
                }
            })
        );
    }

    getEmployeeById(id: number | string): Observable<ApiResponse<any>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
            map(res => ({
                ...res,
                data: res.data ? this.mapToEmployee(res.data) : null
            }))
        );
    }

    addEmployee(employee: any): Observable<ApiResponse<any>> {
        const payload = {
            employeeId: employee.employeeId,
            name: employee.name,
            email: employee.email,
            personalEmail: employee.personalEmail,
            phoneNumber: employee.phoneNumber,
            role: employee.role,
            department: employee.department,
            designation: employee.designation,
            branch: employee.branch,
            joinDate: employee.joinDate,
            relievingDate: employee.relievingDate,
            grossSalary: Number(employee.grossSalary),
            netSalary: Number(employee.netSalary),
            aadhaarNumber: employee.aadhaarNumber,
            panNumber: employee.panNumber,
            bankName: employee.bankName,
            accountNumber: employee.accountNumber,
            ifscCode: employee.ifscCode,
            status: employee.status || 'Active'
        };

        return this.http.post<ApiResponse<any>>(this.apiUrl, payload);
    }

    updateEmployee(id: string | number, employee: any): Observable<ApiResponse<any>> {
        const payload = {
            employeeId: employee.employeeId,
            name: employee.name,
            email: employee.email,
            personalEmail: employee.personalEmail,
            phoneNumber: employee.phoneNumber,
            role: employee.role,
            department: employee.department,
            designation: employee.designation,
            branch: employee.branch,
            joinDate: employee.joinDate,
            relievingDate: employee.relievingDate,
            grossSalary: Number(employee.grossSalary),
            netSalary: Number(employee.netSalary),
            aadhaarNumber: employee.aadhaarNumber,
            panNumber: employee.panNumber,
            bankName: employee.bankName,
            accountNumber: employee.accountNumber,
            ifscCode: employee.ifscCode,
            status: employee.status
        };
        return this.http.put<ApiResponse<any>>(`${this.apiUrl}/${id}`, payload);
    }

    updateEmployeeStatus(id: string | number, status: string): Observable<ApiResponse<any>> {
        return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/${id}/status`, { status });
    }

    uploadDocument(employeeId: string | number, doc: { docType: string, fileName: string, fileUrl: string, fileSize: number }): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${employeeId}/documents`, doc);
    }

    getDocuments(employeeId: string | number): Observable<ApiResponse<any[]>> {
        return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/${employeeId}/documents`);
    }

    getAllPerformanceReviews(): Observable<ApiResponse<any[]>> {
        return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/performance`);
    }

    getPerformanceReviewById(reviewId: string | number): Observable<ApiResponse<any>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/performance/${reviewId}`);
    }

    addPerformanceReview(employeeId: string | number, data: any): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${employeeId}/performance`, data);
    }

    getPerformanceReviews(employeeId: string | number): Observable<ApiResponse<any[]>> {
        return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/${employeeId}/performance`);
    }

    updatePerformanceReview(employeeId: string | number, reviewId: string | number, data: any): Observable<ApiResponse<any>> {
        return this.http.put<ApiResponse<any>>(`${this.apiUrl}/${employeeId}/performance/${reviewId}`, data);
    }

    getAllCertifications(): Observable<ApiResponse<any[]>> {
        return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/certifications`);
    }

    getCertificationById(certId: string | number): Observable<ApiResponse<any>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/certifications/${certId}`);
    }

    addCertification(employeeId: string | number, data: any): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${employeeId}/certifications`, data);
    }

    getCertifications(employeeId: string | number): Observable<ApiResponse<any[]>> {
        return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/${employeeId}/certifications`);
    }

    updateCertification(employeeId: string | number, certId: string | number, data: any): Observable<ApiResponse<any>> {
        return this.http.put<ApiResponse<any>>(`${this.apiUrl}/${employeeId}/certifications/${certId}`, data);
    }

    deleteEmployee(id: number | string): Observable<ApiResponse<any>> {
        return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`);
    }

    bulkDeleteEmployees(ids: string[]): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/bulk-delete`, { ids });
    }

    private mapToEmployee(apiData: any): Employee {
        return {
            id: apiData.id,
            employeeId: apiData.employee_id,
            name: apiData.name,
            role: apiData.role,
            department: apiData.department_name || 'N/A',
            designation: apiData.designation_name || 'N/A',
            branch: apiData.branch_name || 'N/A',
            status: apiData.status,
            email: apiData.email,
            phoneNumber: apiData.phone_number,
            joinDate: apiData.join_date,
            grossSalary: parseFloat(apiData.gross_salary) || 0,
            netSalary: parseFloat(apiData.net_salary) || 0,
            aadhaarNumber: apiData.aadhaar_number,
            panNumber: apiData.pan_number,
            bankName: apiData.bank_name,
            accountNumber: apiData.account_number,
            ifscCode: apiData.ifsc_code,
            personalEmail: apiData.personal_email,
            relievingDate: apiData.relieving_date
        };
    }
}
