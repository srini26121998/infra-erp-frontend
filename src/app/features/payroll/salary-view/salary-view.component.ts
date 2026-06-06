import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PayrollService } from '../../../core/services/payroll.service';
import { PayrollRecord } from '../../../core/models/payroll.model';

@Component({
   selector: 'app-salary-view',
   standalone: true,
   imports: [CommonModule, RouterModule],
   template: `
    <div *ngIf="record" class="w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-5 font-sans" style="font-family:Inter, 'system-ui', sans-serif;">
      
      <!-- HEADER ACTION BAR -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-surface-200 shadow-sm">
        <div class="flex items-center gap-4">
          <button (click)="goBack()" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all active:scale-95 shrink-0">
            <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Salary Statement</h1>
            <p class="text-[12px] text-surface-400 mt-0.5">{{record.month}} {{record.year}} / {{record.employeeName}} ({{record.employeeCode}})</p>
          </div>
        </div>
        
        <div class="flex flex-wrap items-center gap-2">
          <button (click)="download()" class="flex items-center gap-2 px-4 py-2.5 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  text-surface-900 transition-all hover:bg-surface-50 active:scale-95">
             <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
             Download
          </button>
          <button (click)="edit()" class="flex items-center gap-2 px-4 py-2.5 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  text-surface-900 transition-all hover:bg-surface-50 active:scale-95">
             <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
             Edit
          </button>
          <button (click)="deleteRecord()" class="flex items-center gap-2 px-4 py-2.5 bg-white border border-rose-200 rounded-xl text-[10px] font-medium  text-surface-900 transition-all hover:bg-rose-50 active:scale-95">
             <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
             Delete
          </button>
        </div>
      </div>

      <!-- MAIN CONTENT GRID -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        <!-- SUMMARY CARD -->
        <div class="lg:col-span-8 bg-white rounded-xl p-6 md:p-8 border border-surface-200 shadow-sm relative overflow-hidden group cursor-pointer hover:shadow-md transition-all duration-300">
          <div class="relative z-10 space-y-6">
            <div class="flex justify-between items-start">
              <div class="space-y-1">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mb-2 flex items-center gap-2">
                   Net Disbursement
                </p>
                <h2 class="text-4xl font-medium text-surface-900 tracking-tight leading-none">{{record.netSalary | currency:'INR'}}</h2>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                <svg class="size-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6 border-t border-surface-100">
              <div class="space-y-1">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Gross Salary</p>
                <p class="text-base font-medium text-surface-900 tracking-tight">{{record.salary.grossSalary | currency:'INR'}}</p>
              </div>
              <div class="space-y-1">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Total Deductions</p>
                <p class="text-base font-medium text-rose-600 tracking-tight">- {{record.deductions.totalDeductions | currency:'INR'}}</p>
              </div>
              <div class="space-y-1">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Status</p>
                <p class="text-base font-medium text-emerald-600 tracking-tight">{{record.status}}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- ATTENDANCE SUMMARY -->
        <!-- ATTENDANCE SUMMARY -->
        <div class="lg:col-span-4 bg-white rounded-xl p-6 border border-surface-200 shadow-sm flex flex-col justify-between group cursor-pointer hover:shadow-md transition-all duration-300">
          <div class="space-y-6">
            <div class="flex items-center justify-between">
                <h3 class="text-[10px] font-medium text-surface-900  tracking-wide leading-none">Attendance Summary</h3>
                <span class="px-2 py-1 bg-emerald-50 text-emerald-600 rounded text-[10px] font-medium  tracking-wide border border-emerald-100">On Time</span>
            </div>
            
            <div class="space-y-2">
              <div class="flex items-center justify-between p-3 bg-surface-50 rounded-xl border border-surface-200">
                <span class="text-xs font-medium text-surface-500  tracking-wide">Working Days</span>
                <span class="text-sm font-medium text-surface-900">{{record.attendance.totalWorkingDays}}</span>
              </div>
              <div class="flex items-center justify-between p-3 bg-white rounded-xl border border-surface-100">
                <span class="text-xs font-medium text-indigo-500  tracking-wide">Payable Days</span>
                <span class="text-sm font-medium text-indigo-600">{{record.attendance.payableDays}}</span>
              </div>
              <div class="flex items-center justify-between p-3 bg-white rounded-xl border border-surface-100">
                <span class="text-xs font-medium text-rose-500  tracking-wide">LOP Days</span>
                <span class="text-sm font-medium text-rose-600">{{record.deductions.lopDays}}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- BREAKDOWN GRID -->
        <div class="lg:col-span-12 grid grid-cols-1 md:grid-cols-12 gap-4">
           <!-- EARNINGS -->
           <div class="md:col-span-6 bg-white rounded-xl p-6 md:p-8 border border-surface-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300">
              <div class="flex items-center gap-3 mb-6">
                 <div class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                    <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 </div>
                 <h3 class="text-[10px] font-medium text-surface-400  tracking-wide">Earnings Breakdown</h3>
              </div>

              <div class="space-y-1">
                 <div *ngFor="let item of earnings" class="flex items-center justify-between p-3 hover:bg-surface-50 rounded-xl transition-all group/item border border-transparent hover:border-surface-100">
                    <span class="text-[13px] font-medium text-surface-500 tracking-wide">{{item.label}}</span>
                    <span class="text-sm font-medium text-surface-900">{{item.value | currency:'INR'}}</span>
                 </div>
              </div>
           </div>

           <!-- DEDUCTIONS -->
           <div class="md:col-span-6 bg-white rounded-xl p-6 md:p-8 border border-surface-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300">
              <div class="flex items-center gap-3 mb-6">
                 <div class="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
                    <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 </div>
                 <h3 class="text-sm font-medium text-surface-900  tracking-wider">Deductions Breakdown</h3>
              </div>

              <div class="space-y-1">
                 <div *ngFor="let item of deductions" class="flex items-center justify-between p-3 hover:bg-rose-50/30 rounded-xl transition-all group/item border border-transparent hover:border-rose-100">
                    <span class="text-[13px] font-medium text-surface-500 tracking-wide">{{item.label}}</span>
                    <span class="text-sm font-medium text-rose-600">{{item.value | currency:'INR'}}</span>
                 </div>
              </div>
           </div>

           <!-- BANK DETAILS -->
           <div class="md:col-span-12 bg-white rounded-xl p-6 md:p-8 border border-surface-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 group cursor-pointer hover:shadow-md transition-all duration-300">
              <div class="flex items-center gap-4">
                 <div class="w-12 h-12 rounded-xl bg-surface-50 flex items-center justify-center text-surface-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-all border border-surface-200">
                    <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                 </div>
                 <div>
                    <h3 class="text-sm font-medium text-surface-900  tracking-wide">Bank Disbursement Details</h3>
                    <p class="text-xs font-medium text-surface-400 mt-1  tracking-wide">Verified Payment Method</p>
                 </div>
              </div>
              <div class="flex flex-wrap items-center gap-8">
                 <div class="text-right">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Account Number</p>
                    <p class="text-sm font-medium text-surface-900">**** 4920</p>
                 </div>
                 <div class="text-right">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">IFSC Code</p>
                    <p class="text-sm font-medium text-surface-900 ">HDFC0921B</p>
                 </div>
                 <div class="text-right">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Payment Status</p>
                    <p class="text-sm font-medium text-emerald-600 ">Success</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  `
})
export class SalaryViewComponent implements OnInit {
   private route = inject(ActivatedRoute);
   private router = inject(Router);
   private payrollService = inject(PayrollService);

