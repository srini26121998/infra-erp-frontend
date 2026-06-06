import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { PayrollService } from '../../../core/services/payroll.service';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-payroll-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    ModalComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-1">
        <div>
           <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">Payroll <span class="text-emerald-600">Ledger</span></h1>
           <div class="flex items-center gap-2 mt-1">
              <span class="text-[0.9em] text-surface-500 font-medium tracking-tight">Audit Hive</span>
              <span class="text-[10px] text-surface-300">|</span>
              <select 
                [ngModel]="selectedCompany()" 
                (ngModelChange)="selectedCompany.set($event)"
                class="bg-transparent border-b border-surface-200 px-0.5 py-0 font-medium text-emerald-600 outline-none focus:border-emerald-500 cursor-pointer transition-colors text-[11px]">
                <option *ngFor="let config of payrollService.companyConfigs()" [value]="config.companyId">
                   {{config.companyId}}
                </option>
                <option *ngIf="payrollService.companyConfigs().length === 0" value="COMP-0001">TechCorp (COMP-0001)</option>
              </select>
           </div>
        </div>
        
         <!-- Controls -->
         <div class="flex flex-wrap items-center gap-2">
            <button (click)="goToProcess()" class="flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-medium  transition-all duration-200 shadow-sm bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-md hover:brightness-105 active:scale-[0.98]">
               <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
               Process Payroll
            </button>
            <button (click)="goToSettings()" class="flex items-center gap-2 px-4 py-2 bg-surface-50 text-surface-600 rounded-xl border border-surface-200 hover:bg-white hover:border-primary-500 hover:text-primary-600 transition-all text-[11px] font-medium  tracking-tight shadow-sm">
               <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
               Settings
            </button>
            <button (click)="openAddModal()" class="flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-medium  transition-all duration-200 shadow-sm bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-md hover:brightness-105 active:scale-[0.98]">
               <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
               Add Payroll
            </button>
         </div>
      </div>
 
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer bg-white border-surface-200">
            <div class="flex justify-between items-start">
              <div class="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                 <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
              </div>
              <span class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">Workforce</span>
            </div>
            <div class="mt-4">
              <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{filteredPayrolls().length}}</p>
              <p class="text-xs font-medium text-surface-500  mt-2">Active Employees</p>
            </div>
        </div>

        <div class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer bg-white border-surface-200">
            <div class="flex justify-between items-start">
              <div class="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                 <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
              </div>
              <span class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">Gross Exp</span>
            </div>
            <div class="mt-4">
              <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{totalGross() | currency}}</p>
              <p class="text-xs font-medium text-surface-500  mt-2">Total Compensation</p>
            </div>
        </div>

        <div class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer bg-white border-surface-200">
            <div class="flex justify-between items-start">
              <div class="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                 <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <span class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">Net Dist</span>
            </div>
            <div class="mt-4">
              <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{totalNet() | currency}}</p>
              <p class="text-xs font-medium text-surface-500  mt-2">Disbursed Amount</p>
            </div>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden relative min-h-[300px]">

        <div *ngIf="payrollService.isLoading()" class="absolute inset-0 bg-white/50 z-10 flex items-center justify-center backdrop-blur-[1px]">
           <div class="size-10 border-4 border-emerald-600/20 border-t-emerald-600 rounded-full animate-spin"></div>
        </div>

        <app-table class="text-xs"
          [data]="filteredPayrolls()"
          [columns]="columns"
          [actions]="actions"
          (rowClick)="handleRowClick($event)"
          (actionEvent)="handleAction($event)">
        </app-table>
      </div>

      <!-- Delete Confirmation Modal -->
      <app-modal
        [isOpen]="isDeleteModalOpen"
        title="Delete Record"
        (closeEvent)="closeDeleteModal()">
        
        <div class="p-4 sm:p-8 space-y-4 sm:space-y-6 text-center" *ngIf="payrollToDelete">
           <div class="size-16 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto shadow-sm">
              <svg class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
           </div>
           <div class="space-y-2">
              <h4 class="text-xl font-medium text-surface-900">Confirm Deletion</h4>
              <p class="text-sm text-surface-500">Are you sure you want to remove the payroll record for <span class="text-rose-600 font-medium">{{payrollToDelete.employeeName}}</span>? This action cannot be undone.</p>
           </div>
        </div>

        <div footer class="flex justify-center gap-3 w-full p-4 sm:p-6 border-t border-surface-100">
          <button (click)="closeDeleteModal()" class="flex-1 px-4 py-2 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  tracking-wide text-surface-900 hover:bg-surface-50 transition-all">Cancel</button>
          <button (click)="confirmDelete()" class="flex-1 px-4 py-2 bg-rose-600 text-white rounded-xl text-[10px] font-medium  tracking-wide hover:bg-rose-700 transition-all">Delete</button>
        </div>
      </app-modal>
    </div>
  `
})
export class PayrollListComponent {
  public payrollService = inject(PayrollService);
  private toast = inject(ToastService);
  private router = inject(Router);

  isDeleteModalOpen = false;
  payrollToDelete: any = null;

  columns = [
    { key: 'employeeCode', label: 'Emp ID', type: 'text' as const },
    { key: 'employeeName', label: 'Employee', type: 'text' as const },
    { key: 'organizationCode', label: 'Org', type: 'text' as const },
    { key: 'month', label: 'Month', type: 'text' as const },
    { key: 'year', label: 'Year', type: 'text' as const },
    { key: 'salary.grossSalary', label: 'Gross', type: 'currency' as const },
    { key: 'netSalary', label: 'Net Pay', type: 'currency' as const },
    { key: 'status', label: 'Status', type: 'badge' as const }
  ];

  selectedCompany = signal<string>('COMP-0001');

  filteredPayrolls = computed(() => {
    const all = this.payrollService.payrolls();
    const company = this.selectedCompany();
    return all.filter(p => p.organizationCode === company);
  });

  totalGross = computed(() => {
    return this.filteredPayrolls().reduce((acc, p) => acc + (p.salary?.grossSalary || 0), 0);
  });

  totalNet = computed(() => {
    return this.filteredPayrolls().reduce((acc, p) => acc + (p.netSalary || 0), 0);
  });

  actions = [
    { key: 'payslip', label: 'Payslip', icon: 'description' }
  ];

  constructor() {
    effect(() => {
      const company = this.selectedCompany();
      this.loadPayrolls(company);
    }, { allowSignalWrites: true });
  }

  loadPayrolls(companyId: string) {
    this.payrollService.fetchPayrolls(undefined, undefined, companyId).subscribe();
  }

  handleRowClick(row: any) {
    this.router.navigate(['/payroll/view', row.id]);
  }

  handleAction(event: any) {
    if (event.key === 'edit') {
      this.router.navigate(['/payroll/edit', event.row.id]);
    } else if (event.key === 'delete') {
      this.promptDelete(event.row);
    } else if (event.key === 'view') {
      this.router.navigate(['/payroll/view', event.row.id]);
    } else if (event.key === 'payslip') {
      this.downloadPayslip(event.row);
    }
  }

  downloadPayslip(p: any) {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;

      doc.setFillColor(17, 24, 39);
      doc.rect(0, 0, pageWidth, 70, 'F');

      doc.setTextColor(99, 102, 241);
      doc.setFontSize(36);
      doc.setFont('helvetica', 'bold');
      doc.text('PAYSLIP', margin, 40);

      doc.setTextColor(156, 163, 175);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`${p.month.toUpperCase()} ${p.year}`, margin, 52);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text('TOTAL NET REMUNERATION', pageWidth - margin, 35, { align: 'right' });
      doc.setFontSize(32);
      doc.text(p.netSalary.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }), pageWidth - margin, 52, { align: 'right' });

      let y = 90;
      doc.setTextColor(107, 114, 128);
      doc.setFontSize(9);
      doc.text('EMPLOYEE NAME', margin, y);
      doc.text('DESIGNATION', margin + 60, y);
      doc.text('SYSTEM ID', margin + 110, y);
      doc.text('ORGANIZATION', margin + 150, y);

      y += 10;
      doc.setTextColor(17, 24, 39);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(p.employeeName.toUpperCase(), margin, y);
      doc.text(p.designation, margin + 60, y);
      doc.text(p.employeeCode || p.employeeId, margin + 110, y);
      doc.text(p.organizationCode, margin + 150, y);

      y += 20;
      doc.setDrawColor(243, 244, 246);
      doc.line(margin, y, pageWidth - margin, y);

      y += 15;
      doc.setDrawColor(34, 197, 94);
      doc.setLineWidth(1.5);
      doc.line(margin, y - 6, margin, y + 2);
      doc.setTextColor(17, 24, 39);
      doc.setFontSize(14);
      doc.text('EARNINGS MATRIX', margin + 6, y);

      y += 15;
      const earnings = [
        ['Base Remuneration', p.salary.basic],
        ['Housing Provision (HRA)', p.salary.hra],
        ['Mobility Support', p.salary.conveyance],
        ['Dearness Factor', p.salary.da],
        ['Health Support', p.salary.medical],
        ['Special Vectors', p.salary.otherAllowances]
      ];

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      earnings.forEach(([label, value]) => {
        doc.setTextColor(107, 114, 128);
        doc.text(String(label), margin, y);
        doc.setTextColor(17, 24, 39);
        doc.text(Number(value).toLocaleString('en-IN', { style: 'currency', currency: 'INR' }), pageWidth / 2 - 10, y, { align: 'right' });
        y += 10;
      });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('GROSS ALLOCATION', margin, y + 5);
      doc.setFontSize(14);
      doc.text(p.salary.grossSalary.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }), pageWidth / 2 - 10, y + 5, { align: 'right' });

      let dy = 125;
      doc.setDrawColor(239, 68, 68);
      doc.line(pageWidth / 2 + 10, dy - 6, pageWidth / 2 + 10, dy + 2);
      doc.setTextColor(17, 24, 39);
      doc.setFontSize(14);
      doc.text('SYSTEM OUTFLOWS', pageWidth / 2 + 16, dy);

      dy += 15;
      const deductions = [
        [`Operational Loss (${p.deductions.lopDays} days)`, p.deductions.lopAmount],
        ['Social Protocol (PF)', p.deductions.pf],
        ['Health Protocol (ESI)', p.deductions.esi]
      ];

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      deductions.forEach(([label, value]) => {
        doc.setTextColor(107, 114, 128);
        doc.text(String(label), pageWidth / 2 + 16, dy);
        doc.setTextColor(220, 38, 38);
        doc.text(`-${Number(value).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}`, pageWidth - margin, dy, { align: 'right' });
        dy += 10;
      });

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(17, 24, 39);
      doc.setFontSize(12);
      doc.text('TOTAL DEDUCTIONS', pageWidth / 2 + 16, dy + 5);
      doc.setTextColor(220, 38, 38);
      doc.setFontSize(14);
      doc.text(p.deductions.totalDeductions.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }), pageWidth - margin, dy + 5, { align: 'right' });

      y = Math.max(y, dy) + 30;
      doc.setFillColor(17, 24, 39);
      doc.roundedRect(margin, y, pageWidth - 2 * margin, 35, 6, 6, 'F');

      doc.setTextColor(156, 163, 175);
      doc.setFontSize(10);
      doc.text('NET DISBURSED AMOUNT', margin + 12, y + 15);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text(p.netSalary.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }), pageWidth - margin - 12, y + 22, { align: 'right' });

      doc.setFillColor(17, 24, 39);
      doc.rect(0, 260, pageWidth, 37, 'F');
      doc.setTextColor(75, 85, 99);
      doc.setFontSize(9);
      doc.text('GEN-ID: PAY-' + p.id + ' // AUTH_REQUIRED // IRMS ENGINE v4.2', pageWidth / 2, 280, { align: 'center' });

      doc.save(`Payslip_${p.employeeCode}_${p.month}_${p.year}.pdf`);
      this.toast.show('Payslip downloaded successfully', 'success');
    } catch (err) {
      console.error('PDF generation failed:', err);
      this.toast.show('Failed to generate PDF', 'error');
    }
  }

  goToProcess() {
    this.router.navigate(['/payroll/process']);
  }

  goToSettings() {
    this.router.navigate(['/payroll/settings']);
  }

  openAddModal() {
    this.router.navigate(['/payroll/new']);
  }

  promptDelete(row: any) {
    this.payrollToDelete = row;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.payrollToDelete = null;
  }

  confirmDelete() {
    if (this.payrollToDelete) {
      this.payrollService.deletePayroll(this.payrollToDelete.id).subscribe(res => {
        if (res.success) {
          this.toast.show('Payroll record removed successfully', 'success');
          this.closeDeleteModal();
        } else {
          this.toast.show(res.message || 'Failed to remove record', 'error');
        }
      });
    }
  }
}



