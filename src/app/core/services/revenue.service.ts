import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment.dev';
import { RABill, RevenueMetric } from '../models/revenue.model';

@Injectable({
    providedIn: 'root'
})
export class RevenueService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/revenue`;
    
    private billsSignal = signal<RABill[]>([]);
    private metricsSignal = signal<RevenueMetric[]>([]);

    constructor() {
        this.fetchBills().subscribe();
        this.fetchSummary().subscribe();
    }

    getBills() {
        return computed(() => this.billsSignal());
    }

    getMetrics() {
        return computed(() => this.metricsSignal());
    }

    fetchBills(params: any = {}): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/ra-bills`, { params }).pipe(
            tap(res => {
                if (res.success) {
                    const mapped = res.data.map((b: any) => this.mapBill(b));
                    this.billsSignal.set(mapped);
                }
            })
        );
    }

    fetchSummary(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/summary`).pipe(
            tap(res => {
                if (res.success) {
                    const mapped = this.mapMetrics(res.data);
                    this.metricsSignal.set(mapped);
                }
            })
        );
    }

    getBillById(id: string): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/ra-bills/${id}`);
    }

    addBill(bill: any): Observable<any> {
        const payload = this.mapToBackend(bill);
        return this.http.post<any>(`${this.apiUrl}/ra-bills`, payload).pipe(
            tap(() => this.fetchBills().subscribe())
        );
    }

    updateBill(id: string, updates: any): Observable<any> {
        const payload = this.mapToBackend(updates);
        return this.http.patch<any>(`${this.apiUrl}/ra-bills/${id}`, payload).pipe(
            tap(() => this.fetchBills().subscribe())
        );
    }

    authorizeBill(id: string): Observable<any> {
        return this.http.patch<any>(`${this.apiUrl}/ra-bills/${id}/authorize`, {}).pipe(
            tap(() => {
                this.fetchBills().subscribe();
                this.fetchSummary().subscribe();
            })
        );
    }

    private mapBill(data: any): RABill {
        return {
            id: data.id,
            billNumber: data.bill_number,
            contractId: data.contract_id,
            contractName: data.contract_name || 'N/A',
            billPeriod: data.bill_period,
            billDate: data.bill_date,
            workCompletionPercentage: Number(data.work_completion_percentage),
            grossAmount: Number(data.gross_amount),
            previousBillsAmount: Number(data.previous_bills_amount),
            advanceDeduction: Number(data.advance_deduction),
            retentionAmount: Number(data.retention_amount),
            netBillAmount: Number(data.net_bill_amount),
            gstPercentage: Number(data.gst_percentage),
            cgstAmount: Number(data.cgst_amount),
            sgstAmount: Number(data.sgst_amount),
            tdsPercentage: Number(data.tds_percentage),
            tdsAmount: Number(data.tds_amount),
            totalInvoiceValue: Number(data.total_invoice_value),
            status: data.status
        };
    }

    private mapToBackend(bill: any) {
        const mapped: any = {};
        if (bill.billNumber) mapped.bill_number = bill.billNumber;
        if (bill.contractId) mapped.contract_id = bill.contractId;
        if (bill.billPeriod) mapped.bill_period = bill.billPeriod;
        if (bill.billDate) mapped.bill_date = bill.billDate;
        if (bill.workCompletionPercentage !== undefined) mapped.work_completion_percentage = bill.workCompletionPercentage;
        if (bill.grossAmount !== undefined) mapped.gross_amount = bill.grossAmount;
        if (bill.previousBillsAmount !== undefined) mapped.previous_bills_amount = bill.previousBillsAmount;
        if (bill.advanceDeduction !== undefined) mapped.advance_deduction = bill.advanceDeduction;
        if (bill.retentionAmount !== undefined) mapped.retention_amount = bill.retentionAmount;
        if (bill.netBillAmount !== undefined) mapped.net_bill_amount = bill.netBillAmount;
        if (bill.gstPercentage !== undefined) mapped.gst_percentage = bill.gstPercentage;
        if (bill.cgstAmount !== undefined) mapped.cgst_amount = bill.cgstAmount;
        if (bill.sgstAmount !== undefined) mapped.sgst_amount = bill.sgstAmount;
        if (bill.tdsPercentage !== undefined) mapped.tds_percentage = bill.tdsPercentage;
        if (bill.tdsAmount !== undefined) mapped.tds_amount = bill.tdsAmount;
        if (bill.totalInvoiceValue !== undefined) mapped.total_invoice_value = bill.totalInvoiceValue;
        if (bill.status) mapped.status = bill.status;
        return mapped;
    }

    private mapMetrics(data: any): RevenueMetric[] {
        return [
            { title: 'Total Revenue recognized', value: Number(data.total_revenue || 0), change: 0, trend: 'up', type: 'currency' },
            { title: 'Work in Progress (WIP)', value: Number(data.wip || 0), change: 0, trend: 'up', type: 'currency' },
            { title: 'Avg. POC Completion', value: Number(data.avg_poc || 0), change: 0, trend: 'up', type: 'percentage' },
            { title: 'Retention Receivable', value: Number(data.retention_receivable || 0), change: 0, trend: 'up', type: 'currency' }
        ];
    }
}
