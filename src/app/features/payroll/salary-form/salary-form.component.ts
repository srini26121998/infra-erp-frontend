import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { StepperComponent, Step } from '../../../shared/ui/stepper/stepper.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { PayrollService } from '../../../core/services/payroll.service';
import { PayrollRecord } from '../../../core/models/payroll.model';

@Component({
   selector: 'app-salary-form',
   standalone: true,
   imports: [
      CommonModule,
      FormsModule,
      RouterModule,
      StepperComponent,
      InputComponent,
      ToastComponent
   ],
   template: `
    <app-toast></app-toast>
    <div *ngIf="record" class="w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-5 font-sans" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- Header -->
      <div class="flex items-center gap-4">
        <button (click)="goBack()" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all active:scale-95 shrink-0">
          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Salary Configuration</h1>
          <p class="text-[12px] text-surface-400 mt-0.5">{{record.employeeName}} ({{record.employeeId}})</p>
        </div>
      </div>

      <app-stepper [steps]="steps" [(activeIndex)]="currentStepIndex" (complete)="save()">
        
        <!-- Step 1: Earnings -->
        <div *ngIf="currentStepIndex === 0" class="space-y-4">
           <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <app-input label="Basic Salary" type="number" [(ngModel)]="record.salary.basic" name="basic" (ngModelChange)="recalculate()"></app-input>
              <app-input label="HRA" type="number" [(ngModel)]="record.salary.hra" name="hra" (ngModelChange)="recalculate()"></app-input>
              <app-input label="Conveyance" type="number" [(ngModel)]="record.salary.conveyance" name="conveyance" (ngModelChange)="recalculate()"></app-input>
              <app-input label="Medical Allowance" type="number" [(ngModel)]="record.salary.medical" name="medical" (ngModelChange)="recalculate()"></app-input>
              <app-input label="Other Allowances" type="number" [(ngModel)]="record.salary.otherAllowances" name="other" (ngModelChange)="recalculate()"></app-input>
              
              <div class="p-4 bg-white rounded-xl border border-surface-200 col-span-2 shadow-sm">
                 <div class="flex items-center justify-between">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide">Total Gross Earnings</span>
                    <span class="text-xl font-medium text-surface-900">{{record.salary.grossSalary | currency}}</span>
                 </div>
              </div>
           </div>
        </div>

        <!-- Step 2: Deductions -->
        <div *ngIf="currentStepIndex === 1" class="space-y-4">
           <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <app-input label="PF (Employee)" type="number" [(ngModel)]="record.deductions.pf" name="pf" (ngModelChange)="recalculate()"></app-input>
              <app-input label="ESI" type="number" [(ngModel)]="record.deductions.esi" name="esi" (ngModelChange)="recalculate()"></app-input>
              <app-input label="LOP Days" type="number" [(ngModel)]="record.deductions.lopDays" name="lopDays" (ngModelChange)="recalculate()"></app-input>
              <app-input label="LOP Amount" type="number" [(ngModel)]="record.deductions.lopAmount" name="lopAmount" (ngModelChange)="recalculate()" [disabled]="true"></app-input>
              
              <div class="p-4 bg-white rounded-xl border border-rose-100 col-span-2 shadow-sm">
                 <div class="flex items-center justify-between">
                    <span class="text-[10px] font-medium text-rose-400  tracking-wide">Total Monthly Deductions</span>
                    <span class="text-xl font-medium text-rose-600">{{record.deductions.totalDeductions | currency}}</span>
                 </div>
              </div>
           </div>
        </div>

        <!-- Step 3: Final Computation -->
        <div *ngIf="currentStepIndex === 2" class="space-y-6">
           <div class="bg-white rounded-xl border border-surface-200 p-8 shadow-sm relative overflow-hidden">
               <div class="relative z-10 space-y-4 text-center">
                  <p class="text-surface-400 text-[10px] font-medium  tracking-wide">Net Payable Salary</p>
                  <h2 class="text-4xl font-medium text-emerald-600 tracking-tight">{{record.netSalary | currency}}</h2>
                  
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-surface-100">
                     <div class="text-center">
                        <p class="text-[10px] font-medium  tracking-wide text-surface-400">Gross</p>
                        <p class="text-sm font-medium text-surface-900">{{record.salary.grossSalary | currency}}</p>
                     </div>
                     <div class="text-center">
                        <p class="text-[10px] font-medium  tracking-wide text-surface-400">Deductions</p>
                        <p class="text-sm font-medium text-rose-500">- {{record.deductions.totalDeductions | currency}}</p>
                     </div>
                  </div>
               </div>
           </div>

           <div class="space-y-2">
              <label class="text-[10px] font-medium text-surface-400  tracking-wide">Payroll Status</label>
              <select [(ngModel)]="record.status" name="status" class="w-full h-10 bg-white border border-surface-200 rounded-xl px-4 text-sm font-medium outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all">
                 <option value="Draft">Draft</option>
                 <option value="Processed">Processed</option>
                 <option value="Paid">Paid</option>
              </select>
           </div>
        </div>

      </app-stepper>
    </div>
  `
})
export class SalaryFormComponent implements OnInit {
   private route = inject(ActivatedRoute);
   private router = inject(Router);
   private toast = inject(ToastService);
   private payrollService = inject(PayrollService);

   record: PayrollRecord | null = null;
   currentStepIndex = 0;

   steps: Step[] = [
      { label: 'Earnings', description: 'Monthly income components', isValid: true },
      { label: 'Deductions', description: 'Statutory and other cuts', isValid: true },
      { label: 'Review', description: 'Final net computation', isValid: true }
   ];

   ngOnInit() {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
         this.payrollService.getPayrollById(id).subscribe(res => {
            if (res.success && res.data) {
               this.record = JSON.parse(JSON.stringify(res.data)); // Deep clone
               this.recalculate();
            }
         });
      }
   }

   recalculate() {
      if (!this.record) return;
      const s = this.record.salary;
      const d = this.record.deductions;

      // Recalculate Gross
      s.grossSalary = Number(s.basic || 0) + Number(s.hra || 0) + Number(s.conveyance || 0) + Number(s.medical || 0) + Number(s.otherAllowances || 0);

      // Recalculate LOP Amount (Assuming 30 days month for mock logic)
      const perDaySalary = s.grossSalary / 30;
      d.lopAmount = Number(d.lopDays || 0) * perDaySalary;

      // Total Deductions
      d.totalDeductions = Number(d.pf || 0) + Number(d.esi || 0) + d.lopAmount;

      // Net Salary
      this.record.netSalary = s.grossSalary - d.totalDeductions;
   }

   goBack() {
      this.router.navigate(['/payroll/salary-structure']);
   }

   save() {
      if (!this.record) return;
      this.payrollService.updatePayroll(this.record.id, this.record).subscribe(res => {
         if (res.success) {
            this.toast.show('Salary structure updated successfully', 'success');
            this.goBack();
         } else {
            this.toast.show(res.message || 'Failed to update salary structure', 'error');
         }
      });
   }
}


