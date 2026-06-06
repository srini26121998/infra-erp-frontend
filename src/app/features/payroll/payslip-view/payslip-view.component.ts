import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { PayrollService } from '../../../core/services/payroll.service';
import { PayrollRecord } from '../../../core/models/payroll.model';

@Component({
   selector: 'app-payslip-view',
   standalone: true,
   imports: [CommonModule, ButtonComponent],
   template: `
    <div class="w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-5 font-sans print:p-0 print:bg-white" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- Top Bar: Actions -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-surface-200 shadow-sm print:hidden">
        <button (click)="goBack()" class="flex items-center gap-2 text-surface-500 hover:text-emerald-600 font-medium  tracking-wide text-[10px] transition-all group">
          <svg class="size-4 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Registry
        </button>
        <div class="flex items-center gap-2">
          <button (click)="printPayslip()" class="px-4 py-2 rounded-xl bg-white border border-surface-200 text-[10px] font-medium  tracking-wide text-surface-600 hover:bg-surface-50 transition-all">
            Print
          </button>
          <button (click)="downloadPDF()" class="px-4 py-2 rounded-xl bg-emerald-600 text-white text-[10px] font-medium  tracking-wide hover:bg-emerald-700 shadow-sm transition-all active:scale-95">
            Download PDF
          </button>
        </div>
      </div>

      <!-- Main Payslip Document -->
      <div *ngIf="payroll() as p" id="payslip-content" class="bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden print:shadow-none print:border-none print:rounded-none">
        
        <!-- Header Section -->
        <div class="p-8 border-b border-surface-100 bg-white">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div class="flex items-center gap-5">
              <div class="size-12 rounded-lg bg-emerald-600 flex items-center justify-center font-medium text-xl text-white shadow-lg shadow-emerald-600/20  shrink-0">IT</div>
              <div>
                <h1 class="text-xl font-medium text-surface-900  tracking-tighter leading-none mb-1">Official Payslip</h1>
                <p class="text-[10px] font-medium text-surface-400  tracking-[0.4em]">{{ p.month }} {{p.year}}</p>
              </div>
            </div>
            
            <div class="text-left md:text-right">
              <span class="text-[9px] font-medium text-surface-400  tracking-wide block mb-1">Net Allocation</span>
              <h2 class="text-3xl font-medium text-emerald-600 tabular-nums leading-none">{{ p.netSalary | currency }}</h2>
            </div>
          </div>
        </div>

        <!-- Meta Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-0 border-b border-surface-100">
           <div class="p-6 border-r border-surface-100">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1.5">Employee</p>
              <p class="font-medium text-surface-900 text-sm ">{{ p.employeeName }}</p>
           </div>
           <div class="p-6 border-r border-surface-100">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1.5">Designation</p>
              <p class="font-medium text-surface-700 text-sm ">{{ p.designation }}</p>
           </div>
           <div class="p-6 border-r border-surface-100">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1.5">System ID</p>
              <p class="font-medium text-surface-900 font-mono text-sm tracking-tight">{{ p.employeeCode || p.employeeId }}</p>
           </div>
           <div class="p-6">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1.5">Organization</p>
              <p class="font-medium text-emerald-600 text-sm ">{{ p.organizationCode }}</p>
           </div>
        </div>

        <!-- Content Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-surface-100">
           <!-- Earnings -->
           <div class="p-8 space-y-6">
              <div class="flex items-center gap-2">
                 <div class="size-1.5 rounded-full bg-emerald-500"></div>
                 <h3 class="text-[10px] font-medium text-surface-900  tracking-wide">Earnings Matrix</h3>
              </div>
              <div class="space-y-4">
                 <div *ngFor="let item of [
                   ['Basic Salary', p.salary.basic],
                   ['HRA', p.salary.hra],
                   ['Conveyance', p.salary.conveyance],
                   ['DA', p.salary.da],
                   ['Medical', p.salary.medical],
                   ['Special Allowance', p.salary.otherAllowances]
                 ]" class="flex justify-between items-center text-xs">
                    <span class="text-surface-500 font-medium  tracking-wide">{{item[0]}}</span>
                    <span class="font-medium font-mono text-surface-900">{{ item[1] | currency }}</span>
                 </div>
                 
                 <div class="pt-6 mt-2 border-t border-dashed border-surface-200 flex justify-between items-end">
                    <span class="text-[9px] font-medium text-emerald-600  tracking-wide">Gross Inflow</span>
                    <span class="text-2xl font-medium text-surface-900 tabular-nums">{{ p.salary.grossSalary | currency }}</span>
                 </div>
              </div>
           </div>

           <!-- Deductions -->
           <div class="p-8 space-y-6 bg-surface-50/30">
              <div class="flex items-center gap-2">
                 <div class="size-1.5 rounded-full bg-rose-500"></div>
                 <h3 class="text-[10px] font-medium text-surface-900  tracking-wide">System Outflows</h3>
              </div>
              <div class="space-y-4">
                 <div class="flex justify-between items-center text-xs">
                    <div class="flex flex-col">
                       <span class="text-surface-500 font-medium  tracking-wide">LOP ({{ p.deductions.lopDays }} Days)</span>
                    </div>
                    <span class="font-medium font-mono text-rose-600">-{{ p.deductions.lopAmount | currency }}</span>
                 </div>
                 <div class="flex justify-between items-center text-xs">
                    <span class="text-surface-500 font-medium  tracking-wide">PF Contribution</span>
                    <span class="font-medium font-mono text-rose-600">-{{ p.deductions.pf | currency }}</span>
                 </div>
                 <div class="flex justify-between items-center text-xs">
                    <span class="text-surface-500 font-medium  tracking-wide">ESI Premium</span>
                    <span class="font-medium font-mono text-rose-600">-{{ p.deductions.esi | currency }}</span>
                 </div>
                 
                 <div class="mt-8 p-6 bg-white rounded-xl border border-surface-200 shadow-sm space-y-4">
                    <div class="flex justify-between items-end">
                       <span class="text-[9px] font-medium text-rose-600  tracking-wide">Total Deductions</span>
                       <span class="text-xl font-medium font-mono text-rose-600 tabular-nums">{{ p.deductions.totalDeductions | currency }}</span>
                    </div>
                    <div class="h-px bg-surface-100"></div>
                    <div class="flex justify-between items-end">
                       <span class="text-[10px] font-medium text-emerald-600  tracking-wide">Final Net Pay</span>
                       <span class="text-3xl font-medium text-surface-900 tabular-nums leading-none tracking-tighter">{{ p.netSalary | currency }}</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>

        <!-- Footer Stats -->
        <div class="p-8 bg-surface-50 border-t border-surface-100">
           <div class="flex flex-wrap gap-8 md:gap-16 justify-between items-center">
              <div class="flex gap-10">
                 <div>
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Payable Days</p>
                    <p class="text-lg font-medium text-surface-900">{{ p.attendance.payableDays }}</p>
                 </div>
                 <div>
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Present Hits</p>
                    <p class="text-lg font-medium text-surface-900">{{ p.attendance.present }}</p>
                 </div>
                 <div>
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">LOP Offset</p>
                    <p class="text-lg font-medium text-rose-600">{{ p.deductions.lopDays }}</p>
                 </div>
              </div>
              
              <div class="flex items-center gap-3 px-4 py-2 bg-white rounded-lg border border-surface-200">
                 <div class="size-2 rounded-full bg-emerald-500 animate-pulse"></div>
                 <span class="text-[10px] font-medium text-surface-400  tracking-wide">Verified by IRMS Engine v4.2</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  `,
   styles: [`
    :host { display: block; background-color: #fbfcff; min-height: 100vh; }
    .scrollbar-hide::-webkit-scrollbar { display: none; }
    .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
    
    @media print {
      body { background: white !important; }
      .max-w-6xl { max-width: 100% !important; width: 100% !important; margin: 0 !important; width: 210mm !important; }
      #payslip-content { border: none !important; box-shadow: none !important; margin: 0 !important; border-radius: 0 !important; }
      .bg-surface-900 { background-color: #111827 !important; color: white !important; -webkit-print-color-adjust: exact; }
      .text-indigo-600 { color: #4f46e5 !important; -webkit-print-color-adjust: exact; }
      .bg-white { background-color: #4f46e5 !important; -webkit-print-color-adjust: exact; }
      .text-rose-600 { color: #dc2626 !important; -webkit-print-color-adjust: exact; }
    }
  `]
})
export class PayslipViewComponent implements OnInit {
   private payrollService = inject(PayrollService);
   private route = inject(ActivatedRoute);
   private router = inject(Router);

   payroll = signal<PayrollRecord | null>(null);

   ngOnInit() {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
         this.payrollService.getPayrollById(id).subscribe(res => {
            if (res.success && res.data) {
               this.payroll.set(res.data);
            } else {
               this.router.navigate(['/payroll']);
            }
         });
      }
   }

   goBack() {
      this.router.navigate(['/payroll']);
   }

   printPayslip() {
      window.print();
   }

   downloadPDF() {
      const p = this.payroll();
      if (!p) return;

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

         doc.save(`Payslip_${p.employeeCode || p.employeeId}_${p.month}_${p.year}.pdf`);
      } catch (err) {
         console.error('PDF generation failed:', err);
         alert('Detailed PDF export failed. Falling back to default print.');
      }
   }
}



