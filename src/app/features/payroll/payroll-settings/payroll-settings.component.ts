import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PayrollService } from '../../../core/services/payroll.service';
import { CompanyPayrollConfig, SalaryComponentConfig } from '../../../core/models/payroll.config.model';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';

@Component({
   selector: 'app-payroll-settings',
   standalone: true,
   imports: [CommonModule, FormsModule, CardComponent, ButtonComponent, InputComponent, ToastComponent],
   template: `
    <app-toast></app-toast>
    <div class="space-y-5 w-full mx-auto p-4 sm:p-6 lg:p-8 font-sans" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
           <button (click)="goBack()" class="size-10 rounded-xl bg-white border border-surface-200 flex items-center justify-center text-surface-600 hover:bg-surface-50 hover:text-primary-600 transition-all shadow-sm shrink-0 cursor-pointer active:scale-95">
             <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
           </button>
           <div>
              <h1 class="text-xl font-medium text-surface-900" style="letter-spacing:-0.01em;">Payroll Configuration</h1>
              <p class="text-[12px] text-surface-400 mt-0.5">Manage company-wise payroll rules and statutory settings</p>
           </div>
        </div>
        <div class="flex items-center gap-3">
             <select [(ngModel)]="selectedCompanyId" (change)="loadConfig()" class="bg-white border border-surface-200 text-surface-900 text-sm rounded-xl focus:ring-emerald-500 focus:border-emerald-500 block w-64 p-2.5 font-medium outline-none">
                <option *ngFor="let c of payrollService.companyConfigs()" [value]="c.companyId">{{ c.companyId }}</option>
                <option *ngIf="payrollService.companyConfigs().length === 0" value="COMP-0001">COMP-0001</option>
             </select>
        </div>
      </div>

      <div *ngIf="activeConfig()" class="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <!-- Sidebar Navigation -->
        <div class="lg:col-span-1 space-y-2">
           <button (click)="activeTab.set('general')" class="w-full text-left px-5 py-3.5 rounded-xl font-medium text-[12px] tracking-wide transition-all duration-200 select-none" [ngClass]="activeTab() === 'general' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'text-surface-500 hover:bg-surface-100 hover:text-surface-900'">
             General Settings
           </button>
           <button (click)="activeTab.set('statutory')" class="w-full text-left px-5 py-3.5 rounded-xl font-medium text-[12px] tracking-wide transition-all duration-200 select-none" [ngClass]="activeTab() === 'statutory' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'text-surface-500 hover:bg-surface-100 hover:text-surface-900'">
             Statutory Components
           </button>
           <button (click)="activeTab.set('salary')" class="w-full text-left px-5 py-3.5 rounded-xl font-medium text-[12px] tracking-wide transition-all duration-200 select-none" [ngClass]="activeTab() === 'salary' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'text-surface-500 hover:bg-surface-100 hover:text-surface-900'">
             Salary Structure
           </button>
        </div>

        <!-- Content Area -->
        <div class="lg:col-span-3 space-y-6">
           
           <!-- General Settings -->
           <app-card *ngIf="activeTab() === 'general'">
              <h3 class="text-base font-medium text-surface-900 tracking-tight mb-6">General Configuration</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-2">Pay Cycle</label>
                    <select [(ngModel)]="activeConfig()!.payCycle" class="w-full bg-surface-50 border border-surface-200 rounded-lg p-3 font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none">
                       <option value="Monthly">Monthly</option>
                       <option value="Weekly">Weekly</option>
                    </select>
                 </div>
                 <div>
                    <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-2">Calculation Basis</label>
                    <select [(ngModel)]="activeConfig()!.calculationBasis" class="w-full bg-surface-50 border border-surface-200 rounded-lg p-3 font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none">
                       <option value="WorkingDays">Actual Working Days</option>
                       <option value="CalendarDays">Calendar Days</option>
                       <option value="Fixed30Days">Fixed 30 Days</option>
                    </select>
                 </div>
              </div>
           </app-card>

           <!-- Statutory Settings -->
           <app-card *ngIf="activeTab() === 'statutory'">
              <h3 class="text-base font-medium text-surface-900 tracking-tight mb-6">Statutory Compliance</h3>
              
              <div class="space-y-6">
                 <!-- PF -->
                 <div class="p-4 rounded-xl border border-surface-200 bg-surface-50/50">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                       <div class="flex items-center gap-3">
                          <input type="checkbox" [(ngModel)]="activeConfig()!.statutory.pfEnabled" class="size-5 rounded border-surface-300 text-primary-600 focus:ring-primary-500">
                          <span class="font-medium text-sm text-surface-900">Provident Fund (PF)</span>
                       </div>
                    </div>
                    <div *ngIf="activeConfig()!.statutory.pfEnabled" class="grid grid-cols-1 md:grid-cols-2 gap-4 pl-8">
                       <app-input label="Employee Rate (%)" type="number" [(ngModel)]="activeConfig()!.statutory.pfRate"></app-input>
                       <app-input label="Employer Rate (%)" type="number" [(ngModel)]="activeConfig()!.statutory.pfEmployerRate"></app-input>
                    </div>
                 </div>

                 <!-- ESI -->
                 <div class="p-4 rounded-xl border border-surface-200 bg-surface-50/50">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                       <div class="flex items-center gap-3">
                          <input type="checkbox" [(ngModel)]="activeConfig()!.statutory.esiEnabled" class="size-5 rounded border-surface-300 text-primary-600 focus:ring-primary-500">
                          <span class="font-medium text-sm text-surface-900">Employee State Insurance (ESI)</span>
                       </div>
                    </div>
                    <div *ngIf="activeConfig()!.statutory.esiEnabled" class="grid grid-cols-1 md:grid-cols-2 gap-4 pl-8">
                       <app-input label="Employee Rate (%)" type="number" [(ngModel)]="activeConfig()!.statutory.esiRate"></app-input>
                       <app-input label="Employer Rate (%)" type="number" [(ngModel)]="activeConfig()!.statutory.esiEmployerRate"></app-input>
                    </div>
                 </div>

                 <!-- PT & TDS -->
                 <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="p-4 rounded-xl border border-surface-200 bg-surface-50/50 flex items-center gap-3">
                       <input type="checkbox" [(ngModel)]="activeConfig()!.statutory.ptEnabled" class="size-5 rounded border-surface-300 text-primary-600 focus:ring-primary-500">
                       <span class="font-medium text-sm text-surface-900">Professional Tax (PT)</span>
                    </div>
                    <div class="p-4 rounded-xl border border-surface-200 bg-surface-50/50 flex items-center gap-3">
                       <input type="checkbox" [(ngModel)]="activeConfig()!.statutory.tdsEnabled" class="size-5 rounded border-surface-300 text-primary-600 focus:ring-primary-500">
                       <span class="font-medium text-sm text-surface-900">Tax Deducted at Source (TDS)</span>
                    </div>
                 </div>
              </div>
           </app-card>

           <!-- Salary Components -->
           <app-card *ngIf="activeTab() === 'salary'">
              <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6'>
                 <h3 class="text-base font-medium text-surface-900 tracking-tight">Salary Components</h3>
                 <button (click)="addComponent()" class="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-medium  tracking-wide shadow-sm hover:bg-emerald-700 active:scale-95 transition-all select-none">+ Add Component</button>
              </div>

              <div class="overflow-x-auto">
                 <table class="w-full text-left border-collapse">
                    <thead>
                       <tr class="text-[10px] tracking-wide text-surface-500 border-b border-surface-200">
                          <th class="py-3 font-medium">Component Name</th>
                          <th class="py-3 font-medium">Type</th>
                          <th class="py-3 font-medium">Calculation</th>
                          <th class="py-3 font-medium">Value</th>
                          <th class="py-3 font-medium text-right">Actions</th>
                       </tr>
                    </thead>
                    <tbody>
                       <tr *ngFor="let comp of activeConfig()!.salaryComponents; let i = index" class="border-b border-surface-50 last:border-0 transition-colors hover:bg-surface-50/30">
                          <td class="py-3 pr-4">
                             <input [(ngModel)]="comp.name" class="w-full bg-white border border-surface-200 rounded-xl px-4 py-2.5 text-[12px] font-medium text-surface-900 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none shadow-sm" placeholder="Component Name">
                          </td>
                          <td class="py-3 px-2">
                             <select [(ngModel)]="comp.type" class="w-full md:w-auto bg-white border border-surface-200 rounded-xl px-3 py-2.5 text-[11px] font-medium  tracking-wider text-surface-700 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 outline-none shadow-sm cursor-pointer appearance-none">
                                <option value="Earning">Earning</option>
                                <option value="Deduction">Deduction</option>
                             </select>
                          </td>
                          <td class="py-3 px-2">
                             <select [(ngModel)]="comp.calculationType" class="w-full md:w-auto bg-white border border-surface-200 rounded-xl px-3 py-2.5 text-[12px] font-medium text-surface-700 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 outline-none shadow-sm cursor-pointer appearance-none">
                                <option value="Percentage">Percentage</option>
                                <option value="Fixed">Fixed Amount</option>
                             </select>
                          </td>
                          <td class="py-3 px-2">
                             <div class="flex items-center justify-between gap-2 bg-white border border-surface-200 rounded-xl px-3 py-2.5 shadow-sm focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-500/10 transition-all w-full md:w-32">
                                <input type="number" [(ngModel)]="comp.percentageValue" class="w-full bg-transparent border-0 p-0 focus:ring-0 outline-none text-[12px] font-medium text-surface-900" placeholder="0">
                                <span *ngIf="comp.calculationType === 'Percentage'" class="text-surface-400 text-[12px] font-medium shrink-0">%</span>
                             </div>
                          </td>
                          <td class="py-3 text-right">
                             <button (click)="removeComponent(i)" class="size-9 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-100 hover:text-rose-600 flex items-center justify-center transition-all duration-200 active:scale-90 ml-auto shadow-sm">
                                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                             </button>
                          </td>
                       </tr>
                    </tbody>
                 </table>
              </div>
           </app-card>

           <!-- Save Actions -->
           <div class="flex justify-end pt-4">
              <button (click)="saveConfiguration()" class="w-full md:w-auto px-8 py-2.5 bg-emerald-600 text-white rounded-xl text-[10px] font-medium tracking-wide shadow-sm hover:bg-emerald-700 active:scale-95 transition-all select-none cursor-pointer">Save Configuration</button>
           </div>
        </div>
      </div>
    </div>
  `,
   styles: [`
     input[type=number]::-webkit-inner-spin-button, 
     input[type=number]::-webkit-outer-spin-button { 
        -webkit-appearance: none; 
        margin: 0; 
     }
     input[type=number] {
        -moz-appearance: textfield;
     }
   `]
})
export class PayrollSettingsComponent {
   public payrollService = inject(PayrollService);
   private toast = inject(ToastService);
   private router = inject(Router);

