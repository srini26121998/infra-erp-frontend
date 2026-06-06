import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PayrollService } from '../../../core/services/payroll.service';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';

@Component({
  selector: 'app-payroll-detail',
  standalone: true,
  imports: [CommonModule, ModalComponent, ToastComponent],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-5">
        
        <!-- Header -->
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-xl border border-surface-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300">
          <div class="flex items-center gap-4">
            <button (click)="goBack()" 
              class="size-10 rounded-xl border border-surface-200 flex items-center justify-center hover:bg-surface-50 transition-colors">
              <svg class="size-5 text-surface-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <div>
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Payroll Details</h1>
              <p class="text-[12px] text-surface-400 mt-0.5">ID: {{record?.id}}</p>
            </div>
          </div>
          
          <div class="flex items-center gap-3 w-full md:w-auto">
            <span [class]="getStatusClass()" class="px-3 py-1.5 rounded-xl text-[10px] font-medium  tracking-wide border">
              {{record?.status}}
            </span>
            <div class="h-8 w-px bg-surface-100 mx-2 hidden md:block"></div>
            <button (click)="editRecord()" class="px-3 py-1.5 bg-white border border-surface-200 hover:border-surface-200 rounded-xl text-[10px] font-medium  text-surface-900 transition-all">Edit</button>
            <button (click)="promptDelete()" class="px-3 py-1.5 bg-white border border-surface-200 hover:border-surface-200 rounded-xl text-[10px] font-medium  text-surface-900 transition-all">Delete</button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          
          <!-- Employee Info -->
          <!-- Employee Info -->
          <div class="lg:col-span-2 bg-white rounded-xl p-6 md:p-8 space-y-6 border border-surface-200 shadow-sm">
            <div class="flex items-center gap-6">
              <div class="size-16 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-2xl font-medium text-emerald-600  shrink-0">
                {{record?.employeeName?.substring(0,1)}}
              </div>
              <div class="space-y-1">
                <h2 class="text-[1.2em] font-medium text-surface-900 tracking-tight  leading-none">{{record?.employeeName}}</h2>
                <div class="flex items-center gap-3 text-[10px] font-medium text-surface-400  tracking-wide">
                  <span>{{record?.designation}}</span>
                  <span class="size-1 rounded-full bg-surface-200"></span>
                  <span class="text-emerald-600">{{record?.organizationCode}}</span>
                  <span class="size-1 rounded-full bg-surface-200"></span>
                  <span>{{record?.employeeCode}}</span>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 pt-6 border-t border-surface-100">
              <div>
                <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Pay Month</p>
                <p class="text-sm font-medium text-surface-900">{{record?.month}}</p>
              </div>
              <div>
                <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Pay Year</p>
                <p class="text-sm font-medium text-surface-900">{{record?.year}}</p>
              </div>
              <div>
                <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Payable Days</p>
                <p class="text-sm font-medium text-emerald-600">{{record?.attendance?.payableDays}} / {{record?.attendance?.totalWorkingDays}}</p>
              </div>
              <div>
                <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Processed Date</p>
                <p class="text-sm font-medium text-surface-900">{{record?.processedDate | date:'mediumDate'}}</p>
              </div>
            </div>
          </div>

          <!-- Net Pay Summary -->
          <!-- Net Pay Summary -->
          <div class="bg-white rounded-xl p-6 md:p-8 space-y-6 border border-surface-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300 flex flex-col justify-between">
            <div class="space-y-2">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide">Net Salary Amount</p>
              <h3 class="text-4xl font-medium text-surface-900 tracking-tighter">{{record?.netSalary | currency}}</h3>
            </div>
            <div class="pt-6 border-t border-surface-100 mt-6">
              <button (click)="downloadPayslip()" class="w-full px-5 py-2.5 bg-white border border-surface-200 hover:border-surface-200 rounded-xl text-[10px] font-medium  text-surface-900 transition-all flex items-center justify-center gap-2">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Generate Payslip
              </button>
            </div>
          </div>

          <!-- Earnings -->
          <!-- Earnings -->
          <div class="bg-white rounded-xl p-6 md:p-8 space-y-6 border border-surface-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300">
            <h4 class="text-[10px] font-medium text-surface-400  tracking-wide border-b border-surface-100 pb-4">Earnings Breakdown</h4>
            <div class="space-y-4">
              <div class="flex justify-between items-center text-xs">
                <span class="font-medium text-surface-400  tracking-wide">Basic Salary</span>
                <span class="font-medium text-surface-900">{{record?.salary?.basic | currency}}</span>
              </div>
              <div class="flex justify-between items-center text-xs">
                <span class="font-medium text-surface-400  tracking-wide">HRA</span>
                <span class="font-medium text-surface-900">{{record?.salary?.hra | currency}}</span>
              </div>
              <div class="flex justify-between items-center text-xs">
                <span class="font-medium text-surface-400  tracking-wide">Conveyance</span>
                <span class="font-medium text-surface-900">{{record?.salary?.conveyance | currency}}</span>
              </div>
              <div class="flex justify-between items-center text-xs">
                <span class="font-medium text-surface-400  tracking-wide">Other Allowances</span>
                <span class="font-medium text-surface-900">{{record?.salary?.otherAllowances | currency}}</span>
              </div>
              <div class="pt-4 border-t border-surface-100 flex justify-between items-center">
                <span class="text-[10px] font-medium text-emerald-600  tracking-wide">Gross Total</span>
                <span class="text-lg font-medium text-surface-900">{{record?.salary?.grossSalary | currency}}</span>
              </div>
            </div>
          </div>

          <!-- Deductions -->
          <!-- Deductions -->
          <div class="bg-white rounded-xl p-6 md:p-8 space-y-6 border border-surface-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300">
            <h4 class="text-[10px] font-medium text-surface-400  tracking-wide border-b border-surface-100 pb-4">Deductions</h4>
            <div class="space-y-4">
              <div class="flex justify-between items-center text-xs">
                <span class="font-medium text-surface-400  tracking-wide">Provident Fund (PF)</span>
                <span class="font-medium text-rose-500">-{{record?.deductions?.pf | currency}}</span>
              </div>
              <div class="flex justify-between items-center text-xs">
                <span class="font-medium text-surface-400  tracking-wide">ESI</span>
                <span class="font-medium text-rose-500">-{{record?.deductions?.esi | currency}}</span>
              </div>
              <div class="flex justify-between items-center text-xs">
                <span class="font-medium text-surface-400  tracking-wide">Loss of Pay (LOP)</span>
                <span class="font-medium text-rose-500">-{{record?.deductions?.lopAmount | currency}}</span>
              </div>
              <div class="pt-4 border-t border-surface-100 flex justify-between items-center">
                <span class="text-[10px] font-medium text-rose-600  tracking-wide">Total Deductions</span>
                <span class="text-lg font-medium text-rose-600">{{record?.deductions?.totalDeductions | currency}}</span>
              </div>
            </div>
          </div>

          <!-- Attendance Info -->
          <!-- Attendance Info -->
          <div class="bg-white rounded-xl p-6 md:p-8 space-y-6 border border-surface-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300 col-span-1 lg:col-span-3">
            <h4 class="text-[10px] font-medium text-surface-400  tracking-wide border-b border-surface-100 pb-4">Attendance Summary</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="bg-surface-50 p-4 rounded-xl border border-surface-200 text-center">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Present</p>
                <p class="text-xl font-medium text-surface-900">{{record?.attendance?.present}}</p>
              </div>
              <div class="bg-surface-50 p-4 rounded-xl border border-surface-200 text-center">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">WFH</p>
                <p class="text-xl font-medium text-surface-900">{{record?.attendance?.wfh}}</p>
              </div>
              <div class="bg-surface-50 p-4 rounded-xl border border-surface-200 text-center">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Absent</p>
                <p class="text-xl font-medium text-rose-600">{{record?.attendance?.absent}}</p>
              </div>
              <div class="bg-surface-50 p-4 rounded-xl border border-surface-200 text-center">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">LOP Days</p>
                <p class="text-xl font-medium text-rose-600">{{record?.deductions?.lopDays}}</p>
              </div>
            </div>
          </div>

        </div>

      </div>

      <!-- Delete Modal -->
      <app-modal [isOpen]="isDeleteModalOpen" title="Delete Record" (closeEvent)="closeDeleteModal()">
        <div class="p-8 text-center space-y-6">
          <div class="size-16 rounded-full bg-rose-50 flex items-center justify-center mx-auto text-rose-500 shadow-sm border border-rose-200">
            <svg class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </div>
          <div class="space-y-2">
            <h4 class="text-xl font-medium text-surface-900">Confirm Deletion</h4>
            <p class="text-sm text-surface-500">Are you sure you want to permanently delete the payroll record for <span class="text-rose-600 font-medium">{{record?.employeeName}}</span>? This action cannot be undone.</p>
          </div>
        </div>
        <div footer class="flex justify-center gap-3 w-full p-6 border-t border-surface-100 bg-surface-50">
          <button (click)="closeDeleteModal()" class="flex-1 px-4 py-2 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  tracking-wide text-surface-900 hover:bg-surface-50 transition-all">Cancel</button>
          <button (click)="confirmDelete()" class="flex-1 px-4 py-2 bg-rose-600 text-white rounded-xl text-[10px] font-medium  tracking-wide hover:bg-rose-700 transition-all">Delete Record</button>
        </div>
      </app-modal>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class PayrollDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private payrollService = inject(PayrollService);
  private toast = inject(ToastService);

  record: any;
  isDeleteModalOpen = false;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.payrollService.getPayrollById(id).subscribe(res => {
        if (res.success) {
          this.record = res.data;
        } else {
          this.toast.show('Record not found', 'error');
          this.goBack();
        }
      });
    }
  }

  goBack() { this.router.navigate(['/payroll']); }
  editRecord() { this.router.navigate(['/payroll/edit', this.record.id]); }
  downloadPayslip() { this.router.navigate(['/payroll/payslip', this.record.id]); }

  promptDelete() { this.isDeleteModalOpen = true; }
  closeDeleteModal() { this.isDeleteModalOpen = false; }

  confirmDelete() {
    if (this.record) {
      this.payrollService.deletePayroll(this.record.id).subscribe(res => {
        if (res.success) {
          this.toast.show('Payroll record deleted successfully', 'success');
          this.isDeleteModalOpen = false;
          this.router.navigate(['/payroll']);
        } else {
          this.toast.show(res.message || 'Failed to delete record', 'error');
        }
      });
    }
  }

  getStatusClass() {
    const s = this.record?.status?.toLowerCase();
    if (s === 'paid') return 'text-emerald-600 border-emerald-100 bg-emerald-50';
    if (s === 'draft') return 'text-surface-400 border-surface-100 bg-surface-50';
    return 'text-amber-600 border-amber-100 bg-amber-50';
  }
}




