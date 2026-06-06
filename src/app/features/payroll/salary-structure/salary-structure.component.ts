import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { PayrollService } from '../../../core/services/payroll.service';
import { CompanyService } from '../../../core/services/company.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';

@Component({
   selector: 'app-salary-structure',
   standalone: true,
   imports: [CommonModule, FormsModule, TableComponent, ToastComponent],
   template: `
    <app-toast></app-toast>
    <div class="w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-5 font-sans" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- Header Section -->
      <div class="flex justify-between items-center">
         <div>
            <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Salary Management</h1>
            <p class="text-[12px] text-surface-400 mt-0.5">Manage employee salary structures and monthly statements</p>
         </div>
      </div>

      <!-- Filter Bar -->
      <div>
         <div class="bg-white border border-surface-200 rounded-xl p-5 shadow-sm">
            <div class="flex flex-wrap items-end gap-4">
               <!-- Select Month -->
               <div class="w-full sm:w-40 space-y-1.5">
                  <label class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Payroll Month</label>
                  <select [(ngModel)]="filters.month" class="w-full h-10 bg-surface-50 border border-surface-200 rounded-xl px-3 text-sm font-medium text-surface-700 focus:border-primary-400 focus:ring-1 focus:ring-primary-500 outline-none transition-all cursor-pointer">
                     <option *ngFor="let m of months" [value]="m">{{m}}</option>
                  </select>
               </div>

               <!-- Employee ID -->
               <div class="w-full sm:w-64 space-y-1.5 relative">
                  <label class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Employee ID or Name</label>
                  <div class="relative">
                    <input type="text" placeholder="Search employee..." 
                      [(ngModel)]="filters.employeeId" 
                      (ngModelChange)="onSearchInput()"
                      (focus)="showSuggestions = searchSuggestions().length > 0"
                      (blur)="hideSuggestions()"
                      class="w-full h-10 bg-surface-50 border border-surface-200 rounded-xl px-3 text-sm font-medium text-surface-700 focus:border-primary-400 focus:ring-1 focus:ring-primary-500 outline-none transition-all">
                    <div *ngIf="filters.employeeId && searchSuggestions().length === 0 && !searchError" 
                         class="absolute right-3 top-1/2 -translate-y-1/2">
                      <svg class="size-4 text-surface-300 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                  </div>
                  <!-- Autocomplete Dropdown -->
                  <div *ngIf="showSuggestions && searchSuggestions().length > 0" 
                       class="absolute z-50 top-full mt-1 left-0 right-0 bg-white border border-surface-200 rounded-xl shadow-lg overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                    <div *ngFor="let suggestion of searchSuggestions()" 
                         (mousedown)="selectSuggestion(suggestion)"
                         class="px-3 py-2.5 hover:bg-primary-50 cursor-pointer border-b border-surface-100 last:border-b-0 transition-colors flex items-center gap-3">
                      <div class="size-8 rounded-lg bg-surface-100 flex items-center justify-center text-[10px] font-medium text-surface-500 shrink-0">
                        {{suggestion.employeeName.charAt(0).toUpperCase() || '?'}}
                      </div>
                      <div class="min-w-0">
                        <p class="text-sm font-medium text-surface-900 truncate">{{suggestion.employeeName}}</p>
                        <p class="text-[10px] font-medium text-surface-400">{{suggestion.employeeCode}}</p>
                      </div>
                    </div>
                  </div>
               </div>

               <!-- Actions Group -->
               <div class="flex items-center gap-2 mt-2 sm:mt-0">
                  <button (click)="onSearch()" class="h-10 px-6 bg-primary-600 text-white font-medium rounded-xl text-[10px]  tracking-wide transition-all hover:bg-primary-700 active:scale-95 shadow-sm">
                     Search
                  </button>
                  <button (click)="resetFilters()" class="h-10 px-5 bg-white border border-surface-200 hover:bg-surface-50 text-surface-600 font-medium rounded-xl text-[10px]  tracking-wide transition-all active:scale-95 shadow-sm">
                     Reset
                  </button>
               </div>
            </div>
         </div>
      </div>

      <!-- Table Section -->
      <div>
         <app-table 
           [data]="records()"
           [columns]="columns"
           [actions]="tableActions"
           (action)="handleAction($event)"
           (rowClick)="handleRowClick($event)"
           class="salary-table shadow-sm rounded-xl overflow-hidden border border-surface-200">
         </app-table>
      </div>
    </div>
  `,
   styles: [`
    :host { display: block; }
    :host ::ng-deep .salary-table th {
      background-color: #f8fafc !important;
      color: #64748b !important;
      font-weight: 700 !important;
      text-transform:  !important;
      letter-spacing: 0.1em !important;
      font-size: 10px !important;
      border-bottom: 1px solid #e2e8f0 !important;
      padding: 1rem !important;
    }
    :host ::ng-deep .salary-table td {
      font-size: 13px !important;
      font-weight: 500 !important;
      color: #334155 !important;
      padding: 0.875rem 1rem !important;
      border-bottom: 1px solid #f1f5f9 !important;
    }
    :host ::ng-deep .salary-table tr:hover td {
      background-color: #f1f5f9 !important;
    }
  `]
})
export class SalaryStructureComponent implements OnInit {
   private payrollService = inject(PayrollService);
   private companyService = inject(CompanyService);
   private router = inject(Router);
   private toast = inject(ToastService);