   goBack() {
      this.router.navigate(['/payroll']);
   }

   selectedCompanyId = 'COMP-0001'; // Default
   activeTab = signal<'general' | 'statutory' | 'salary'>('general');
   activeConfig = signal<CompanyPayrollConfig | undefined>(undefined);

   constructor() {
      this.payrollService.fetchSettings().subscribe(() => {
         this.loadConfig();
      });
   }

   loadConfig() {
      const config = this.payrollService.companyConfigs().find(c => c.companyId === this.selectedCompanyId);
      if (config) {
         this.activeConfig.set(JSON.parse(JSON.stringify(config)));
      } else {
         // Fallback with default configuration so settings panel is always visible
         this.activeConfig.set({
            companyId: this.selectedCompanyId,
            payCycle: 'Monthly',
            calculationBasis: 'WorkingDays',
            statutory: {
               pfEnabled: true,
               pfRate: 12,
               pfEmployerRate: 13,
               esiEnabled: false,
               esiRate: 0.75,
               esiEmployerRate: 3.25,
               ptEnabled: false,
               tdsEnabled: false
            },
            salaryComponents: []
         } as any);
      }
   }

   addComponent() {
      const current = this.activeConfig();
      if (current) {
         current.salaryComponents.push({
            id: `COMP-${Date.now()}`,
            name: 'New Component',
            type: 'Earning',
            calculationType: 'Fixed',
            percentageValue: 0,
            isTaxable: true,
            isStatutory: false
         });
      }
   }

   removeComponent(index: number) {
      const current = this.activeConfig();
      if (current) {
         current.salaryComponents.splice(index, 1);
      }
   }

   saveConfiguration() {
      const updated = this.activeConfig();
      if (updated) {
         this.payrollService.updateSettings(updated.companyId, updated).subscribe(res => {
            if (res.success) {
               this.toast.show('Payroll configuration saved successfully', 'success');
            } else {
               this.toast.show(res.message || 'Failed to save configuration', 'error');
            }
         });
      }
   }
}