   record: PayrollRecord | null = null;

   get earnings() {
      if (!this.record) return [];
      const s = this.record.salary;
      return [
         { label: 'Basic Salary', sub: 'CORE_VAL_A', value: s.basic },
         { label: 'House Rent Allowance', sub: 'SURCHARGE_H', value: s.hra },
         { label: 'Conveyance', sub: 'TRANSIT_V', value: s.conveyance },
         { label: 'Special Allowance', sub: 'AD-HOC_U', value: s.otherAllowances },
         { label: 'Medical Allowance', sub: 'BIO_SAFE_M', value: s.medical }
      ];
   }

   get deductions() {
      if (!this.record) return [];
      const d = this.record.deductions;
      return [
         { label: 'Provident Fund', sub: 'RETIRE_SYNC_PF', value: d.pf },
         { label: 'Employee State Insurance', sub: 'HEALTH_STAKE_ESI', value: d.esi },
         { label: 'Loss of Pay', sub: 'TEMPORAL_BREACH', value: d.lopAmount },
         { label: 'Income Tax', sub: 'STATE_YIELD_TAX', value: 0 }
      ];
   }

   ngOnInit() {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
         this.payrollService.getPayrollById(id).subscribe(res => {
            if (res.success && res.data) {
               this.record = res.data;
            }
         });
      }
   }

   goBack() {
      this.router.navigate(['/payroll/salary-structure']);
   }

   async download() {
      if (!this.record) return;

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
         doc.text(`${this.record.month.toUpperCase()} ${this.record.year}`, margin, 42);

         // Net Amount in Header
         doc.setTextColor(255, 255, 255);
         doc.setFontSize(9);
         doc.text('NET DISBURSEMENT', pageWidth - margin, 28, { align: 'right' });
         doc.setFontSize(22);
         doc.setFont('helvetica', 'bold');
         doc.text(`INR ${this.record.netSalary.toLocaleString('en-IN')}`, pageWidth - margin, 42, { align: 'right' });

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
         doc.text(this.record.employeeName.toUpperCase(), margin, y);
         doc.text(this.record.designation, margin + 55, y);
         doc.text(this.record.employeeCode || this.record.employeeId, margin + 110, y);
         doc.setTextColor(79, 70, 229); // indigo-600
         doc.text(this.record.organizationCode || 'COMP-0001', margin + 155, y);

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
            ['Basic Salary', this.record.salary?.basic],
            ['HRA', this.record.salary?.hra],
            ['Conveyance', this.record.salary?.conveyance],
            ['Medical', this.record.salary?.medical],
            ['Special Allowances', this.record.salary?.otherAllowances]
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
         doc.text(this.record.salary?.grossSalary.toLocaleString('en-IN'), pageWidth / 2 - 10, tableY, { align: 'right' });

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
            ['Provident Fund', this.record.deductions?.pf],
            ['ESI', this.record.deductions?.esi],
            [`LOP (${this.record.deductions?.lopDays} Days)`, this.record.deductions?.lopAmount]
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
         doc.text(`- ${this.record.deductions?.totalDeductions.toLocaleString('en-IN')}`, pageWidth - margin, tableY, { align: 'right' });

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
         doc.text(`INR ${this.record.netSalary.toLocaleString('en-IN')}`, pageWidth - margin - 10, footerY + 19, { align: 'right' });

         // Bottom Notice
         doc.setTextColor(148, 163, 184);
         doc.setFontSize(8);
         doc.text('System Generated Payslip - IT Infra ERP Management System', pageWidth / 2, 285, { align: 'center' });

         doc.save(`PAYSLIP_${this.record.employeeCode || this.record.employeeId}_${this.record.month.toUpperCase()}_${this.record.year}.pdf`);
      } catch (err) {
         console.error('PDF generation failed:', err);
         alert('System Error: DLP_PROTOCOL_FAIL');
      }
   }

   edit() {
      this.router.navigate(['/payroll/salary-structure/edit', this.record?.id]);
   }

   deleteRecord() {
      if (!this.record) return;
      if (confirm('CRITICAL: Initiate immutable record purge protocol? This will erase all node allocation data for this cycle. Confirm auth for Purge_Allocation?')) {
         this.payrollService.deletePayroll(this.record.id).subscribe(res => {
            if (res.success) {
               this.goBack();
            } else {
               alert('Delete failed: ' + (res.message || 'System error'));
            }
         });
      }
   }
}