   months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
   orgs = this.companyService.companies;

   filters = {
      orgCode: '',
      orgName: '',
      year: 2026,
      month: 'January',
      employeeId: ''
   };

   records = signal<any[]>([]);
   searchSuggestions = signal<{ employeeCode: string; employeeName: string }[]>([]);
   showSuggestions = false;
   searchError = '';

   columns = [
      { key: 'sno', label: 'S.No', type: 'text' as const },
      { key: 'month', label: 'Month', type: 'text' as const },
      { key: 'employeeCode', label: 'Employee ID', type: 'text' as const },
      { key: 'employeeName', label: 'Employee Name', type: 'text' as const },
      { key: 'designation', label: 'Designation', type: 'text' as const },
      { key: 'salary.grossSalary', label: 'Gross Salary', type: 'currency' as const },
      { key: 'salary.basic', label: 'Basic Pay', type: 'currency' as const },
      { key: 'salary.hra', label: 'HRA', type: 'currency' as const },
      { key: 'netSalary', label: 'Net Salary', type: 'currency' as const }
   ];

   tableActions = [
      { key: 'view', label: 'View Statement' },
      { key: 'edit', label: 'Edit Statement' },
      { key: 'download', label: 'Download Payslip' },
      { key: 'delete', label: 'Delete Record' }
   ];

   ngOnInit() {
      this.loadOrgs();
      this.loadData();
   }

   loadOrgs() {
      this.companyService.fetchCompanies().subscribe(companies => {
         if (companies.length > 0 && !this.filters.orgCode) {
            this.filters.orgCode = companies[0].code;
            this.filters.orgName = companies[0].name;
         }
      });
   }

   handleRowClick(row: any) {
      if (row?.id) {
         this.router.navigate(['/payroll/salary-structure/view', row.id]);
      }
   }

   handleAction(event: { key: string, row: any }) {
      const { key, row } = event;
      switch (key) {
         case 'view':
            this.router.navigate(['/payroll/salary-structure/view', row.id]);
            break;
         case 'edit':
            this.router.navigate(['/payroll/salary-structure/edit', row.id]);
            break;
         case 'download':
            this.downloadPayslip(row);
            break;
         case 'delete':
            this.deleteRecord(row);
            break;
      }
   }

   deleteRecord(row: any) {
      if (confirm('CRITICAL: Initiate immutable record purge protocol? This will erase all node allocation data for this cycle. Confirm auth for Purge_Allocation?')) {
         this.payrollService.deletePayroll(row.id).subscribe(res => {
            if (res.success) {
               this.loadData();
            } else {
               alert('Purge failed: ' + (res.message || 'System core busy'));
            }
         });
      }
   }

   hideSuggestions() {
      setTimeout(() => this.showSuggestions = false, 200);
   }

   onSearchInput() {
      this.searchError = '';
      const query = (this.filters.employeeId || '').toLowerCase().trim();
      if (!query) {
         this.searchSuggestions.set([]);
         this.showSuggestions = false;
         return;
      }
      const matches = this.records().filter(r =>
         (r.employeeCode?.toLowerCase().includes(query)) ||
         (r.employeeName?.toLowerCase().includes(query))
      );
      const unique = new Map<string, { employeeCode: string; employeeName: string }>();
      matches.forEach(r => {
         const key = r.employeeCode || r.employeeId;
         if (key && !unique.has(key)) {
            unique.set(key, { employeeCode: key, employeeName: r.employeeName || '' });
         }
      });
      this.searchSuggestions.set(Array.from(unique.values()).slice(0, 10));
      this.showSuggestions = this.searchSuggestions().length > 0;
   }

