import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment.dev';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ReportService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/reports`;
    
    private columnConfigs: Record<string, any[]> = {
        Company: [
            { key: 'name', label: 'Company Name', type: 'text' },
            { key: 'code', label: 'Code', type: 'text' },
            { key: 'head', label: 'Contact Person', type: 'text' },
            { key: 'email', label: 'Email', type: 'text' },
            { key: 'status', label: 'Status', type: 'badge' }
        ],
        Salary: [
            { key: 'name', label: 'Employee Name', type: 'text' },
            { key: 'emp_code', label: 'Employee Code', type: 'text' },
            { key: 'month', label: 'Month', type: 'text' },
            { key: 'year', label: 'Year', type: 'text' },
            { key: 'gross_salary', label: 'Gross Salary', type: 'currency' },
            { key: 'total_deductions', label: 'Total Deductions', type: 'currency' },
            { key: 'net_salary', label: 'Net Salary', type: 'currency' },
            { key: 'status', label: 'Status', type: 'badge' }
        ],
        Attendance: [
            { key: 'name', label: 'Employee Name', type: 'text' },
            { key: 'emp_code', label: 'Employee Code', type: 'text' },
            { key: 'date', label: 'Date', type: 'date' },
            { key: 'check_in', label: 'Check In', type: 'text' },
            { key: 'check_out', label: 'Check Out', type: 'text' },
            { key: 'status', label: 'Status', type: 'badge' }
        ],
        Employee: [
            { key: 'employee_id', label: 'Employee Code', type: 'text' },
            { key: 'name', label: 'Employee Name', type: 'text' },
            { key: 'role', label: 'Role', type: 'text' },
            { key: 'department', label: 'Department', type: 'text' },
            { key: 'status', label: 'Status', type: 'badge' }
        ],
        EmployeeAssets: [
            { key: 'tag', label: 'Asset Tag', type: 'text' },
            { key: 'name', label: 'Asset Name', type: 'text' },
            { key: 'category', label: 'Category', type: 'text' },
            { key: 'employee_name', label: 'Employee', type: 'text' },
            { key: 'emp_code', label: 'Employee Code', type: 'text' },
            { key: 'distributed_on', label: 'Distributed On', type: 'date' },
            { key: 'status', label: 'Status', type: 'badge' }
        ],
        CompanyAssets: [
            { key: 'name', label: 'Asset Name', type: 'text' },
            { key: 'category', label: 'Category', type: 'text' },
            { key: 'quantity', label: 'Quantity', type: 'text' },
            { key: 'purchase_date', label: 'Purchase Date', type: 'date' },
            { key: 'warranty_expiry', label: 'Warranty Expiry', type: 'date' },
            { key: 'monthly_cost', label: 'Monthly Cost', type: 'currency' },
            { key: 'status', label: 'Status', type: 'badge' }
        ],
        Subscription: [
            { key: 'name', label: 'Service Name', type: 'text' },
            { key: 'provider', label: 'Provider', type: 'text' },
            { key: 'plan', label: 'Plan', type: 'text' },
            { key: 'customer_name', label: 'Customer', type: 'text' },
            { key: 'start_date', label: 'Start Date', type: 'date' },
            { key: 'end_date', label: 'End Date', type: 'date' },
            { key: 'monthly_cost', label: 'Monthly Cost', type: 'currency' },
            { key: 'status', label: 'Status', type: 'badge' }
        ],
        'Contract Master': [
            { key: 'contract_number', label: 'Contract No', type: 'text' },
            { key: 'contract_name', label: 'Contract Name', type: 'text' },
            { key: 'client', label: 'Client', type: 'text' },
            { key: 'contract_value', label: 'Value', type: 'currency' },
            { key: 'status', label: 'Status', type: 'badge' }
        ],
        'RA Billing': [
            { key: 'bill_number', label: 'Bill No', type: 'text' },
            { key: 'bill_period', label: 'Period', type: 'text' },
            { key: 'bill_date', label: 'Date', type: 'date' },
            { key: 'gross_amount', label: 'Gross Amount', type: 'currency' },
            { key: 'net_bill_amount', label: 'Net Amount', type: 'currency' },
            { key: 'total_invoice_value', label: 'Invoice Value', type: 'currency' },
            { key: 'status', label: 'Status', type: 'badge' }
        ],
        'AMC Contract': [
            { key: 'amc_number', label: 'AMC No', type: 'text' },
            { key: 'customer', label: 'Client', type: 'text' },
            { key: 'amc_name', label: 'Service', type: 'text' },
            { key: 'total_amc_value', label: 'Cost', type: 'currency' },
            { key: 'status', label: 'Status', type: 'badge' }
        ],
        'Revenue': [
            { key: 'period', label: 'Period', type: 'date' },
            { key: 'bill_count', label: 'Total Bills', type: 'text' },
            { key: 'total_gross', label: 'Gross Amount', type: 'currency' },
            { key: 'total_retention', label: 'Retention', type: 'currency' },
            { key: 'total_revenue', label: 'Total Revenue', type: 'currency' }
        ]
    };

    getColumnConfig(type: string): any[] {
        return this.columnConfigs[type] || [];
    }

    getReportTypes(): Observable<any> {
        return this.http.get(`${this.apiUrl}`);
    }

    getReportConfigs(): Observable<any> {
        return this.http.get(`${this.apiUrl}/configs`);
    }

    getReportData(type: string, fromDate?: string, toDate?: string): Observable<any> {
        let params = new HttpParams().set('type', type.toLowerCase());
        if (fromDate) params = params.set('startDate', fromDate);
        if (toDate) params = params.set('endDate', toDate);

        return this.http.get(`${this.apiUrl}/data`, { params });
    }

    /**
     * Export report data as CSV file download.
     * Triggers a browser download with the CSV content.
     */
    exportReportAsCSV(type: string, fromDate?: string, toDate?: string): void {
        let params = new HttpParams().set('type', type.toLowerCase());
        if (fromDate) params = params.set('startDate', fromDate);
        if (toDate) params = params.set('endDate', toDate);

        this.http.get(`${this.apiUrl}/export`, {
            params,
            responseType: 'blob',
            headers: { 'Accept': 'text/csv' }
        }).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${type.toLowerCase()}_report_${new Date().toISOString().slice(0, 10)}.csv`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            },
            error: (err) => {
                console.error('Export failed:', err);
            }
        });
    }
}
