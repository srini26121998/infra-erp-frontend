import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PayrollService } from '../../../core/services/payroll.service';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { StepperComponent } from '../../../shared/ui/stepper/stepper.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';

@Component({
   selector: 'app-payroll-form',
   standalone: true,
   imports: [
      CommonModule,
      FormsModule,
      CardComponent,
      ButtonComponent,
      StepperComponent,
      InputComponent,
      ToastComponent
   ],
   template: `
    <app-toast></app-toast>
    <div class="w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-5 font-sans" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <button (click)="cancel()" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all active:scale-95 shrink-0">
            <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <div>
            <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">{{isEditMode ? 'Edit' : 'Configure'}} Payroll</h1>
            <p class="text-[12px] text-surface-400 mt-0.5">Guided configuration for salary processing</p>
          </div>
        </div>
      </div>

      <app-stepper 
        [steps]="formSteps" 
        [activeIndex]="currentStepIndex"
        [showButtons]="false"
        (activeIndexChange)="onStepChange($event)">
        
        <!-- Step 1: Employee & Period -->
        <div *ngIf="currentStepIndex === 0" class="space-y-6">
          <app-card>
            <div class="p-2 space-y-6">
               <h3 class="text-[10px] font-medium text-surface-900  tracking-wide border-b border-surface-100 pb-4">Identification & Pay Period</h3>
               <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <app-input label="Employee Name" [(ngModel)]="record.employeeName" placeholder="Search employee..." [required]="true"></app-input>
                  <app-input label="Employee ID" [(ngModel)]="record.employeeCode" placeholder="EMP-0000" [required]="true"></app-input>
                  <app-input label="Organization Code" [(ngModel)]="record.organizationCode" [required]="true"></app-input>
                  <app-input label="Designation" [(ngModel)]="record.designation" [required]="true"></app-input>
                  <div class="space-y-1.5">
                    <label class="text-[10px] font-medium text-surface-400  tracking-wide ml-1">Pay Month</label>
                    <select [(ngModel)]="record.month" class="w-full bg-white border border-surface-200 rounded-xl h-11 px-4 text-sm font-medium text-surface-900 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all appearance-none">
                      <option *ngFor="let m of months" [value]="m">{{m}}</option>
                    </select>
                  </div>
                  <app-input label="Pay Year" type="number" [(ngModel)]="record.year" [required]="true"></app-input>
               </div>
            </div>
          </app-card>
        </div>

        <!-- Step 2: Earnings -->
        <div *ngIf="currentStepIndex === 1" class="space-y-6">
          <app-card>
            <div class="p-2 space-y-6">
               <div class="flex items-center justify-between border-b border-surface-100 pb-4">
                  <h3 class="text-[10px] font-medium text-surface-900  tracking-wide">Earnings Components</h3>
                  <div class="text-right">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Running Gross</p>
                    <p class="text-lg font-medium text-emerald-600 font-mono tracking-tighter">{{calculateGross() | currency}}</p>
                  </div>
               </div>
               <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <app-input label="Basic Salary" type="number" [(ngModel)]="record.salary.basic"></app-input>
                  <app-input label="HRA" type="number" [(ngModel)]="record.salary.hra"></app-input>
                  <app-input label="Conveyance" type="number" [(ngModel)]="record.salary.conveyance"></app-input>
                  <app-input label="Special Allowance" type="number" [(ngModel)]="record.salary.otherAllowances"></app-input>
                  <app-input label="DA" type="number" [(ngModel)]="record.salary.da"></app-input>
                  <app-input label="Medical" type="number" [(ngModel)]="record.salary.medical"></app-input>
                  <app-input label="Incentives" type="number" [(ngModel)]="record.incentives"></app-input>
               </div>
            </div>
          </app-card>
        </div>

        <!-- Step 3: Deductions -->
        <div *ngIf="currentStepIndex === 2" class="space-y-6">
          <app-card>
            <div class="p-2 space-y-6">
               <div class="flex items-center justify-between border-b border-surface-100 pb-4">
                  <h3 class="text-[10px] font-medium text-surface-900  tracking-wide">Statutory & Loss Pay</h3>
                  <div class="text-right">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Total Deductions</p>
                    <p class="text-lg font-medium text-rose-600 font-mono tracking-tighter">{{calculateDeductions() | currency}}</p>
                  </div>
               </div>
               <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <app-input label="PF Contribution" type="number" [(ngModel)]="record.deductions.pf"></app-input>
                  <app-input label="ESI Contribution" type="number" [(ngModel)]="record.deductions.esi"></app-input>
               </div>
               <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div class="space-y-6">
                    <app-input label="LOP Amount" type="number" [(ngModel)]="record.deductions.lopAmount"></app-input>
                  </div>
                  <div class="bg-surface-50 rounded-xl p-6 border border-surface-200/50">
                    <h4 class="text-[10px] font-medium text-surface-400  tracking-wide mb-4">LOP Verification</h4>
                    <div class="flex items-center justify-between">
                       <span class="text-sm font-medium text-surface-600">Loss of Pay Days</span>
                       <div class="flex items-center gap-3">
                        <button (click)="updateLop(-0.5)" class="size-8 rounded-lg bg-white border border-surface-200 flex items-center justify-center text-surface-600 hover:bg-surface-100 transition-all">-</button>
                        <span class="text-sm font-medium text-surface-900 w-8 text-center">{{record.deductions.lopDays}}</span>
                        <button (click)="updateLop(0.5)" class="size-8 rounded-lg bg-white border border-surface-200 flex items-center justify-center text-surface-600 hover:bg-surface-100 transition-all">+</button>
                       </div>
                    </div>
                  </div>
               </div>
            </div>
          </app-card>
        </div>

        <!-- Step 4: Final Review -->
        <div *ngIf="currentStepIndex === 3" class="space-y-6">
          <div class="bg-white rounded-xl p-10 border border-surface-200 shadow-sm relative overflow-hidden border-t-4 border-t-emerald-500">
             <!-- Modern subtle ambient background elements -->
             <div class="absolute -top-24 -right-24 size-80 bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none"></div>
             <div class="absolute -bottom-24 -left-24 size-80 bg-primary-500/5 blur-[120px] rounded-full pointer-events-none"></div>
             
             <div class="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
                <div class="space-y-6 flex-1">
                   <div>
                      <p class="text-[10px] font-medium text-surface-400  tracking-[0.3em] mb-2 leading-none">Net Disbursable Fund</p>
                      <h2 class="text-6xl font-medium text-surface-900 tracking-tighter tabular-nums">{{calculateNet() | currency}}</h2>
                   </div>
                   <div class="flex flex-wrap gap-4">
                      <div class="bg-surface-50 border border-surface-100 rounded-xl px-6 py-4 transition-all hover:shadow-sm">
                         <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Gross Salary</p>
                         <p class="text-lg font-medium text-emerald-600 tracking-tight">{{calculateGross() | currency}}</p>
                      </div>
                      <div class="bg-surface-50 border border-surface-100 rounded-xl px-6 py-4 transition-all hover:shadow-sm">
                         <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Deductions</p>
                         <p class="text-lg font-medium text-rose-500 tracking-tight">{{calculateDeductions() | currency}}</p>
                      </div>
                   </div>
                </div>

                <div class="w-full md:w-80 space-y-5">
                   <div class="bg-surface-50/50 border border-surface-100 rounded-xl p-6 shadow-sm">
                      <h4 class="text-[10px] font-medium text-surface-900  tracking-wide mb-4 border-b border-surface-100 pb-2">Payroll Intelligence context</h4>
                      <ul class="space-y-3">
                         <li class="flex items-center gap-3">
                            <div class="size-1.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10"></div>
                            <span class="text-[11px] font-medium text-surface-700  tracking-wider">Cycle: {{record.month}} {{record.year}}</span>
                         </li>
                         <li class="flex items-center gap-3">
                            <div class="size-1.5 rounded-full bg-surface-300"></div>
                            <span class="text-[11px] font-medium text-surface-600 truncate">Employee: {{record.employeeName}}</span>
                         </li>
                         <li class="flex items-center gap-3">
                            <div class="size-1.5 rounded-full bg-surface-300"></div>
                            <span class="text-[11px] font-medium text-surface-600  tracking-wider">Payable Days: Verified</span>
                         </li>
                      </ul>
                   </div>
                   <div class="space-y-2">
                       <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1 ml-1">Execution Mode</label>
                       <div class="relative">
                         <select [(ngModel)]="record.status" name="status" class="w-full bg-white border border-surface-200 rounded-xl h-12 px-4 text-xs font-medium  tracking-wide text-surface-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-300 appearance-none transition-all shadow-sm cursor-pointer pr-10">
                           <option value="Draft" class="bg-white font-medium">Draft</option>
                           <option value="Pending" class="bg-white font-medium">Pending</option>
                           <option value="Paid" class="bg-white font-medium">Paid</option>
                         </select>
                         <div class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-surface-400">
                           <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg>
                         </div>
                       </div>
                   </div>
                </div>
             </div>
          </div>
        </div>

        <!-- Footer Navigation -->
        <div footer class="flex justify-between items-center w-full pt-8 border-t border-surface-100">
          <app-button 
            variant="secondary" 
            (onClick)="prevStep()"
            [disabled]="currentStepIndex === 0">
            Back
          </app-button>
          
           <div class="flex gap-3">
              <app-button 
                 variant="secondary" 
                 (onClick)="cancel()">
                 Discard
              </app-button>
              <button 
                 *ngIf="currentStepIndex < formSteps.length - 1"
                 (click)="nextStep()"
                 class="px-6 py-2 rounded-xl text-[10px] font-medium  tracking-wide transition-all duration-300 bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 active:scale-95 select-none cursor-pointer">
                 Continue
              </button>
              <button 
                 *ngIf="currentStepIndex === formSteps.length - 1"
                 (click)="save()"
                 class="px-6 py-2 rounded-xl text-[10px] font-medium  tracking-wide transition-all duration-300 bg-gradient-primary text-white shadow-sm hover:shadow-md hover:brightness-105 active:scale-95 select-none cursor-pointer">
                 {{isEditMode ? 'Update Record' : 'Generate Payroll'}}
              </button>
           </div>
        </div>
      </app-stepper>
    </div>
  `,
   styles: [`
    :host { display: block; }
  `]
})
export class PayrollFormComponent implements OnInit {
   private route = inject(ActivatedRoute);
   private router = inject(Router);
   private payrollService = inject(PayrollService);
   private toast = inject(ToastService);