   selectSuggestion(suggestion: { employeeCode: string; employeeName: string }) {
      this.filters.employeeId = suggestion.employeeCode;
      this.showSuggestions = false;
      this.searchSuggestions.set([]);
      this.loadData();
   }

   onSearch() {
      if (!this.filters.employeeId?.trim()) {
         this.searchError = 'Please enter an Employee ID or Name';
         this.toast.show('Please enter an Employee ID or Name', 'error');
         return;
      }
      this.searchError = '';
      this.loadData();
   }

   loadData() {
      this.searchError = '';
      this.payrollService.fetchPayrolls(this.filters.month, this.filters.year, this.filters.orgCode, this.filters.employeeId).subscribe(res => {
         let data = res.data || [];
         this.records.set(data.map((item, index) => ({ ...item, sno: index + 1 })));
      });
   }

   resetFilters() {
      const firstOrg = this.orgs()[0];
      this.filters = {
         orgCode: firstOrg?.code || '',
         orgName: firstOrg?.name || '',
         year: 2026,
         month: 'January',
         employeeId: ''
      };
      this.searchSuggestions.set([]);
      this.showSuggestions = false;
      this.searchError = '';
      this.records.set([]);
      this.toast.show('Filters reset', 'info');
   }

   async downloadPayslip(record: any) {
      if (!record) return;

      try {
         const { jsPDF } = await import('jspdf');
         const doc = new jsPDF();
         const pageWidth = doc.internal.pageSize.getWidth();
         const margin = 20;

         // Background Header
         doc.setFillColor(15, 23, 42); // slate-900
         doc.rect(0, 0, pageWidth, 55, 'F');

         // Header Content
         doc.setTextColor(255, 255, 255);
         doc.setFontSize(24);
         doc.setFont('helvetica', 'bold');
         doc.text('OFFICIAL PAYSLIP', margin, 30);

         doc.setTextColor(148, 163, 184); // slate-400
         doc.setFontSize(10);
         doc.setFont('helvetica', 'normal');
         doc.text(`${record.month.toUpperCase()} ${record.year}`, margin, 42);

         // Net Amount in Header
         doc.setTextColor(255, 255, 255);
         doc.setFontSize(9);
         doc.text('NET DISBURSEMENT', pageWidth - margin, 28, { align: 'right' });
         doc.setFontSize(22);
         doc.setFont('helvetica', 'bold');
         doc.text(`INR ${record.netSalary.toLocaleString('en-IN')}`, pageWidth - margin, 42, { align: 'right' });

         // Employee Details Section
         let y = 75;
         doc.setTextColor(100, 116, 139); // slate-500
         doc.setFontSize(8);
         doc.setFont('helvetica', 'bold');

         // Headers
         doc.text('EMPLOYEE NAME', margin, y);
         doc.text('DESIGNATION', margin + 55, y);
         doc.text('EMPLOYEE ID', margin + 110, y);
         doc.text('ORGANIZATION', margin + 155, y);

         y += 8;
         doc.setTextColor(15, 23, 42); // slate-900
         doc.setFontSize(10);
         doc.setFont('helvetica', 'bold');
         doc.text(record.employeeName.toUpperCase(), margin, y);
         doc.text(record.designation, margin + 55, y);
         doc.text(record.employeeCode || record.employeeId, margin + 110, y);
         doc.setTextColor(79, 70, 229); // indigo-600
         doc.text(record.organizationCode || 'COMP-0001', margin + 155, y);

         // Horizontal line
         y += 12;
         doc.setDrawColor(226, 232, 240); // slate-200
         doc.line(margin, y, pageWidth - margin, y);

         // Tables Grid
         y += 20;
         const leftCol = margin;
         const rightCol = pageWidth / 2 + 10;
         let tableY = y;

         // Earnings
         doc.setDrawColor(16, 185, 129); // emerald-500
         doc.setLineWidth(1);
         doc.line(leftCol, tableY - 5, leftCol, tableY + 2);
         doc.setTextColor(15, 23, 42);
         doc.setFontSize(11);
         doc.setFont('helvetica', 'bold');
         doc.text('EARNINGS', leftCol + 5, tableY);

         tableY += 15;
         const earnings = [
            ['Basic Salary', record.salary?.basic],
            ['HRA', record.salary?.hra],
            ['Conveyance', record.salary?.conveyance],
            ['Medical', record.salary?.medical],
            ['Special Allowances', record.salary?.otherAllowances]
         ];

         doc.setFontSize(9);
         doc.setFont('helvetica', 'normal');
         earnings.forEach(([label, value]) => {
            doc.setTextColor(100, 116, 139);
            doc.text(String(label), leftCol, tableY);
            doc.setTextColor(15, 23, 42);
            doc.setFont('helvetica', 'bold');
            doc.text(Number(value).toLocaleString('en-IN'), pageWidth / 2 - 10, tableY, { align: 'right' });
            tableY += 8;
         });

         // Gross
         doc.setDrawColor(241, 245, 249);
         doc.line(leftCol, tableY, pageWidth / 2 - 10, tableY);
         tableY += 8;
         doc.setTextColor(16, 185, 129);
         doc.text('GROSS EARNINGS', leftCol, tableY);
         doc.text(record.salary?.grossSalary.toLocaleString('en-IN'), pageWidth / 2 - 10, tableY, { align: 'right' });

         // Deductions
         tableY = y;
         doc.setDrawColor(244, 63, 94); // rose-500
         doc.setLineWidth(1);
         doc.line(rightCol, tableY - 5, rightCol, tableY + 2);
         doc.setTextColor(15, 23, 42);
         doc.setFontSize(11);
         doc.setFont('helvetica', 'bold');
         doc.text('DEDUCTIONS', rightCol + 5, tableY);

         tableY += 15;
         const deductions = [
            ['Provident Fund', record.deductions?.pf],
            ['ESI', record.deductions?.esi],
            [`LOP (${record.deductions?.lopDays} Days)`, record.deductions?.lopAmount]
         ];

         doc.setFontSize(9);
         doc.setFont('helvetica', 'normal');
         deductions.forEach(([label, value]) => {
            doc.setTextColor(100, 116, 139);
            doc.text(String(label), rightCol, tableY);
            doc.setTextColor(244, 63, 94);
            doc.setFont('helvetica', 'bold');
            doc.text(`- ${Number(value).toLocaleString('en-IN')}`, pageWidth - margin, tableY, { align: 'right' });
            tableY += 8;
         });

         // Total Deductions
         doc.setDrawColor(241, 245, 249);
         doc.line(rightCol, tableY, pageWidth - margin, tableY);
         tableY += 8;
         doc.setTextColor(244, 63, 94);
         doc.text('TOTAL DEDUCTIONS', rightCol, tableY);
         doc.text(`- ${record.deductions?.totalDeductions.toLocaleString('en-IN')}`, pageWidth - margin, tableY, { align: 'right' });

         // Footer Box
         const footerY = 240;
         doc.setFillColor(248, 250, 252); // slate-50
         doc.roundedRect(margin, footerY, pageWidth - (margin * 2), 30, 4, 4, 'F');
         doc.setDrawColor(226, 232, 240);
         doc.roundedRect(margin, footerY, pageWidth - (margin * 2), 30, 4, 4, 'D');

         doc.setTextColor(100, 116, 139);
         doc.setFontSize(10);
         doc.text('FINAL NET PAYABLE', margin + 10, footerY + 18);
         doc.setTextColor(15, 23, 42);
         doc.setFontSize(16);
         doc.text(`INR ${record.netSalary.toLocaleString('en-IN')}`, pageWidth - margin - 10, footerY + 19, { align: 'right' });

         // Bottom Notice
         doc.setTextColor(148, 163, 184);
         doc.setFontSize(8);
         doc.text('System Generated Payslip - IT Infra ERP Management System', pageWidth / 2, 285, { align: 'center' });

         doc.save(`Payslip_${record.employeeId}_${record.month}_${record.year}.pdf`);
      } catch (err) {
         console.error('PDF generation failed:', err);
         alert('System failure: PDF_ENGINE_ERROR');
      }
   }
}



