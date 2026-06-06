import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { InvoiceService } from '../../../core/services/invoice.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '../../../shared/ui/button/button.component';

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [CommonModule, ToastComponent, FormsModule, ButtonComponent],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-1">
        <div>
           <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">
            Invoice <span class="text-emerald-600">Management</span>
           </h1>
           <p class="text-[0.9em] text-surface-500 font-medium tracking-tight mt-1">Generate, track and manage your business invoices</p>
        </div>
        <button (click)="goToNewInvoice()" class="flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-medium  transition-all duration-200 shadow-sm bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-md hover:brightness-105 active:scale-[0.98]">
          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Create Invoice
        </button>
      </div>

      <!-- Content Area -->
      <ng-container *ngIf="invoiceService.invoices().length > 0; else noData">
        <!-- Desktop Table View -->
        <div class="hidden lg:block bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden">
          <table class="w-full text-left border-collapse" >
            <thead>
              <tr class="bg-surface-50 border-b border-surface-200">
                <th class="px-4 py-3 text-[10px] font-medium text-surface-400  tracking-wide">Invoice</th>
                <th class="px-4 py-3 text-[10px] font-medium text-surface-400  tracking-wide">Customer</th>
                <th class="px-4 py-3 text-[10px] font-medium text-surface-400  tracking-wide">Date</th>
                <th class="px-4 py-3 text-[10px] font-medium text-surface-400  tracking-wide text-right">Total</th>
                <th class="px-4 py-3 text-[10px] font-medium text-surface-400  tracking-wide text-right">Balance</th>
                <th class="px-4 py-3 text-[10px] font-medium text-surface-400  tracking-wide text-center">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-100">
              <tr *ngFor="let invoice of invoiceService.invoices()" (click)="navigateToView(invoice.id)" class="group hover:bg-surface-50/50 cursor-pointer transition-colors duration-200">
                <td class="px-4 py-3">
                  <div class="flex items-center gap-3">
                    <div class="size-9 rounded-lg bg-white text-emerald-600 flex items-center justify-center font-medium text-xs border border-surface-200">
                      <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    </div>
                    <div>
                      <span class="block text-xs font-medium text-surface-900 group-hover:text-emerald-600 transition-colors">{{ invoice.invoiceNumber }}</span>
                      <span class="block text-[10px] font-medium text-surface-400  tracking-tight">ID: {{ invoice.id }}</span>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-3">
                   <span class="text-xs font-medium text-surface-700">{{ invoice.customerName }}</span>
                </td>
                <td class="px-4 py-3">
                  <span class="text-[10px] font-medium text-surface-400  tracking-wide">{{ invoice.invoiceDate | date:'mediumDate' }}</span>
                </td>
                <td class="px-4 py-3 text-right">
                  <span class="text-xs font-medium text-surface-900 font-mono">{{ invoice.totalAmount | currency:'USD':'symbol':'1.0-0' }}</span>
                </td>
                <td class="px-4 py-3 text-right">
                  <span class="text-xs font-medium font-mono" [ngClass]="{'text-rose-600': invoice.balanceDue > 0, 'text-emerald-600': invoice.balanceDue === 0}">
                      {{ invoice.balanceDue | currency:'USD':'symbol':'1.0-0' }}
                  </span>
                </td>
                <td class="px-4 py-3 text-center">
                  <span class="inline-block px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wide border" [ngClass]="getStatusStyle(invoice.status)">{{ invoice.status }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile Card View -->
        <div class="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div *ngFor="let invoice of invoiceService.invoices()" (click)="navigateToView(invoice.id)" class="bg-white rounded-xl p-4 border border-surface-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300">
              <div class="flex flex-col gap-4">
                  <div class="flex justify-between items-start">
                      <div class="flex items-center gap-3">
                          <div class="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-medium text-base border border-surface-200">
                              #
                          </div>
                          <div>
                              <span class="block text-sm font-medium text-surface-900">{{ invoice.invoiceNumber }}</span>
                              <span class="block text-xs font-medium text-surface-500">{{ invoice.customerName }}</span>
                          </div>
                      </div>
                       <span class="inline-block px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wide border" [ngClass]="getStatusStyle(invoice.status)">{{ invoice.status }}</span>
                  </div>
                  
                  <div class="space-y-3 py-4 border-t border-surface-200 border-dashed">
                      <div class="flex justify-between items-center text-[10px] font-medium text-surface-600">
                          <span class="text-surface-400  tracking-wide">Date</span>
                          <span class="font-mono">{{ invoice.invoiceDate | date:'mediumDate' }}</span>
                      </div>
                      <div class="flex justify-between items-center text-[10px] font-medium text-surface-600">
                           <span class="text-surface-400  tracking-wide">Total</span>
                          <span class="font-medium text-surface-900 font-mono">{{ invoice.totalAmount | currency:'USD':'symbol':'1.0-0' }}</span>
                      </div>
                       <div class="flex justify-between items-center text-[10px] font-medium">
                           <span class="text-surface-400  tracking-wide">Balance</span>
                          <span class="font-medium font-mono" [ngClass]="{'text-rose-600': invoice.balanceDue > 0, 'text-emerald-600': invoice.balanceDue === 0}">{{ invoice.balanceDue | currency:'USD':'symbol':'1.0-0' }}</span>
                      </div>
                  </div>
              </div>
          </div>
        </div>
      </ng-container>

      <ng-template #noData>
        <div class="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-xl border border-surface-200 border-dashed">
          <div class="size-16 bg-surface-50 rounded-full flex items-center justify-center mb-4 border border-surface-100">
             <svg class="size-8 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>
          </div>
          <h3 class="text-surface-900 font-medium text-lg mb-1">No invoices found</h3>
          <p class="text-surface-500 text-sm mb-6 text-center max-w-sm">There are no invoices available. Click the button below to generate a new invoice.</p>
          <button (click)="goToNewInvoice()" class="px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 shadow-sm bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-md hover:brightness-105 active:scale-[0.98]">
            Create First Invoice
          </button>
        </div>
      </ng-template>

    </div>
  `
})
export class InvoiceListComponent {
  invoiceService = inject(InvoiceService);
  private router = inject(Router);
  private toast = inject(ToastService);

  goToNewInvoice() {
    this.router.navigate(['/invoices/new']);
  }

  navigateToView(id: number | string) {
    this.router.navigate(['/invoices', id]);
  }

  editInvoice(id: number | string) {
    this.router.navigate(['/invoices/edit', id]);
  }

  deleteInvoice(id: number | string) {
    if (confirm('Are you sure you want to delete this invoice?')) {
      // Since id type might vary based on service definition (usually number), handle casting if needed. 
      // Assuming service accepts number, but our local method is permissive.
      this.invoiceService.deleteInvoice(id.toString());
      this.toast.show('Invoice deleted', 'success');
    }
  }

  getStatusColor(status: string) {
    switch (status) {
      case 'Paid': return 'bg-white text-emerald-600';
      case 'Partially Paid': return 'bg-white text-amber-600';
      case 'Overdue': return 'bg-white text-rose-600';
      default: return 'bg-surface-100 text-surface-500';
    }
  }

  getStatusStyle(status: string) {
    switch (status) {
      case 'Paid': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Partially Paid': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Overdue': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Sent': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Draft': return 'bg-surface-50 text-surface-600 border-surface-200';
      default: return 'bg-surface-100 text-surface-500 border-surface-200';
    }
  }
}