   isEditMode = false;
   currentStepIndex = 0;

   formSteps = [
      { label: 'Identity', description: 'Employee info', isValid: true },
      { label: 'Earnings', description: 'Gross setup', isValid: true },
      { label: 'Deductions', description: 'Adjustments', isValid: true },
      { label: 'Finalize', description: 'Review & Post', isValid: true }
   ];

   months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

   record: any = {
      id: `PAY-GEN-${Date.now()}`,
      employeeName: '',
      employeeId: '',
      employeeCode: '',
      organizationCode: 'COMP-0001',
      designation: '',
      month: 'February',
      year: 2026,
      salary: {
         basic: 0,
         hra: 0,
         conveyance: 0,
         da: 0,
         medical: 0,
         otherAllowances: 0,
         grossSalary: 0
      },
      deductions: {
         pf: 0,
         esi: 0,
         lopDays: 0,
         lopAmount: 0,
         totalDeductions: 0
      },
      incentives: 0,
      netSalary: 0,
      status: 'Draft'
   };

   ngOnInit() {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
         this.isEditMode = true;
         this.payrollService.getPayrollById(id).subscribe(res => {
            if (res.success && res.data) {
               this.record = JSON.parse(JSON.stringify(res.data));
               if (!this.record.salary) this.record.salary = {};
               if (!this.record.deductions) this.record.deductions = {};
            }
         });
      }
   }

   onStepChange(index: number) {
      this.currentStepIndex = index;
   }

   nextStep() {
      // Validate current step before allowing progression
      if (!this.validateStep(this.currentStepIndex)) return;
      if (this.currentStepIndex < this.formSteps.length - 1) {
         this.currentStepIndex++;
      }
   }

   validateStep(index: number): boolean {
      switch (index) {
         case 0:
            // Identity step: employeeName, employeeCode, organizationCode, designation required
            if (!this.record.employeeName || !this.record.employeeName.trim()) {
               this.toast.show('Please enter employee name', 'error');
               return false;
            }
            if (!this.record.employeeCode || !this.record.employeeCode.trim()) {
               this.toast.show('Please enter employee ID', 'error');
               return false;
            }
            if (!this.record.organizationCode || !this.record.organizationCode.trim()) {
               this.toast.show('Please enter organization code', 'error');
               return false;
            }
            if (!this.record.designation || !this.record.designation.trim()) {
               this.toast.show('Please enter designation', 'error');
               return false;
            }
            return true;
         default:
            return true;
      }
   }

   prevStep() {
      if (this.currentStepIndex > 0) {
         this.currentStepIndex--;
      }
   }

   updateLop(val: number) {
      this.record.deductions.lopDays = Math.max(0, (this.record.deductions.lopDays || 0) + val);
   }

   calculateGross(): number {
      const s = this.record.salary;
      const gross = (Number(s.basic) || 0) + (Number(s.hra) || 0) + (Number(s.conveyance) || 0) + (Number(s.da) || 0) + (Number(s.medical) || 0) + (Number(s.otherAllowances) || 0) + (Number(this.record.incentives) || 0);
      this.record.salary.grossSalary = gross;
      return gross;
   }

   calculateDeductions(): number {
      const d = this.record.deductions;
      const total = (Number(d.pf) || 0) + (Number(d.esi) || 0) + (Number(d.lopAmount) || 0);
      this.record.deductions.totalDeductions = total;
      return total;
   }

   calculateNet(): number {
      const net = this.calculateGross() - this.calculateDeductions();
      this.record.netSalary = net;
      return net;
   }

   cancel() {
      this.router.navigate(['/payroll']);
   }

   save() {
      // Final Calculation before save
      this.calculateNet();

      const obs = this.isEditMode
         ? this.payrollService.updatePayroll(this.record.id, this.record)
         : this.payrollService.createPayroll(this.record);

      obs.subscribe({
         next: (res) => {
            if (res.success) {
               this.toast.show(
                  this.isEditMode ? 'Payroll record updated successfully' : 'New payroll generated and saved',
                  'success'
               );
               setTimeout(() => this.router.navigate(['/payroll']), 1500);
            } else {
               this.toast.show(res.message || 'Operation failed', 'error');
            }
         },
         error: (err) => {
            this.toast.show(err?.error?.message || 'Server error occurred', 'error');
         }
      });
   }
}



