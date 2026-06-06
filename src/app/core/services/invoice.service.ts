import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment.dev';
import { Invoice, InvoiceItem, InvoiceStatus, InvoicePayment } from '../models/invoice.model';

@Injectable({
    providedIn: 'root'
})
export class InvoiceService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/invoices`;

    private _invoices = signal<Invoice[]>([]);
    invoices = computed(() => this._invoices());
    public isLoading = signal<boolean>(false);

    constructor() {
        this.fetchInvoices().subscribe();
    }

    fetchInvoices(filters?: any): Observable<Invoice[]> {
        this.isLoading.set(true);
        let params = new HttpParams();
        if (filters?.status) params = params.set('status', filters.status);
        if (filters?.customerId) params = params.set('customerId', filters.customerId);

        return this.http.get<{ success: boolean, data: any[] }>(this.apiUrl, { params }).pipe(
            map(res => res.data.map(i => this.mapToInvoice(i))),
            tap(invoices => {
                this._invoices.set(invoices);
                this.isLoading.set(false);
            }),
            catchError(err => {
                console.error('Error fetching invoices:', err);
                this.isLoading.set(false);
                return of([]);
            })
        );
    }

    getInvoiceById(id: string): Observable<Invoice> {
        return this.http.get<{ success: boolean, data: any }>(`${this.apiUrl}/${id}`).pipe(
            map(res => this.mapToInvoice(res.data))
        );
    }

    saveInvoice(invoice: Partial<Invoice>): Observable<any> {
        return this.http.post(this.apiUrl, this.mapToApiInvoice(invoice)).pipe(
            tap(() => this.fetchInvoices().subscribe())
        );
    }

    addPayment(invoiceId: string, payment: Partial<InvoicePayment>): Observable<any> {
        return this.http.post(`${this.apiUrl}/${invoiceId}/payments`, this.mapToApiPayment(payment)).pipe(
            tap(() => this.fetchInvoices().subscribe())
        );
    }

    updateStatus(invoiceId: string, status: InvoiceStatus): Observable<any> {
        return this.http.patch(`${this.apiUrl}/${invoiceId}/status`, { status }).pipe(
            tap(() => this.fetchInvoices().subscribe())
        );
    }

    deleteInvoice(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`).pipe(
            tap(() => this.fetchInvoices().subscribe())
        );
    }

    private mapToInvoice(api: any): Invoice {
        return {
            id: api.id,
            invoiceNumber: api.invoice_number,
            invoiceDate: api.invoice_date,
            dueDate: api.due_date,
            customerId: api.customer_id,
            customerName: api.customer_name,
            items: (api.items || []).map((item: any) => ({
                id: item.id,
                productName: item.product_name,
                description: item.description,
                quantity: Number(item.quantity),
                unitPrice: Number(item.unit_price),
                discount: Number(item.discount || 0),
                taxPercent: Number(item.tax_percent || 0),
                lineTotal: Number(item.line_total)
            })),
            subtotal: Number(api.subtotal),
            taxAmount: Number(api.tax_amount),
            discount: Number(api.discount || 0),
            totalAmount: Number(api.total_amount),
            amountPaid: Number(api.amount_paid || 0),
            balanceDue: Number(api.balance_due || 0),
            status: api.status,
            sellerName: api.seller_name,
            sellerAddress: api.seller_address,
            sellerTaxId: api.seller_tax_id,
            payments: (api.payments || []).map((p: any) => ({
                paymentId: p.id,
                paymentDate: p.payment_date,
                amount: Number(p.amount),
                paymentMode: p.payment_mode,
                referenceNo: p.reference_no,
                bankName: p.bank_name,
                transactionId: p.transaction_id
            }))
        };
    }

    private mapToApiInvoice(inv: any): any {
        return {
            invoice_number: inv.invoiceNumber,
            invoice_date: inv.invoiceDate,
            due_date: inv.dueDate,
            customer: {
                id: inv.customerId,
                name: inv.customerName,
                address: inv.customerAddress,
                email: inv.customerEmail,
                phone: inv.customerPhone,
                tax_id: inv.customerTaxId
            },
            seller: {
                name: inv.sellerName,
                address: inv.sellerAddress,
                phone: inv.sellerPhone,
                email: inv.sellerEmail,
                tax_id: inv.sellerTaxId
            },
            subtotal: inv.subtotal,
            tax_amount: inv.taxAmount,
            discount: inv.discount,
            total_amount: inv.totalAmount,
            payment_terms: inv.paymentTerms,
            notes: inv.notes,
            terms_conditions: inv.termsConditions,
            items: (inv.items || []).map((item: any) => ({
                product_name: item.productName,
                description: item.description,
                quantity: item.quantity,
                unit_price: item.unitPrice,
                discount: item.discount,
                tax_percent: item.taxPercent,
                line_total: item.lineTotal,
                sort_order: item.sortOrder
            }))
        };
    }

    private mapToApiPayment(p: any): any {
        return {
            payment_date: p.paymentDate,
            amount: p.amount,
            payment_mode: p.paymentMode,
            reference_no: p.referenceNo,
            bank_name: p.bankName,
            transaction_id: p.transactionId
        };
    }

    calculateTotals(items: InvoiceItem[], globalDiscount: number = 0): Partial<Invoice> {
        const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice) - item.discount, 0);
        const taxAmount = items.reduce((sum, item) => sum + ((item.quantity * item.unitPrice) - item.discount) * (item.taxPercent / 100), 0);
        const totalAmount = subtotal + taxAmount - globalDiscount;

        return { subtotal, taxAmount, totalAmount, discount: globalDiscount };
    }
}

