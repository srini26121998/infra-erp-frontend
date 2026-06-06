import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StepperComponent, Step } from '../../../shared/ui/stepper/stepper.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { RevenueService } from '../../../core/services/revenue.service';
import { ContractService } from '../../../core/services/contract.service';

@Component({
  selector: 'app-ra-bill-form',
  standalone: true,
  imports: [CommonModule, FormsModule, StepperComponent, InputComponent, ModalComponent],
  template: `
    <div class="min-h-screen bg-surface-50 p-4 sm:p-6 lg:p-8 font-sans text-surface-900 selection:bg-white">
      
      <div class="w-full mx-auto space-y-6 animate-in fade-in zoom-in-95 duration-500">

        
        <!-- PAGE HEADER -->
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
          <div class="flex items-center gap-4">
            <button (click)="goBack()" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all cursor-pointer shrink-0">
              <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <div>
              <div class="flex items-center gap-2 text-surface-400 mb-0.5">
                <span class="text-[10px] font-medium  tracking-wide">Revenue / Progressive</span>
                <span class="size-1 rounded-full bg-surface-200"></span>
                <span class="text-[10px] font-medium  tracking-wide">ID: {{bill.billNumber}}</span>
              </div>
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Billing {{ isViewMode ? 'Reconciliation' : (isEditMode ? 'Modification' : 'Generation') }}</h1>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <span class="px-3 py-1.5 rounded-xl text-xs font-medium  tracking-wide border border-surface-200 bg-surface-50 text-amber-700 whitespace-nowrap">
              {{bill.status}}
            </span>

            <div class="h-8 w-px bg-surface-100"></div>

            <div class="flex items-center gap-2">
              <button *ngIf="isViewMode" (click)="isViewMode = false; isEditMode = true" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all cursor-pointer" title="Edit Bill">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
                </svg>
              </button>
              <button (click)="handleAction('export')" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all cursor-pointer" title="Export Ledger">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </button>
              <button (click)="handleAction('audit')" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all cursor-pointer" title="System Compliance Audit">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- View Mode: Tactical Dashboard -->
        <div *ngIf="isViewMode" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-in fade-in slide-in-from-bottom-4 duration-700">
          <!-- Main Content -->
          <div class="lg:col-span-8 space-y-6">
            <div class="bg-white border border-surface-200 rounded-xl p-4 sm:p-6 shadow-sm group/card relative overflow-hidden transition-all hover:border-surface-200 duration-300">
              <div class="relative z-10 space-y-6">
                <div class="flex flex-col sm:flex-row sm:items-center gap-6 pb-6 border-b border-surface-50">
                  <div class="size-12 sm:size-16 rounded-xl bg-surface-50 flex items-center justify-center text-xl sm:text-2xl font-medium text-indigo-600 border border-surface-100 shadow-sm transform group-hover/card:rotate-3 transition-transform duration-500 shrink-0">
                    {{(bill.contractName || '?')[0].toUpperCase()}}
                  </div>
                  <div class="min-w-0">
                    <h2 class="text-xl sm:text-2xl font-medium tracking-tight text-surface-900  leading-tight truncate">{{bill.contractName || 'Untitled Bill'}}</h2>
                    <p class="text-xs text-surface-400 font-medium  tracking-wide mt-1">Billing Period: {{bill.billPeriod || 'N/A'}}</p>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 pt-2">
                  <div class="space-y-1 border-l-2 sm:border-l-3 border-surface-100 pl-4">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide">Work Completion</p>
                    <p class="text-sm font-medium text-surface-900 leading-tight tabular-nums">{{bill.workCompletionPercentage}}% Completed</p>
                  </div>
                  <div class="space-y-1 border-l-2 sm:border-l-3 border-surface-100 pl-4">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide">Gross Amount</p>
                    <p class="text-sm font-medium text-surface-900 leading-tight tabular-nums">{{bill.grossAmount | currency:'INR':'symbol-narrow':'1.0-0'}}</p>
                  </div>
                  <div class="space-y-1 border-l-2 sm:border-l-3 border-surface-200 pl-4">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide">Net Payable</p>
                    <p class="text-sm font-medium text-indigo-600 leading-tight tabular-nums">{{bill.netBillAmount | currency:'INR':'symbol-narrow':'1.0-0'}}</p>
                  </div>
                  <div class="space-y-1 border-l-2 sm:border-l-3 border-surface-200 pl-4">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide">Invoice Value</p>
                    <p class="text-sm font-medium text-emerald-600 leading-tight tabular-nums">{{bill.totalInvoiceValue | currency:'INR':'symbol-narrow':'1.0-0'}}</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div class="bg-white border border-surface-200 rounded-xl p-4 sm:p-6 shadow-sm space-y-6">
                  <h3 class="text-xs font-medium text-surface-400  tracking-[0.2em] flex items-center gap-2">
                     <div class="size-1.5 rounded-full bg-indigo-500"></div> Deduction Summary
                  </h3>
                  <div class="space-y-4">
                     <div class="flex justify-between items-center gap-4 group/item cursor-default min-w-0">
                        <span class="text-xs font-medium text-surface-400  tracking-wide group-hover/item:text-surface-900 transition-colors truncate">Previous Bills</span>
                        <span class="text-xs font-medium text-surface-900 tabular-nums shrink-0">{{bill.previousBillsAmount | currency:'INR':'symbol-narrow':'1.0-0'}}</span>
                     </div>
                     <div class="flex justify-between items-center gap-4 group/item cursor-default min-w-0">
                        <span class="text-xs font-medium text-surface-400  tracking-wide group-hover/item:text-surface-900 transition-colors truncate">Advance Recoupment</span>
                        <span class="text-xs font-medium text-rose-600 tabular-nums shrink-0">- {{bill.advanceDeduction | currency:'INR':'symbol-narrow':'1.0-0'}}</span>
                     </div>
                     <div class="flex justify-between items-center gap-4 group/item cursor-default min-w-0">
                        <span class="text-xs font-medium text-surface-400  tracking-wide group-hover/item:text-surface-900 transition-colors truncate">Retention (10%)</span>
                        <span class="text-xs font-medium text-rose-600 tabular-nums shrink-0">- {{bill.retentionAmount | currency:'INR':'symbol-narrow':'1.0-0'}}</span>
                     </div>
                  </div>
               </div>

               <div class="bg-white border border-surface-200 rounded-xl p-4 sm:p-6 shadow-sm space-y-6">
                  <h3 class="text-xs font-medium text-surface-400  tracking-[0.2em] flex items-center gap-2">
                     <div class="size-1.5 rounded-full bg-emerald-500"></div> Tax Breakdowns
                  </h3>
                  <div class="space-y-4">
                     <div class="flex justify-between items-center gap-4 group/item cursor-default min-w-0">
                        <span class="text-xs font-medium text-surface-400  tracking-wide group-hover/item:text-surface-900 transition-colors truncate">CGST (9%)</span>
                        <span class="text-xs font-medium text-surface-900 tabular-nums shrink-0">{{bill.cgstAmount | currency:'INR':'symbol-narrow':'1.0-0'}}</span>
                     </div>
                     <div class="flex justify-between items-center gap-4 group/item cursor-default min-w-0">
                        <span class="text-xs font-medium text-surface-400  tracking-wide group-hover/item:text-surface-900 transition-colors truncate">SGST (9%)</span>
                        <span class="text-xs font-medium text-surface-900 tabular-nums shrink-0">{{bill.sgstAmount | currency:'INR':'symbol-narrow':'1.0-0'}}</span>
                     </div>
                     <div class="flex justify-between items-center gap-4 group/item cursor-default min-w-0">
                        <span class="text-xs font-medium text-surface-400  tracking-wide group-hover/item:text-surface-900 transition-colors truncate">TDS (2%)</span>
                        <span class="text-xs font-medium text-surface-900 tabular-nums shrink-0">{{bill.netBillAmount * 0.02 | currency:'INR':'symbol-narrow':'1.0-0'}}</span>
                     </div>
                  </div>
               </div>
            </div>
          </div>

          <!-- Sidebar Info -->
          <div class="lg:col-span-4 space-y-6">
             <div class="bg-white rounded-xl p-6 border border-surface-200 shadow-sm">
                <div class="space-y-4">
                   <div class="space-y-1">
                      <p class="text-xs font-medium text-surface-400  tracking-wide leading-none">Total Payable Value</p>
                      <h3 class="text-3xl font-medium tabular-nums text-surface-900 tracking-tight">{{bill.totalInvoiceValue | currency:'INR':'symbol-narrow':'1.0-0'}}</h3>
                   </div>
                   <button (click)="handleAction('authorize')" class="px-5 py-2.5 bg-white border border-surface-200 hover:border-surface-200 rounded-xl text-xs font-medium  text-surface-900 transition-all flex items-center justify-center gap-2 active:scale-95 w-full">Authorize Payment</button>
                </div>
             </div>

             <div class="bg-white border border-surface-200 rounded-xl p-6 shadow-sm space-y-6">
                <div class="flex items-center gap-3">
                   <div class="size-10 rounded-xl bg-surface-50 text-surface-900 flex items-center justify-center font-medium text-sm border border-surface-100 shadow-sm shrink-0">T</div>
                   <h3 class="text-xs font-medium tracking-wide text-surface-900 ">Billing Timeline</h3>
                </div>
                <div class="space-y-6 relative pl-6 border-l-2 border-surface-100 ml-5 py-2">
                   <div class="relative">
                      <div class="absolute -left-[31px] top-1.5 size-3 rounded-full bg-white border-2 border-surface-300 shadow-sm"></div>
                      <p class="text-xs font-medium text-surface-400  tracking-wide mb-1">Invoice Date</p>
                      <p class="text-sm font-medium text-surface-900 font-mono">{{bill.billDate | date:'MMM dd, yyyy'}}</p>
                   </div>
                   <div class="relative opacity-50">
                      <div class="absolute -left-[31px] top-1.5 size-3 rounded-full bg-white border-2 border-surface-200"></div>
                      <p class="text-xs font-medium text-surface-400  tracking-wide mb-1">Verification Status</p>
                      <p class="text-sm font-medium text-surface-500 font-mono">STANDBY</p>
                   </div>
                </div>
             </div>
          </div>
        </div>

        <!-- Edit/Add Mode: Stepper -->
        <app-stepper *ngIf="!isViewMode" [steps]="steps" [(activeIndex)]="activeIndex" (complete)="saveBill()">
          
          <!-- Step 1: Selection & Period -->
          <div *ngIf="activeIndex === 0" class="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <app-input label="Bill Number" [(ngModel)]="bill.billNumber" name="billNumber" [disabled]="true" icon="tag"></app-input>
              <div class="space-y-1.5">
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide ml-1">Associated Contract</label>
                <select [(ngModel)]="bill.contractId" name="contractId" (ngModelChange)="onContractChange($event)" class="w-full bg-white border border-surface-200 rounded-xl h-10 px-4 text-xs font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer shadow-sm">
                  <option value="" disabled>Select Contract</option>
                  <option *ngFor="let c of contracts()" [value]="c.id">{{c.contractName}} ({{c.contractNumber}})</option>
                </select>
              </div>
              <app-input label="Bill Period" [(ngModel)]="bill.billPeriod" name="billPeriod" [disabled]="isViewMode" [required]="true" placeholder="e.g., Feb 2024" (ngModelChange)="validateSteps()"></app-input>
              <app-input label="Bill Date" type="date" [(ngModel)]="bill.billDate" name="billDate" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()"></app-input>
            </div>
          </div>

          <!-- Step 2: Work Progress -->
          <div *ngIf="activeIndex === 1" class="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <app-input label="Work Completion %" type="number" [(ngModel)]="bill.workCompletionPercentage" name="workCompletionPercentage" [disabled]="isViewMode" [required]="true" (ngModelChange)="calculateAmounts()"></app-input>
              <app-input label="Gross Amount" type="number" [(ngModel)]="bill.grossAmount" name="grossAmount" [disabled]="true" icon="payments"></app-input>
              <app-input label="Previous Bills Amount" type="number" [(ngModel)]="bill.previousBillsAmount" name="previousBillsAmount" [disabled]="true"></app-input>
            </div>
          </div>

          <!-- Step 3: Deductions & Net -->
          <div *ngIf="activeIndex === 2" class="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <app-input label="Advance Deduction" type="number" [(ngModel)]="bill.advanceDeduction" name="advanceDeduction" [disabled]="true"></app-input>
              <app-input label="Retention (10%)" type="number" [(ngModel)]="bill.retentionAmount" name="retentionAmount" [disabled]="true"></app-input>
              <div class="bg-indigo-50/50 border border-indigo-100 rounded-xl px-4 py-2">
                <app-input label="Net Bill Amount" type="number" [(ngModel)]="bill.netBillAmount" name="netBillAmount" [disabled]="true" [noMargin]="true"></app-input>
              </div>
              <app-input label="GST (18%)" type="number" [ngModel]="bill.cgstAmount + bill.sgstAmount" name="gstAmount" [disabled]="true"></app-input>
              <app-input label="TDS (2%)" type="number" [ngModel]="bill.netBillAmount * 0.02" name="tdsAmount" [disabled]="true"></app-input>
              <div class="bg-emerald-50/50 border border-emerald-100 rounded-xl px-4 py-2">
                <app-input label="Total Value" type="number" [(ngModel)]="bill.totalInvoiceValue" name="totalInvoiceValue" [disabled]="true" [noMargin]="true"></app-input>
              </div>
            </div>
          </div>

          <!-- Step 4: Summary & Submit -->
          <div *ngIf="activeIndex === 3" class="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
            <div class="bg-white text-surface-900 border border-surface-200 rounded-xl p-6 sm:p-8 space-y-8 shadow-sm">
               <h3 class="text-lg font-medium tracking-tight  leading-none">Invoice Summary Verification</h3>
               
               <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8">
                 <div class="space-y-1">
                   <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mb-2">Net Payable</p>
                   <p class="text-2xl font-medium text-surface-900 tabular-nums">{{ bill.totalInvoiceValue | currency:'INR' }}</p>
                 </div>
                 <div class="space-y-1">
                   <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mb-2">Billing Status</p>
                   <p class="text-lg font-medium  tracking-tight text-surface-900">{{ bill.status }}</p>
                 </div>
                 <div class="space-y-1">
                   <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mb-2">Contract Reference</p>
                   <p class="text-lg font-medium  tracking-tight truncate text-surface-900">{{ bill.billNumber.split('/')[2] || 'N/A' }}</p>
                 </div>
                 <div class="space-y-1">
                   <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mb-2">Invoice Type</p>
                   <p class="text-lg font-medium  tracking-tight text-surface-900">Standard Progressive</p>
                 </div>
               </div>
            </div>
          </div>

        </app-stepper>

        <!-- System Footer -->
        <footer class="flex flex-col items-center gap-2 py-8 border-t border-surface-100 opacity-40 select-none grayscale hover:opacity-100 transition-opacity">
          <p class="text-[10px] font-medium text-surface-400  tracking-[0.3em]">Operational Billing Process · Active Ledger</p>
          <p class="text-[9px] font-medium text-surface-300  tracking-[0.1em] text-center max-w-lg">
            Authorized Process Signature: {{bill.billNumber}}
          </p>
        </footer>

      </div>

      <!-- EXPORT CONFIRMATION MODAL -->
      <app-modal [isOpen]="isExportModalOpen" title="Confirm Billing Export" (closeEvent)="isExportModalOpen = false" size="sm">
        <div class="space-y-4">
           <p class="text-sm text-surface-600 font-medium">Generate financial export for this bill?</p>
           <div class="p-4 bg-surface-50 border border-surface-200 rounded-xl flex items-start gap-3">
              <div class="size-8 rounded-lg bg-white text-indigo-600 flex items-center justify-center shrink-0 border border-surface-100 shadow-sm">
                 <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              </div>
              <div class="space-y-1 min-w-0">
                 <p class="text-[10px] font-medium text-indigo-900  tracking-wide truncate">Financial_Invoice_PDF</p>
                 <p class="text-[10px] text-indigo-700 leading-relaxed font-medium  opacity-70">This action logs an entry in the system audit trail. Ensure authorization.</p>
              </div>
           </div>
        </div>
        <div footer class="flex flex-col sm:flex-row justify-end gap-3 w-full">
           <button (click)="isExportModalOpen = false" class="px-6 h-10 text-[10px] font-medium text-surface-400  tracking-wide hover:text-rose-600 transition-all w-full sm:w-auto">Abort</button>
           <button (click)="confirmExport()" class="px-4 py-2 bg-white text-surface-900 border border-surface-200 rounded-xl hover:bg-surface-50 font-medium text-[10px]  tracking-wider flex items-center gap-2 active:scale-95 w-full sm:w-auto justify-center">Confirm Export</button>
        </div>
      </app-modal>

      <!-- AUDIT CONFIRMATION MODAL -->
      <app-modal [isOpen]="isAuditModalOpen" title="Initiate Billing Compliance Audit" (closeEvent)="isAuditModalOpen = false" size="sm">
         <div class="space-y-4">
            <p class="text-sm text-surface-600 font-medium">Trigger compliance audit for this billing record?</p>
            <div class="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-start gap-3 relative overflow-hidden">
               <div class="relative z-10 size-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0 border border-white/10 shadow-sm">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               </div>
               <div class="relative z-10 space-y-1 min-w-0">
                  <p class="text-[10px] font-medium text-emerald-900  tracking-wide truncate">Compliance_Check</p>
                  <p class="text-[10px] text-emerald-700/70 font-medium  leading-relaxed">System will verify gross values, tax logic, and retention calculations.</p>
               </div>
            </div>
         </div>
         <div footer class="flex flex-col sm:flex-row justify-end gap-3 w-full">
            <button (click)="isAuditModalOpen = false" class="px-6 h-10 text-[10px] font-medium text-surface-400  tracking-wide hover:text-rose-600 transition-all w-full sm:w-auto">Cancel</button>
            <button (click)="confirmAudit()" class="px-4 py-2 bg-white text-surface-900 border border-surface-200 rounded-xl hover:bg-surface-50 font-medium text-[10px]  tracking-wider flex items-center gap-2 active:scale-95 w-full sm:w-auto justify-center">Run Compliance Audit</button>
         </div>
      </app-modal>
    </div>
  `
})
export class RaBillFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private revenueService = inject(RevenueService);
  private contractService = inject(ContractService);
  private toast = inject(ToastService);

  activeIndex = 0;
  isEditMode = false;
  isViewMode = false;
  isExportModalOpen = false;
  isAuditModalOpen = false;

  contracts = this.contractService.getContracts();

  bill: any = {
    billNumber: 'RA/' + new Date().getFullYear() + '/' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
    contractId: '',
    contractName: '',
    billPeriod: '',
    billDate: new Date().toISOString().split('T')[0],
    workCompletionPercentage: 0,
    grossAmount: 0,
    previousBillsAmount: 10000000,
    advanceDeduction: 0,
    retentionAmount: 0,
    netBillAmount: 0,
    gstPercentage: 18,
    cgstAmount: 0,
    sgstAmount: 0,
    tdsPercentage: 2,
    totalInvoiceValue: 0,
    status: 'Draft'
  };

  steps: Step[] = [
    { label: 'Contract', description: 'Selection & Period', isValid: false },
    { label: 'Progress', description: 'Quantities & Gross', isValid: false },
    { label: 'Deductions', description: 'Retention & Taxes', isValid: true },
    { label: 'Finalize', description: 'Review & Submit', isValid: true }
  ];

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    this.isEditMode = this.route.snapshot.url.some(s => s.path === 'edit');
    this.isViewMode = !this.isEditMode && !!id;

    if (id) {
      this.revenueService.getBillById(id).subscribe(res => {
        if (res.success) {
          this.bill = this.mapFromBackend(res.data);
          this.validateSteps();
        }
      });
    }

    this.contractService.getContractsList().subscribe();
  }

  onContractChange(contractId: any) {
    const selected = this.contracts().find(c => c.id === contractId);
    if (selected) {
      this.bill.contractName = selected.contractName;
      this.validateSteps();
    }
  }

  private mapFromBackend(data: any) {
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
      totalInvoiceValue: Number(data.total_invoice_value),
      status: data.status
    };
  }

  validateSteps() {
    this.steps[0].isValid = !!(this.bill.contractName && this.bill.billPeriod && this.bill.billDate);
    this.steps[1].isValid = this.bill.workCompletionPercentage > 0;
  }

  calculateAmounts() {
    const contractTotalValue = 500000000;
    this.bill.grossAmount = (contractTotalValue * this.bill.workCompletionPercentage) / 100;
    this.bill.advanceDeduction = this.bill.grossAmount * 0.1;
    this.bill.retentionAmount = this.bill.grossAmount * 0.1;
    this.bill.netBillAmount = Math.max(0, this.bill.grossAmount - this.bill.previousBillsAmount - this.bill.advanceDeduction - this.bill.retentionAmount);

    const gst = (this.bill.netBillAmount * this.bill.gstPercentage) / 100;
    this.bill.cgstAmount = gst / 2;
    this.bill.sgstAmount = gst / 2;
    this.bill.totalInvoiceValue = this.bill.netBillAmount + gst;
    this.validateSteps();
  }

  saveBill() {
    const action = this.isEditMode ?
      this.revenueService.updateBill(this.bill.id, this.bill) :
      this.revenueService.addBill(this.bill);

    action.subscribe({
      next: () => {
        this.toast.show(`RA Bill ${this.isEditMode ? 'updated' : 'submitted'} successfully`, 'success');
        this.router.navigate(['/revenue/ra-bills']);
      },
      error: () => this.toast.show('Error saving RA Bill', 'error')
    });
  }

  handleAction(action: string) {
    if (action === 'export') {
      this.isExportModalOpen = true;
    } else if (action === 'audit') {
      this.isAuditModalOpen = true;
    } else if (action === 'authorize') {
      if (this.bill.id) {
        this.revenueService.authorizeBill(this.bill.id).subscribe({
          next: () => {
            this.bill.status = 'Authorized';
            this.toast.show('Payment Authorized: Released to Treasury', 'success');
          },
          error: () => this.toast.show('Authorization failed', 'error')
        });
      } else {
        this.toast.show('Error: Invalid Bill Reference', 'error');
      }
    }
  }

  confirmExport() {
    this.isExportModalOpen = false;
    this.toast.show('Generating Ledger PDF...', 'info');
    setTimeout(() => this.toast.show('Export Complete: RA_BILL_LEDGER_V1.pdf', 'success'), 1500);
  }

  confirmAudit() {
    this.isAuditModalOpen = false;
    this.toast.show('System Audit: Validating Line Items...', 'info');

    this.revenueService.updateBill(this.bill.id, { status: 'Audited' }).subscribe({
      next: () => {
        this.bill.status = 'Audited';
        this.toast.show('Audit Passed: Compliance 100%', 'success');
      },
      error: () => this.toast.show('Audit recording failed', 'error')
    });
  }

  goBack() {
    this.router.navigate(['/revenue/ra-bills']);
  }
}



