import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { InvoiceService } from '../../../core/services/invoice.service';
import {
  Invoice,
  InvoiceStatus,
  PaymentMode,
} from '../../../core/models/invoice.model';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-invoice-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ModalComponent,
    InputComponent,
    FormsModule,
    ButtonComponent,
  ],
  template: `
    <div
      class="space-y-5 p-6 lg:p-8"
      *ngIf="invoice()"
    >
      <!-- Header -->
      <div
        class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-1"
      >
        <div class="flex items-center gap-4">
          <button
            (click)="goBack()"
            class="size-9 rounded-xl bg-surface-50 border border-surface-200 flex items-center justify-center hover:bg-surface-100 transition-colors text-surface-500 active:scale-95"
          >
            <svg
              class="size-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <div>
            <div class="flex items-center gap-3 mb-1">
              <h1
                class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight"
              >
                {{ invoice()?.invoiceNumber }}
              </h1>

              <span
                class="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide border"
                [ngClass]="getStatusClass(invoice()?.status!)"
              >
                {{ invoice()?.status }}
              </span>
            </div>

            <p
              class="text-[0.9em] text-surface-500 font-medium tracking-tight"
            >
              <span
                >Issued: {{ invoice()?.invoiceDate | date: 'mediumDate' }}</span
              >
              <span> &middot; {{ invoice()?.customerName }}</span>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            (click)="editInvoice()"
            class="px-4 py-2 bg-surface-50 text-surface-600 rounded-xl border border-surface-200 hover:bg-white hover:border-primary-500 hover:text-primary-600 transition-all text-[11px] font-medium  tracking-tight shadow-sm flex items-center gap-2"
          >
            <svg
              class="size-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              />
            </svg>
            <span>Edit</span>
          </button>

          <button
            (click)="deleteInvoice()"
            class="px-4 py-2 bg-surface-50 text-surface-600 rounded-xl border border-surface-200 hover:bg-white hover:border-rose-400 hover:text-rose-600 transition-all text-[11px] font-medium  tracking-tight shadow-sm flex items-center gap-2"
          >
            <svg
              class="size-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            <span>Delete</span>
          </button>

          <button
            (click)="downloadPDF()"
            class="px-4 py-2 bg-surface-50 text-surface-600 rounded-xl border border-surface-200 hover:bg-white hover:border-primary-500 hover:text-primary-600 transition-all text-[11px] font-medium  tracking-tight shadow-sm flex items-center gap-2"
          >
            <svg
              class="size-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            <span>Download</span>
          </button>

          <button
            *ngIf="invoice()?.balanceDue! > 0"
            (click)="openPaymentModal()"
            class="px-4 py-2 rounded-xl text-[11px] font-medium  transition-all duration-200 shadow-sm bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-md hover:brightness-105 active:scale-[0.98] flex items-center gap-2"
          >
            <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            Record Payment
          </button>
        </div>
      </div>

      <!-- Invoice Paper -->
      <div
        id="invoice-content"
        class="bg-white border border-surface-200 rounded-xl shadow-sm overflow-hidden relative"
      >
        <!-- Bill Sections -->
        <div class="p-6 md:p-8 border-b border-surface-100 bg-slate-50/50">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div>
              <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-2">
                Issued By
              </p>
              <h4 class="text-lg font-medium text-surface-900">
                {{ invoice()?.sellerName }}
              </h4>
              <p class="text-sm text-surface-500 font-medium leading-relaxed">
                {{ invoice()?.sellerAddress }}
              </p>
              <p class="text-xs font-mono text-indigo-600 mt-2">
                GST ID: {{ invoice()?.sellerTaxId }}
              </p>
            </div>

            <div class="md:text-right">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-2">
                Billed To
              </p>
              <h4 class="text-lg font-medium text-surface-900">
                {{ invoice()?.customerName }}
              </h4>
              <p class="text-sm text-surface-500 font-medium leading-relaxed">
                {{ invoice()?.customerAddress || 'N/A' }}
              </p>
              <p class="text-sm font-medium text-surface-900">
                {{ invoice()?.customerEmail }}
              </p>
            </div>
          </div>
        </div>

        <!-- Items -->
        <div class="p-6 md:p-8">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-surface-200">
                <th class="py-3 text-label font-medium text-surface-400 pl-2  tracking-wide ">
                  Description
                </th>
                <th
                  class="py-3 text-label font-medium text-surface-400 text-center w-24  tracking-wide"
                >
                  Qty
                </th>
                <th
                  class="py-3 text-label font-medium text-surface-400 text-right w-32  tracking-wide"
                >
                  Unit Price
                </th>
                <th
                  class="py-3 text-label font-medium text-surface-400 text-right w-24  tracking-wide"
                >
                  Tax%
                </th>
                <th
                  class="py-3 text-label font-medium text-surface-400 text-right pr-2 w-32  tracking-wide"
                >
                  Amount
                </th>
              </tr>
            </thead>

            <tbody class="divide-y divide-surface-100">
              <tr
                *ngFor="let item of invoice()?.items"
                class="hover:bg-surface-50/50 transition-colors"
              >
                <td class="py-3.5 pl-2 font-medium text-surface-900 text-sm">
                  {{ item.productName }}
                </td>
                <td class="py-3.5 text-center text-sm font-medium text-surface-500">
                  {{ item.quantity }}
                </td>
                <td class="py-3.5 text-right text-sm font-mono text-surface-900">
                  {{ item.unitPrice | currency }}
                </td>
                <td class="py-3.5 text-right text-sm font-medium text-surface-500">
                  {{ item.taxPercent }}%
                </td>
                <td
                  class="py-3.5 text-right pr-2 text-sm font-mono text-indigo-600"
                >
                  {{ item.lineTotal | currency }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Summary -->      <!-- Summary -->
      <div class="p-6 md:p-8 border-t border-surface-100">
        <div class="flex justify-between items-end">
            <div>
              <p class="text-[10px] font-medium text-surface-400  tracking-wide">
                Amount Due
              </p>
              <h2 class="text-3xl font-medium text-surface-900 font-mono tracking-tight mt-1">
                {{ invoice()?.balanceDue | currency }}
              </h2>
            </div>

            <div class="text-right">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide">
                Grand Total
              </p>
              <p class="text-2xl font-medium text-surface-900 mt-1">
                {{ invoice()?.totalAmount | currency }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Notes & Terms -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 px-4 pt-4">
        <div>
          <h5 class="text-[10px] font-medium text-surface-400  tracking-wide">
            Notes
          </h5>
          <p class="text-xs font-medium text-surface-600 leading-relaxed">
            {{ invoice()?.notes || 'No notes provided for this invoice.' }}
          </p>
        </div>

        <div class="md:text-right">
          <h5 class="text-[10px] font-medium text-surface-400  tracking-wide">
            Terms & Conditions
          </h5>
          <p
            class="text-xs font-medium text-surface-600 leading-relaxed whitespace-pre-wrap"
          >
            {{
              invoice()?.termsConditions ||
                'Standard terms apply. Payment is due within the specified period.'
            }}
          </p>
        </div>
      </div>
    </div>

    <!-- Modern Payment Modal -->
    <app-modal
      [isOpen]="isPaymentModalOpen"
      [title]="paymentSuccess || isProcessing ? '' : 'Record New Payment'"
      (closeEvent)="closePaymentModal()"
    >
      <!-- Success View -->
      <div
        *ngIf="paymentSuccess"
        class="py-12 flex flex-col items-center text-center space-y-6 animate-in fade-in zoom-in duration-300"
      >
        <div
          class="size-20 rounded-full bg-white flex items-center justify-center border-4 border-surface-200 shadow-sm"
        >
          <svg
            class="size-10 text-emerald-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="3"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <div class="space-y-2">
          <h2 class="text-2xl font-medium text-surface-900 tracking-tight">
            Payment Recorded
          </h2>

          <p
            class="text-surface-500 font-medium max-w-xs mx-auto text-sm leading-relaxed"
          >
            The transaction for
            <span class="text-surface-900 font-medium">
              {{ lastPaymentAmount | currency }}
            </span>
            has been successfully logged.
          </p>
        </div>

        <div class="flex flex-col w-full gap-3 pt-4">
          <app-button (onClick)="downloadReceipt()"
            >Download Receipt</app-button
          >
          <app-button variant="secondary" (onClick)="closePaymentModal()"
            >Close</app-button
          >
        </div>
      </div>

      <!-- Processing View -->
      <div
        *ngIf="isProcessing"
        class="py-20 flex flex-col items-center text-center space-y-6 animate-in fade-in duration-300"
      >
        <div
          class="size-16 border-4 border-surface-200 border-t-indigo-600 rounded-full animate-spin"
        ></div>

        <div class="space-y-2">
          <h3 class="text-xl font-medium text-surface-900 tracking-tight">
            Authorizingâ€¦
          </h3>
          <p class="text-surface-400 text-xs font-medium tracking-wide">
            Validating with {{ paymentForm.paymentMode }} network
          </p>
        </div>
      </div>

      <!-- Form View -->
      <div
        *ngIf="!paymentSuccess && !isProcessing"
        class="p-2 space-y-6 h-full flex flex-col"
      >
        <!-- Balance Box -->
        <div
          class="relative overflow-hidden bg-surface-50 p-6 rounded-lg text-surface-900 shadow-2xl flex justify-between items-end"
        >
          <div class="space-y-1">
            <p class="text-xs font-medium text-surface-400 tracking-wide">
              Outstanding
            </p>
            <h2
              class="text-3xl text-indigo-500 font-medium tracking-tight font-mono"
            >
              {{ invoice()?.balanceDue | currency }}
            </h2>
          </div>

          <div class="text-right flex flex-col items-end">
            <span
              class="px-2 py-0.5 bg-white/10 rounded-md border border-white/10 text-xs font-medium tracking-wide"
            >
              {{ invoice()?.invoiceNumber }}
            </span>
          </div>
        </div>

        <!-- Amount & Date -->
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-2">
            <app-input
              label="Pay Amount"
              type="number"
              [(ngModel)]="paymentForm.amount"
              [noMargin]="true"
              size="sm"
            >
            </app-input>

            <div class="flex gap-2">
              <button
                (click)="paymentForm.amount = invoice()?.balanceDue! / 2"
                class="text-xs font-medium text-surface-500 border border-surface-200 px-2 py-1 rounded hover:bg-surface-50 transition-all"
              >
                Part
              </button>

              <button
                (click)="paymentForm.amount = invoice()?.balanceDue!"
                class="text-xs font-medium text-indigo-600 border border-surface-200 px-2 py-1 rounded hover:bg-white transition-all"
              >
                Full Pay
              </button>
            </div>
          </div>

          <app-input
            label="Value Date"
            type="date"
            [(ngModel)]="paymentForm.paymentDate"
            [noMargin]="true"
            size="sm"
          >
          </app-input>
        </div>

        <!-- Channel Grid -->
        <div class="space-y-2">
          <label class="text-xs font-medium text-surface-400 tracking-wide pl-1">
            Channel
          </label>

          <div class="grid grid-cols-5 gap-2">
            <button
              *ngFor="let mode of paymentModes"
              (click)="paymentForm.paymentMode = mode.value"
              class="flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center h-16"
              [ngClass]="
                paymentForm.paymentMode === mode.value
                  ? 'bg-white border-surface-200 text-indigo-600 shadow-sm'
                  : 'bg-surface-50 border-surface-200 text-surface-400 hover:border-surface-200'
              "
            >
              <span class="text-lg mb-1">{{ mode.icon }}</span>
              <span class="text-xs font-medium tracking-wide">
                {{ mode.label }}
              </span>
            </button>
          </div>
        </div>

        <!-- Channel Specific -->
        <div
          class="bg-slate-50/50 p-4 rounded-xl border border-surface-100 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <!-- Card -->
          <div
            *ngIf="paymentForm.paymentMode === 'Card'"
            class="grid grid-cols-2 gap-4"
          >
            <app-input
              label="Card Type"
              [(ngModel)]="paymentForm.cardType"
              size="sm"
              [noMargin]="true"
              placeholder="Visa / Master"
            ></app-input>
            <app-input
              label="Last 4 Digits"
              [(ngModel)]="paymentForm.cardLast4"
              size="sm"
              [noMargin]="true"
              placeholder="0000"
            ></app-input>
            <div class="col-span-2">
              <app-input
                label="Auth Code"
                [(ngModel)]="paymentForm.referenceNo"
                size="sm"
                [noMargin]="true"
                placeholder="Verification Code"
              ></app-input>
            </div>
          </div>

          <!-- UPI -->
          <div *ngIf="paymentForm.paymentMode === 'UPI'" class="space-y-4">
            <app-input
              label="UPI VPA ID"
              [(ngModel)]="paymentForm.upiId"
              size="sm"
              [noMargin]="true"
              placeholder="username@bank"
            ></app-input>
            <app-input
              label="Transaction ID"
              [(ngModel)]="paymentForm.referenceNo"
              size="sm"
              [noMargin]="true"
              placeholder="UPI-XXXX-XXXX"
            ></app-input>
          </div>

          <!-- Bank -->
          <div
            *ngIf="paymentForm.paymentMode === 'Bank Transfer'"
            class="grid grid-cols-2 gap-4"
          >
            <app-input
              label="Bank Name"
              [(ngModel)]="paymentForm.bankName"
              size="sm"
              [noMargin]="true"
            ></app-input>
            <app-input
              label="Transfer Ref #"
              [(ngModel)]="paymentForm.referenceNo"
              size="sm"
              [noMargin]="true"
            ></app-input>
          </div>

          <!-- Cash / Gateway -->
          <div
            *ngIf="
              paymentForm.paymentMode === 'Cash' ||
              paymentForm.paymentMode === 'Online Gateway'
            "
          >
            <app-input
              label="Reference / ID"
              [(ngModel)]="paymentForm.referenceNo"
              size="sm"
              [noMargin]="true"
              [placeholder]="
                paymentForm.paymentMode === 'Cash'
                  ? 'Any reference (optional)'
                  : 'Transaction Token'
              "
            >
            </app-input>
          </div>

          <!-- Footer Summary -->
          <div
            class="flex justify-between items-center pt-2 border-t border-surface-200"
          >
            <div class="flex flex-col">
              <span class="text-xs font-medium text-surface-400 tracking-wide">
                Post Balance
              </span>
              <span class="text-sm font-medium text-surface-900 font-mono">
                {{ invoice()?.balanceDue! - paymentForm.amount | currency }}
              </span>
            </div>

            <app-button
              size="sm"
              [disabled]="!isFormValid()"
              (onClick)="submitPayment()"
            >
              Authorize Payment
            </app-button>
          </div>
        </div>
      </div>
    </app-modal>
  `,
})
export class InvoiceDetailsComponent implements OnInit {
  private invoiceService = inject(InvoiceService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  invoice = signal<Invoice | null>(null);
  isPaymentModalOpen = false;
  paymentSuccess = false;
  isProcessing = false;
  lastPaymentAmount = 0;

  paymentModes = [
    { label: 'Card', value: 'Card' as PaymentMode, icon: 'ðŸ’³' },
    { label: 'Cash', value: 'Cash' as PaymentMode, icon: 'ðŸ’µ' },
    { label: 'UPI', value: 'UPI' as PaymentMode, icon: 'ðŸ“±' },
    { label: 'Bank', value: 'Bank Transfer' as PaymentMode, icon: 'ðŸ¦' },
    { label: 'Online', value: 'Online Gateway' as PaymentMode, icon: 'ðŸŒ' },
  ];

  paymentForm = {
    amount: 0,
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMode: 'Card' as PaymentMode,
    referenceNo: '',
    cardType: '',
    cardLast4: '',
    upiId: '',
    bankName: '',
  };

  ngOnInit() {
    this.loadInvoice();
  }

  loadInvoice() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.invoiceService.getInvoiceById(id).subscribe({
        next: (data) => {
          if (data) {
            this.invoice.set(data);
            this.paymentForm.amount = data.balanceDue;
          }
        },
        error: (err) => {
          this.toast.show('Invoice not found', 'error');
          this.router.navigate(['/invoices']);
        }
      });
    }
  }

  getStatusClass(status: InvoiceStatus) {
    switch (status) {
      case 'Paid':
        return 'bg-white text-emerald-600 border-surface-200';
      case 'Draft':
        return 'bg-surface-50 text-surface-600 border-surface-100';
      case 'Sent':
        return 'bg-white text-blue-600 border-surface-200';
      case 'Overdue':
        return 'bg-white text-rose-600 border-surface-200';
      case 'Partially Paid':
        return 'bg-white text-amber-600 border-surface-200';
      default:
        return 'bg-yellow-50 text-yellow-600 border-yellow-100';
    }
  }

  goBack() {
    this.router.navigate(['/invoices']);
  }

  openPaymentModal() {
    this.paymentSuccess = false;
    this.isProcessing = false;
    this.isPaymentModalOpen = true;
    this.paymentForm.amount = this.invoice()?.balanceDue || 0;
  }

  closePaymentModal() {
    this.isPaymentModalOpen = false;
    this.paymentSuccess = false;
    this.isProcessing = false;
  }

  isFormValid(): boolean {
    if (
      this.paymentForm.amount <= 0 ||
      this.paymentForm.amount > this.invoice()?.balanceDue!
    )
      return false;

    switch (this.paymentForm.paymentMode) {
      case 'Card':
        return !!(this.paymentForm.cardLast4 && this.paymentForm.referenceNo);
      case 'UPI':
        return !!(this.paymentForm.upiId && this.paymentForm.referenceNo);
      case 'Bank Transfer':
        return !!(this.paymentForm.bankName && this.paymentForm.referenceNo);
      case 'Cash':
        return true; // Reference optional for cash
      default:
        return !!this.paymentForm.referenceNo;
    }
  }

  submitPayment() {
    if (!this.isFormValid()) {
      this.toast.show('Please fill all required fields correctly', 'error');
      return;
    }

    this.isProcessing = true;

    this.invoiceService.addPayment(this.invoice()!.id.toString(), this.paymentForm).subscribe({
      next: (result) => {
        this.lastPaymentAmount = this.paymentForm.amount;
        this.isProcessing = false;
        this.paymentSuccess = true;
        this.toast.show('Payment authorized successfully', 'success');
        this.loadInvoice();
      },
      error: (err) => {
        this.isProcessing = false;
        this.toast.show('Authorization failed. Please try again.', 'error');
      }
    });
  }

  editInvoice() {
    const id = this.invoice()?.id;
    if (id) {
      this.router.navigate(['/invoices/edit', id]);
    }
  }

  deleteInvoice() {
    const id = this.invoice()?.id;
    if (id && confirm('Are you sure you want to delete this invoice?')) {
      this.invoiceService.deleteInvoice(id.toString()).subscribe(() => {
        this.toast.show('Invoice deleted', 'success');
        this.router.navigate(['/invoices']);
      });
    }
  }

  downloadReceipt() {
    const doc = new jsPDF() as any;
    const inv = this.invoice()!;

    doc.setFontSize(22);
    doc.setTextColor(34, 197, 94); // success color
    doc.text('PAYMENT RECEIPT', 105, 20, { align: 'center' });

    doc.setDrawColor(229, 231, 235);
    doc.line(20, 25, 190, 25);

    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    doc.text(
      `Receipt ID: ${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      20,
      35,
    );
    doc.text(`Transaction Date: ${this.paymentForm.paymentDate}`, 20, 42);
    doc.text(`Invoice Ref: ${inv.invoiceNumber}`, 20, 49);

    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Payment Summary', 20, 65);

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Customer: ${inv.customerName}`, 20, 75);
    doc.text(`Payment Mode: ${this.paymentForm.paymentMode}`, 20, 82);
    doc.text(`Reference No: ${this.paymentForm.referenceNo}`, 20, 89);

    doc.setDrawColor(243, 244, 246);
    doc.setFillColor(249, 250, 251);
    doc.rect(20, 100, 170, 30, 'FD');

    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Amount Paid:', 30, 118);
    doc.setFontSize(18);
    doc.text(`$${this.lastPaymentAmount.toLocaleString()}`, 110, 118);

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(
      `New Remaining Balance: $${inv.balanceDue.toLocaleString()}`,
      20,
      140,
    );

    doc.setFontSize(8);
    doc.setTextColor(156, 163, 175);
    doc.text(
      'This is a computer generated receipt. No signature required.',
      105,
      180,
      { align: 'center' },
    );

    doc.save(`Receipt_${inv.invoiceNumber}.pdf`);
    this.toast.show('Receipt downloaded', 'success');
  }

  downloadPDF() {
    const doc = new jsPDF() as any;
    const inv = this.invoice()!;

    // Header
    doc.setFontSize(22);
    doc.setTextColor(79, 70, 229); // primary-600
    doc.text('INVOICE', 105, 20, { align: 'center' });

    doc.setDrawColor(229, 231, 235);
    doc.line(20, 25, 190, 25);

    // Metadata
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    doc.text(`Invoice #: ${inv.invoiceNumber}`, 20, 35);
    doc.text(`Date: ${inv.invoiceDate}`, 20, 40);
    doc.text(`Due Date: ${inv.dueDate}`, 20, 45);

    // Business Details
    doc.text('FROM:', 20, 60);
    doc.setFont(undefined, 'bold');
    doc.text(inv.sellerName, 20, 65);
    doc.setFont(undefined, 'normal');
    doc.text(inv.sellerAddress, 20, 70, { maxWidth: 80 });

    doc.text('TO:', 120, 60);
    doc.setFont(undefined, 'bold');
    doc.text(inv.customerName, 120, 65);
    doc.setFont(undefined, 'normal');
    if (inv.customerAddress)
      doc.text(inv.customerAddress, 120, 70, { maxWidth: 80 });

    // Table
    autoTable(doc, {
      startY: 90,
      head: [['Description', 'Qty', 'Unit Price', 'Tax%', 'Total']],
      body: inv.items.map((item) => [
        item.productName,
        item.quantity,
        `$${item.unitPrice.toFixed(2)}`,
        `${item.taxPercent}%`,
        `$${item.lineTotal.toFixed(2)}`,
      ]),
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] },
      margin: { top: 90 },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;

    // Totals
    doc.text(`Subtotal: $${inv.subtotal.toFixed(2)}`, 140, finalY);
    doc.text(`Tax: $${inv.taxAmount.toFixed(2)}`, 140, finalY + 5);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text(`Grand Total: $${inv.totalAmount.toFixed(2)}`, 140, finalY + 12);

    doc.save(`${inv.invoiceNumber}.pdf`);
    this.toast.show('PDF downloaded successfully', 'success');
  }
}



