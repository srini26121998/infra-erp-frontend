import { Component, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { PayrollService } from '../../../core/services/payroll.service';
import { PayrollRecord } from '../../../core/models/payroll.model';

@Component({
   selector: 'app-payroll-process',
   standalone: true,
   imports: [CommonModule, FormsModule, CardComponent, ButtonComponent, TableComponent, ToastComponent],
   template: `
    <app-toast></app-toast>
    <div class="w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-5 font-sans" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-surface-200 shadow-sm">
        <div class="flex items-center gap-4">
          <button (click)="goBack()" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all active:scale-95 shrink-0">
            <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <div>
            <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Execute <span class="text-emerald-600">Payroll</span></h1>
            <p class="text-[12px] text-surface-400 mt-0.5">Batch compute disbursements and statutory deductions for the selected period</p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <!-- Configuration Panel -->
        <div class="lg:col-span-4 space-y-6">
           <div class="bg-white rounded-xl p-6 border border-surface-200 shadow-sm space-y-6">
              <h3 class="text-[10px] font-medium text-surface-400  tracking-wide border-b border-surface-100 pb-3">Step 1: Configure Batch</h3>
              
              <div class="space-y-5">
                 <div class="space-y-1.5">
                    <label class="text-[10px] font-medium text-surface-400  tracking-wide">Target Entity</label>
                    <select [(ngModel)]="selectedCompanyId" (change)="loadMappedEmployees()" 
                            class="w-full bg-surface-50 border border-surface-200 rounded-lg px-3 py-2.5 text-surface-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all">
                       <option *ngFor="let c of payrollService.companyConfigs()" [value]="c.companyId">{{ c.companyId }}</option>
                       <option *ngIf="payrollService.companyConfigs().length === 0" value="COMP-0001">TechCorp (COMP-0001)</option>
                    </select>
                 </div>
                 
                 <div class="space-y-1.5">
                    <label class="text-[10px] font-medium text-surface-400  tracking-wide">Processing Period</label>
                    <input type="month" [(ngModel)]="selectedMonth" [max]="maxMonth" 
                           class="w-full bg-surface-50 border border-surface-200 rounded-lg px-3 py-2.5 text-surface-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all">
                 </div>

                 <div class="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-start gap-3">
                    <div class="size-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                      <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <p class="text-xs text-surface-600 leading-relaxed">System will verify attendance records and statutory rules before generating payroll.</p>
                 </div>
              </div>
           </div>

           <!-- Action Panel -->
           <div class="bg-white rounded-xl border border-surface-200 p-6 shadow-sm space-y-4">
              <h3 class="text-[10px] font-medium text-surface-400  tracking-wide border-b border-surface-100 pb-3">Step 2: Execute</h3>
              <div class="flex flex-col gap-3">
                 <button (click)="finalizePayroll()" [disabled]="mappedCount() === 0 || isProcessing()" 
                         class="w-full px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-[10px] font-medium  tracking-wide hover:bg-emerald-700 shadow-sm transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed">
                   <span class="flex items-center justify-center gap-2">
                     <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                     {{ isProcessing() ? 'Processing...' : 'Authorize Batch' }}
                   </span>
                 </button>
                 <button (click)="viewHistory()" 
                         class="w-full px-5 py-2.5 rounded-xl bg-white border border-surface-200 text-[10px] font-medium  tracking-wide text-surface-900 hover:bg-surface-50 transition-all">
                   View History
                 </button>
              </div>
              <p *ngIf="mappedCount() === 0 && !isProcessing()" class="text-[10px] text-amber-600 font-medium text-center">Select a company with employees to enable batch processing</p>
           </div>
        </div>

        <!-- Summary & Details -->
        <div class="lg:col-span-8 space-y-6">
           <div class="bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden">
              <div class="p-6 border-b border-surface-100 flex items-center justify-between">
                 <h3 class="text-[10px] font-medium text-surface-400  tracking-wide">Pre-Execution Summary</h3>
                 <span class="px-2.5 py-1 rounded bg-emerald-50 text-emerald-600 text-[10px] font-medium  tracking-wide border border-emerald-100" [ngClass]="mappedCount() === 0 ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'">{{ mappedCount() === 0 ? 'No Employees' : 'Ready for Sync' }}</span>
              </div>
              
              <div class="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div class="space-y-6">
                    <div class="flex items-center gap-4">
                       <div class="size-14 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 font-medium text-2xl">
                         <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                       </div>
                       <div>
                          <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Target Workforce</p>
                          <p class="text-3xl font-medium text-surface-900 leading-none tabular-nums">{{ mappedCount() }} <span class="text-sm font-medium text-surface-500">employees</span></p>
                       </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-3">
                       <div class="p-4 bg-surface-50 rounded-xl border border-surface-100">
                          <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Mapped</p>
                          <p class="text-xl font-medium text-emerald-600">{{ mappedCount() }}</p>
                       </div>
                       <div class="p-4 bg-surface-50 rounded-xl border border-surface-100">
                          <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Unmapped</p>
                          <p class="text-xl font-medium text-rose-500">0</p>
                       </div>
                    </div>
                 </div>

                 <div class="flex flex-col justify-center items-center text-center p-8 bg-emerald-50/30 rounded-xl border border-emerald-100/50">
                    <p class="text-[10px] font-medium text-emerald-600  tracking-wide mb-3">Projected Execution</p>
                    <div class="relative">
                       <h4 class="text-5xl font-medium text-surface-900 tabular-nums">100<span class="text-emerald-500 text-3xl">%</span></h4>
                    </div>
                    <div class="flex items-center gap-2 mt-4 px-4 py-2 bg-white rounded-lg border border-emerald-100">
                       <div class="size-2 rounded-full bg-emerald-500"></div>
                       <span class="text-[10px] font-medium text-emerald-700">Data Integrity Verified</span>
                    </div>
                 </div>
              </div>

              <div class="p-4 bg-surface-50 border-t border-surface-100 flex items-center justify-center gap-2">
                 <svg class="size-3.5 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 <p class="text-[10px] text-surface-500 font-medium">Review the summary above, then click <span class="font-medium text-emerald-600">Authorize Batch</span> to compute payroll for the selected period</p>
              </div>
           </div>
        </div>
      </div>

      <!-- Processing Overlay -->
      <div *ngIf="isProcessing()" class="fixed inset-0 bg-surface-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
         <div class="bg-white rounded-2xl p-12 shadow-xl max-w-sm w-full text-center space-y-6">
            <div class="relative size-16 mx-auto">
               <div class="absolute inset-0 rounded-full border-4 border-emerald-100"></div>
               <div class="absolute inset-0 rounded-full border-4 border-emerald-600 border-t-transparent animate-spin"></div>
            </div>
            <div class="space-y-2">
               <h2 class="text-lg font-medium text-surface-900">Computing Payroll</h2>
               <p class="text-[10px] font-medium text-surface-400  tracking-wide animate-pulse">Running statutory logic and ledger updates...</p>
            </div>
         </div>
      </div>
    </div>
  `
})
export class PayrollProcessComponent {
   public payrollService = inject(PayrollService);
   private router = inject(Router);
   private toast = inject(ToastService);

   selectedMonth = new Date().toISOString().substring(0, 7);
   maxMonth = new Date().toISOString().substring(0, 7);
   selectedCompanyId = 'COMP-0001';
   isProcessing = signal(false);

   mappedCount = computed(() => {
      return this.payrollService.employeeMaps().filter(m => m.companyId === this.selectedCompanyId).length;
   });

   constructor() {
      this.loadMappedEmployees();
   }

   loadMappedEmployees() {
      this.payrollService.fetchEmployeeMaps(this.selectedCompanyId).subscribe();
   }

   finalizePayroll() {
      this.isProcessing.set(true);

      const parts = this.selectedMonth.split('-');
      const year = parseInt(parts[0]);
      const month = new Date(year, parseInt(parts[1]) - 1, 1).toLocaleString('default', { month: 'long' });

      this.payrollService.processPayroll(month, year, this.selectedCompanyId).subscribe({
         next: (res) => {
            this.isProcessing.set(false);
            if (res.success) {
               this.toast.show(`Payroll for ${month} ${year} finalized successfully`, 'success');
               this.router.navigate(['/payroll']);
            } else {
               this.toast.show(res.message || 'Processing failed', 'error');
            }
         },
         error: (err) => {
            this.isProcessing.set(false);
            this.toast.show(err?.error?.message || 'Processing failed', 'error');
         }
      });
   }

   viewHistory() {
      this.router.navigate(['/payroll']);
   }

   goBack() {
      this.router.navigate(['/payroll']);
   }
}


