import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InvoiceService } from '../../../core/services/invoice.service';
import { Invoice, InvoiceItem, InvoiceStatus } from '../../../core/models/invoice.model';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { EmailService } from '../../../core/services/email.service';

@Component({
  selector: 'app-invoice-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent, CardComponent, InputComponent, ModalComponent, ToastComponent],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-1">
        <div class="flex items-center gap-4">
          <button (click)="cancel()" class="size-9 rounded-xl bg-surface-50 border border-surface-200 flex items-center justify-center hover:bg-surface-100 transition-colors text-surface-500 active:scale-95">
            <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">{{ isEdit ? 'Edit Invoice' : 'New Invoice' }}</h1>
            <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">{{ invoice.invoiceNumber }}</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button (click)="previewEmail()" class="px-4 py-2 bg-surface-50 text-surface-600 rounded-xl border border-surface-200 hover:bg-white hover:border-primary-500 hover:text-primary-600 transition-all text-[11px] font-medium  tracking-tight shadow-sm flex items-center gap-2">
            Preview Email
          </button>
          <button (click)="cancel()" class="px-4 py-2 text-[11px] font-medium  text-surface-400 tracking-tight hover:text-rose-600 transition-all">Discard</button>
          <button (click)="saveInvoice()" class="px-4 py-2 rounded-xl text-[11px] font-medium  transition-all duration-200 shadow-sm bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-md hover:brightness-105 active:scale-[0.98]">{{ isEdit ? 'Update Changes' : 'Generate Invoice' }}</button>
        </div>
      </div>

      <!-- Compact Details Section -->
      <app-card>
        <div class="p-2">
          <div class="grid grid-cols-4 gap-6">
            <!-- Col 1: Seller -->
            <div class="space-y-3">
              <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-4">Seller Info</h3>
              <div class="space-y-2.5">
                <app-input label="Company Name" [(ngModel)]="invoice.sellerName" size="sm" [noMargin]="true"></app-input><br>
                <app-input label="Our Address" [(ngModel)]="invoice.sellerAddress" size="sm" [noMargin]="true"></app-input><br>
                <app-input label="Our Phone" [(ngModel)]="invoice.sellerPhone" size="sm" [noMargin]="true"></app-input><br>
                <app-input label="Our Email" [(ngModel)]="invoice.sellerEmail" size="sm" [noMargin]="true"></app-input><br>
                <app-input label="Tax ID" [(ngModel)]="invoice.sellerTaxId" size="sm" [noMargin]="true"></app-input><br>
              </div>
            </div>
            <!-- Col 2: Customer -->
            <div class="space-y-3">
              <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-4">Billed To</h3>
              <div class="space-y-2.5">
                <app-input label="Customer Name" [(ngModel)]="invoice.customerName" size="sm" [noMargin]="true"></app-input><br>
                <app-input label="Client Address" [(ngModel)]="invoice.customerAddress" size="sm" [noMargin]="true"></app-input><br>
                <app-input label="Client Phone" [(ngModel)]="invoice.customerPhone" size="sm" [noMargin]="true"></app-input><br>
                <app-input label="Client Email" [(ngModel)]="invoice.customerEmail" size="sm" [noMargin]="true"></app-input><br>
              </div>
            </div>
            <!-- Col 3: Reference & Payment -->
            <div class="space-y-3">
              <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-4">Metadata</h3>
              <div class="space-y-2.5">
                <app-input label="Invoice #" [(ngModel)]="invoice.invoiceNumber" size="sm" [noMargin]="true"></app-input><br>
                <app-input label="Currency" [ngModel]="'INR'" [disabled]="true" size="sm" [noMargin]="true"></app-input><br>
                
                <div>
                  <label class="block text-[12px] font-medium tracking-wide text-surface-400 mb-1 ml-0">Payment Type</label><br>
                  <select 
                    [(ngModel)]="invoice.paymentType" 
                    name="paymentType"
                    (ngModelChange)="onPaymentTypeChange()"
                    class="w-full rounded-lg border border-surface-200 bg-white px-3 py-1.5 text-xs font-medium text-surface-800 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 shadow-sm outline-none transition-colors">
                    <option [ngValue]="undefined">Select Type</option>
                    <option value="Subscription">Subscription</option>
                    <option value="Asset Purchase">Asset Purchase</option>
                  </select>
                </div>

                <app-input *ngIf="invoice.paymentType" label="Subscription ID" [(ngModel)]="invoice.subscriptionId" placeholder="Optional link" size="sm" [noMargin]="true"></app-input><br>
              </div>
            </div>
            <!-- Col 4: Dates & Schedule -->
            <div class="space-y-3">
              <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-4">Schedule</h3>
              <div class="space-y-2.5">
                <app-input label="Issue Date" type="date" [(ngModel)]="invoice.invoiceDate" size="sm" [noMargin]="true"></app-input><br>
                <app-input label="Due Date" type="date" [(ngModel)]="invoice.dueDate" size="sm" [noMargin]="true"></app-input><br>
                
                <div *ngIf="invoice.paymentType === 'Subscription'">
                  <label class="block text-[12px] font-medium tracking-wide text-surface-400 mb-1 ml-0">Duration</label>
                  <select 
                    [(ngModel)]="invoice.durationYears" 
                    name="durationYears"
                    class="w-full rounded-lg border border-surface-200 bg-white px-3 py-1.5 text-xs font-medium text-surface-800 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 shadow-sm outline-none transition-colors">
                    <option [ngValue]="1">1 Year</option>
                    <option [ngValue]="2">2 Years</option>
                    <option [ngValue]="3">3 Years</option>
                    <option [ngValue]="4">4 Years</option>
                    <option [ngValue]="5">5 Years</option>
                  </select>
                </div>

                <div *ngIf="invoice.paymentType === 'Asset Purchase'">
                  <label class="block text-[12px] font-medium tracking-wide text-surface-400 mb-1 ml-0">Maintenance Period</label>
                  <select 
                    [(ngModel)]="invoice.maintenancePeriod" 
                    name="maintenancePeriod"
                    class="w-full rounded-lg border border-surface-200 bg-white px-3 py-1.5 text-xs font-medium text-surface-800 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 shadow-sm outline-none transition-colors">
                    <option [ngValue]="0">No Maintenance</option>
                    <option [ngValue]="1">1 Year</option>
                    <option [ngValue]="2">2 Years</option>
                    <option [ngValue]="3">3 Years</option>
                    <option [ngValue]="4">4 Years</option>
                    <option [ngValue]="5">5 Years</option>
                  </select>
                </div>

                <div *ngIf="invoice.paymentType === 'Subscription'">
                  <label class="block text-[12px] font-medium tracking-wide text-surface-400 mb-1 ml-0">Auto Renew</label>
                  <div class="flex items-center gap-3 h-[30px]">
                    <label class="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" [(ngModel)]="invoice.autoRenew" name="autoRenew" class="sr-only peer">
                      <div class="w-9 h-5 bg-surface-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-surface-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                    <span class="text-xs font-medium text-surface-600">{{ invoice.autoRenew ? 'Enabled' : 'Disabled' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </app-card>

      <!-- Tight Line Items -->
      <app-card>
        <div class="p-2">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3 pl-1">
            <h3 class="text-[10px] font-medium text-surface-400  tracking-wide">Inventory & Services</h3>
            <button (click)="openServiceItemModal()" class="px-4 py-2 bg-surface-50 text-surface-600 rounded-xl border border-surface-200 hover:bg-white hover:border-primary-500 hover:text-primary-600 transition-all text-[11px] font-medium  tracking-tight shadow-sm">+ Add Service Item</button>
          </div>

          <div class="overflow-hidden border border-surface-100 rounded-xl bg-surface-50/30">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-surface-50/50">
                  <th class="px-4 py-2.5 text-[10px] font-medium text-surface-400  tracking-wide border-b border-surface-100">Description</th>
                  <th class="px-4 py-2.5 text-[10px] font-medium text-surface-400  tracking-wide border-b border-surface-100 text-center w-20">Qty</th>
                  <th class="px-4 py-2.5 text-[10px] font-medium text-surface-400  tracking-wide border-b border-surface-100 w-32">Price</th>
                  <th class="px-4 py-2.5 text-[10px] font-medium text-surface-400  tracking-wide border-b border-surface-100 w-20">Tax%</th>
                  <th class="px-4 py-2.5 text-[10px] font-medium text-surface-400  tracking-wide border-b border-surface-100 text-right w-32">Line Total</th>
                  <th class="px-4 py-2.5 border-b border-surface-100 w-12 text-center"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-surface-100 bg-white">
                <tr *ngFor="let item of invoice.items; let i = index" class="group transition-colors hover:bg-surface-50/50">
                  <td class="px-4 py-2.5">
                    <input [(ngModel)]="item.productName" class="w-full bg-transparent border-none focus:ring-0 text-sm font-medium text-surface-900 p-0 placeholder:text-surface-300" placeholder="E.g. Monthly Maintenance">
                  </td>
                  <td class="px-4 py-2.5">
                    <input type="number" [(ngModel)]="item.quantity" (ngModelChange)="recalculate()" class="w-full bg-transparent border-none focus:ring-0 text-sm font-medium text-surface-900 p-0 text-center">
                  </td>
                  <td class="px-4 py-2.5">
                    <div class="flex items-center gap-1">
                      <span class="text-xs font-medium text-surface-400"></span>
                      <input type="number" [(ngModel)]="item.unitPrice" (ngModelChange)="recalculate()" class="w-full bg-transparent border-none focus:ring-0 text-sm font-medium text-surface-900 p-0">
                    </div>
                  </td>
                  <td class="px-4 py-2.5">
                    <input type="number" [(ngModel)]="item.taxPercent" (ngModelChange)="recalculate()" class="w-full bg-transparent border-none focus:ring-0 text-sm font-medium text-surface-900 p-0 text-center">
                  </td>
                  <td class="px-4 py-2.5 text-right text-sm font-medium text-emerald-600 font-mono tracking-tighter">
                    {{ item.lineTotal | currency }}
                  </td>
                  <td class="px-4 py-2.5 text-center">
                    <button (click)="removeItem(i)" class="size-6 rounded-lg opacity-0 group-hover:opacity-100 flex items-center justify-center text-red-400 hover:bg-red-50 transition-all">
                      <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </app-card>

      <!-- Bottom Layout: Notes & Totals -->
      <div class="grid grid-cols-12 gap-4">
         <div class="col-span-8">
            <app-card>
               <div class="p-2">
                  <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-3 pl-1">Conditions & Notes</h3>
                  <textarea [(ngModel)]="invoice.termsConditions" rows="4" class="w-full bg-white border border-surface-200 rounded-xl px-4 py-3 text-sm font-medium text-surface-900 placeholder:text-surface-400 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none resize-vertical" placeholder="Enter payment terms, delivery conditions, or any special notes..."></textarea>
               </div>
            </app-card>
         </div>
         <div class="col-span-4">
            <app-card>
               <div class="p-2 space-y-4">
                  <div class="space-y-2">
                     <div class="flex justify-between items-center px-1">
                        <span class="text-[10px] font-medium text-surface-400  tracking-wide">Subtotal</span>
                        <span class="text-sm font-medium text-surface-900 font-mono">{{ invoice.subtotal | currency }}</span>
                     </div>
                     <div class="flex justify-between items-center px-1">
                        <span class="text-[10px] font-medium text-surface-400  tracking-wide">Total Tax</span>
                        <span class="text-sm font-medium text-surface-900 font-mono">{{ invoice.taxAmount | currency }}</span>
                     </div>
                  </div>
                  <div class="pt-4 border-t border-surface-100 px-1">
                     <div class="flex justify-between items-end">
                        <div class="space-y-0.5">
                           <p class="text-[10px] font-medium text-emerald-600  tracking-wide">Grand Total</p>
                           <h2 class="text-2xl font-medium text-surface-900 font-mono tracking-tighter">{{ invoice.totalAmount | currency }}</h2>
                        </div>
                        <div class="text-right pb-1">
                           <span class="px-2 py-0.5 rounded-xl bg-green-50 text-green-700 text-[10px] font-medium  tracking-wide border border-green-100">INR Verified</span>
                        </div>
                     </div>
                  </div>

                  <!-- Send Email Button -->
                  <div class="pt-4 border-t border-surface-100">
                    <button 
                      (click)="sendInvoiceEmail()"
                      [disabled]="!invoice.customerEmail"
                      class="w-full px-4 py-3 rounded-xl text-[11px] font-medium  transition-all duration-200 shadow-sm bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-md hover:brightness-105 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                      Send Invoice Email
                    </button>
                  </div>
               </div>
            </app-card>
         </div>
      </div>
    </div>

    <!-- Add Service Item Modal -->
    <app-modal 
      [isOpen]="isServiceItemModalOpen" 
      title="Add Service Item"
      (closeEvent)="closeServiceItemModal()"
      size="md">
      <div class="space-y-5 py-2">
        <div class="space-y-1">
          <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Description</label>
          <input 
            [(ngModel)]="newServiceItem.productName"
            class="w-full bg-white border border-surface-200 rounded-xl px-4 py-2.5 text-sm font-medium text-surface-900 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none"
            placeholder="E.g. Monthly Maintenance">
        </div>
        <div class="grid grid-cols-3 gap-4">
          <div class="space-y-1">
            <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Quantity</label>
            <input 
              type="number"
              [(ngModel)]="newServiceItem.quantity"
              class="w-full bg-white border border-surface-200 rounded-xl px-4 py-2.5 text-sm font-medium text-surface-900 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none"
              min="1">
          </div>
          <div class="space-y-1">
            <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Unit Price</label>
            <input 
              type="number"
              [(ngModel)]="newServiceItem.unitPrice"
              class="w-full bg-white border border-surface-200 rounded-xl px-4 py-2.5 text-sm font-medium text-surface-900 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none"
              min="0" step="0.01">
          </div>
          <div class="space-y-1">
            <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Tax %</label>
            <input 
              type="number"
              [(ngModel)]="newServiceItem.taxPercent"
              class="w-full bg-white border border-surface-200 rounded-xl px-4 py-2.5 text-sm font-medium text-surface-900 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none"
              min="0" max="100">
          </div>
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-surface-100">
          <span class="text-xs font-medium text-surface-500">
            Line Total: <span class="text-emerald-600 font-medium font-mono">{{ (newServiceItem.quantity * newServiceItem.unitPrice * (1 + newServiceItem.taxPercent / 100)) | currency }}</span>
          </span>
        </div>
      </div>
      <div footer class="flex justify-end gap-3 w-full">
        <app-button variant="secondary" (onClick)="closeServiceItemModal()">Cancel</app-button>
        <app-button variant="primary" (onClick)="addServiceItemFromModal()">Add Item</app-button>
      </div>
    </app-modal>

    <!-- Email Preview Modal -->
    <app-modal 
      [isOpen]="isEmailPreviewOpen" 
      title="Invoice Email Preview"
      (closeEvent)="closeEmailPreview()">
      <div [innerHTML]="emailPreviewHtml" class="max-h-[500px] overflow-auto"></div>
      <div footer class="flex justify-end gap-3 w-full">
        <app-button variant="secondary" (onClick)="closeEmailPreview()">Close</app-button>
        <app-button variant="primary" (onClick)="sendFromPreview()">
          <span class="mr-2">ðŸ“§</span> Send Email
        </app-button>
      </div>
    </app-modal>
  `,
  styles: [`
    input[type="number"]::-webkit-inner-spin-button,
    input[type="number"]::-webkit-outer-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
  `]
})
export class InvoiceFormComponent implements OnInit {
  invoiceService = inject(InvoiceService);
  private emailService = inject(EmailService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  isEdit = false;
  isEmailPreviewOpen = false;
  emailPreviewHtml = '';
  invoice: Invoice = this.getDefaultInvoice();

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.invoiceService.getInvoiceById(id).subscribe({
        next: (existing) => {
          if (existing) {
            this.invoice = JSON.parse(JSON.stringify(existing)); // Deep copy
          }
        },
        error: (err) => {
          this.router.navigate(['/invoices']);
        }
      });
    }
  }

  getDefaultInvoice(): Invoice {
    return {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      customerId: '',
      customerName: '',
      customerAddress: '',
      customerPhone: '',
      customerEmail: '',
      sellerName: 'InfraERP Solutions',
      sellerAddress: '123 Tech Park, Bangalore',
      sellerPhone: '+91 98765 43210',
      sellerEmail: 'contact@infraerp.com',
      sellerTaxId: 'GST123456789',
      items: [
        { id: '1', productName: 'Initial Service', quantity: 1, unitPrice: 0, discount: 0, taxPercent: 18, lineTotal: 0 }
      ],
      subtotal: 0,
      taxAmount: 0,
      discount: 0,
      totalAmount: 0,
      amountPaid: 0,
      balanceDue: 0,
      status: 'Draft',
      payments: [],
      // New subscription fields
      paymentType: undefined,
      subscriptionId: undefined,
      maintenancePeriod: undefined,
      autoRenew: false,
      durationYears: 1
    };
  }

  onPaymentTypeChange() {
    if (this.invoice.paymentType === 'Asset Purchase') {
      this.invoice.autoRenew = false;
      this.invoice.durationYears = undefined;
      this.invoice.maintenancePeriod = 0;
    } else if (this.invoice.paymentType === 'Subscription') {
      this.invoice.maintenancePeriod = undefined;
      this.invoice.durationYears = 1;
      this.invoice.autoRenew = true;
    }
  }

  isServiceItemModalOpen = false;
  newServiceItem = {
    id: '',
    productName: '',
    quantity: 1,
    unitPrice: 0,
    taxPercent: 18,
    lineTotal: 0
  };

  openServiceItemModal() {
    this.newServiceItem = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      productName: '',
      quantity: 1,
      unitPrice: 0,
      taxPercent: 18,
      lineTotal: 0
    };
    this.isServiceItemModalOpen = true;
  }

  addServiceItemFromModal() {
    if (!this.newServiceItem.productName?.trim()) {
      this.toast.show('Please enter a service description', 'error');
      return;
    }
    this.invoice.items.push({
      ...this.newServiceItem,
      discount: 0,
      lineTotal: this.newServiceItem.quantity * this.newServiceItem.unitPrice * (1 + this.newServiceItem.taxPercent / 100)
    });
    this.recalculate();
    this.isServiceItemModalOpen = false;
  }

  closeServiceItemModal() {
    this.isServiceItemModalOpen = false;
  }

  removeItem(index: number) {
    if (this.invoice.items.length > 1) {
      this.invoice.items.splice(index, 1);
      this.recalculate();
    }
  }

  recalculate() {
    this.invoice.items.forEach(item => {
      const base = item.quantity * item.unitPrice;
      const tax = base * (item.taxPercent / 100);
      item.lineTotal = base + tax;
    });

    const totals = this.invoiceService.calculateTotals(this.invoice.items, 0);
    this.invoice.subtotal = totals.subtotal!;
    this.invoice.taxAmount = totals.taxAmount!;
    this.invoice.totalAmount = totals.totalAmount!;
    this.invoice.balanceDue = this.invoice.totalAmount - this.invoice.amountPaid;
  }

  saveInvoice() {
    if (!this.invoice.customerName || this.invoice.items.some(i => i.productName?.trim() && i.unitPrice < 0)) {
      this.toast.show('Please fill all mandatory fields and valid pricing', 'error');
      return;
    }

    this.invoiceService.saveInvoice(this.invoice).subscribe(() => {
      this.toast.show(this.isEdit ? 'Invoice updated successfully' : 'New invoice generated', 'success');
      this.router.navigate(['/invoices']);
    });
  }

  sendInvoiceEmail() {
    if (!this.invoice.customerEmail) {
      this.toast.show('Customer email is required to send invoice', 'error');
      return;
    }
    this.emailService.sendInvoiceNotification(this.invoice);
  }

  previewEmail() {
    this.emailPreviewHtml = this.emailService.getInvoiceTemplate(this.invoice);
    this.isEmailPreviewOpen = true;
  }

  closeEmailPreview() {
    this.isEmailPreviewOpen = false;
    this.emailPreviewHtml = '';
  }

  sendFromPreview() {
    this.sendInvoiceEmail();
    this.closeEmailPreview();
  }

  cancel() {
    this.router.navigate(['/invoices']);
  }
}


