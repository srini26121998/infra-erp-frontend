import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { EmployeeService } from '../../../core/services/employee.service';
import { Employee, EmployeeDocument } from '../../../core/models/employee.model';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { AssetService } from '../../../core/services/asset.service';

@Component({
  selector: 'app-employee-view',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  template: `
    <div *ngIf="employee" class="w-full space-y-5 pb-8 px-6 lg:px-8">
      
      <!-- Actions Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 pb-4 mb-2">
         <button (click)="goBack()" class="flex items-center gap-2 text-surface-500 hover:text-primary-600 transition-colors group">
           <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
           <span class="text-xs font-medium  tracking-wide">Back</span>
         </button>

         <div class="flex items-center gap-2">
            <app-button variant="secondary" (onClick)="editEmployee()" size="sm">
               <div class="flex items-center gap-1.5">
                 <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                 Edit
               </div>
            </app-button>
            <app-button *ngIf="employee.status === 'Active'" variant="secondary" (onClick)="deactivateEmployee()" size="sm">
               <div class="flex items-center gap-1.5">
                 <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                 Deactivate
               </div>
            </app-button>
            <app-button *ngIf="employee.status === 'Inactive'" variant="secondary" (onClick)="activateEmployee()" size="sm">
               <div class="flex items-center gap-1.5">
                 <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 Activate
               </div>
            </app-button>
            <app-button variant="danger" (onClick)="deleteEmployee()" size="sm">
               <div class="flex items-center gap-1.5">
                 <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                 Delete
               </div>
            </app-button>
         </div>
      </div>

      <!-- Main Profile Header -->
      <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6 flex flex-col md:flex-row items-center gap-8">
          <!-- Avatar -->
          <div class="size-24 rounded-2xl bg-surface-50 border border-surface-200 flex items-center justify-center text-3xl font-medium text-primary-600 shrink-0">
            {{employee.name[0]}}
          </div>

          <div class="flex-1 space-y-4 text-center md:text-left">
            <div>
              <div class="flex flex-wrap justify-center md:justify-start items-center gap-3 mb-1">
                <h1 class="text-2xl font-medium text-surface-900 tracking-tight">{{employee.name}}</h1>
                <span 
                  [class]="'px-2 py-0.5 text-[10px] font-medium rounded-md  tracking-wider border ' + 
                  (employee.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100')">
                  {{employee.status}}
                </span>
              </div>
              <p class="text-sm font-medium text-primary-600  tracking-wide">{{employee.role}}</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 pt-4 border-t border-surface-100">
               <div>
                 <p class="text-[10px] font-medium text-surface-400  tracking-wide">Department</p>
                 <p class="text-xs font-medium text-surface-900">{{employee.department}}</p>
               </div>
               <div>
                 <p class="text-[10px] font-medium text-surface-400  tracking-wide">Designation</p>
                 <p class="text-xs font-medium text-surface-900">{{employee.designation}}</p>
               </div>
               <div>
                 <p class="text-[10px] font-medium text-surface-400  tracking-wide">Branch</p>
                 <p class="text-xs font-medium text-surface-900">{{employee.branch}}</p>
               </div>
               <div>
                 <p class="text-[10px] font-medium text-surface-400  tracking-wide">Employee ID</p>
                 <p class="text-xs font-mono font-medium text-primary-700 tracking-tighter">{{employee.employeeId}}</p>
               </div>
            </div>
          </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        <!-- Left Column -->
        <div class="lg:col-span-8 space-y-4">
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Contact Info -->
            <div class="bg-white rounded-xl p-5 border border-surface-200 shadow-sm">
               <h3 class="text-xs font-medium text-surface-900  tracking-wide mb-4 flex items-center gap-2">
                 <svg class="size-3.5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0l-7.44 5.48a2.25 2.25 0 01-2.62 0l-7.44-5.48" /></svg>
                 Contact Information
               </h3>
               <div class="space-y-4">
                  <div>
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Work Email</p>
                    <p class="text-xs font-medium text-surface-900">{{employee.email}}</p>
                  </div>
                  <div>
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Personal Email</p>
                    <p class="text-xs font-medium text-surface-900">{{employee.personalEmail || '-'}}</p>
                  </div>
                  <div>
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Phone Number</p>
                    <p class="text-xs font-medium text-surface-900">+91 {{employee.phoneNumber}}</p>
                  </div>
               </div>
            </div>

            <!-- Bank Details -->
            <div class="bg-white rounded-xl p-5 border border-surface-200 shadow-sm">
               <h3 class="text-xs font-medium text-surface-900  tracking-wide mb-4 flex items-center gap-2">
                 <svg class="size-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12h-15a2.25 2.25 0 01-2.25-2.25V9h19.5v9.75a2.25 2.25 0 01-2.25 2.25z" /></svg>
                 Banking & ID Details
               </h3>
               <div class="space-y-4">
                  <div>
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Bank Name</p>
                    <p class="text-xs font-medium text-surface-900">{{employee.bankName || '-'}}</p>
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Account No</p>
                      <p class="text-xs font-mono font-medium text-surface-900">{{employee.accountNumber || '-'}}</p>
                    </div>
                    <div>
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">IFSC</p>
                      <p class="text-xs font-medium text-surface-900 ">{{employee.ifscCode || '-'}}</p>
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Aadhaar</p>
                      <p class="text-xs font-medium text-surface-900">{{employee.aadhaarNumber || '-'}}</p>
                    </div>
                    <div>
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">PAN Card</p>
                      <p class="text-xs font-medium text-surface-900 ">{{employee.panNumber || '-'}}</p>
                    </div>
                  </div>
               </div>
            </div>
          </div>

          <!-- Documents -->
          <div class="bg-white rounded-xl p-5 border border-surface-200 shadow-sm">
             <h3 class="text-xs font-medium text-surface-900  tracking-wide mb-4 flex items-center gap-2">
               <svg class="size-3.5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
               Employee Documents
             </h3>
             <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div *ngFor="let doc of documentList"
                     (click)="doc.data && previewFile(doc.data)"
                     class="flex items-center gap-3 p-3 rounded-lg border border-surface-100 bg-surface-50 hover:bg-white hover:border-primary-200 transition-all cursor-pointer group"
                     [class.opacity-40]="!doc.data"
                     [class.pointer-events-none]="!doc.data">
                   <div class="size-8 rounded-lg bg-white border border-surface-200 flex items-center justify-center shrink-0">
                      <svg class="size-4 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                   </div>
                   <div class="min-w-0">
                      <p class="text-[8px] font-medium text-surface-400  tracking-wide mb-0.5 truncate">{{ doc.label }}</p>
                      <p class="text-[10px] font-medium text-surface-900 truncate">{{ doc.data?.name || 'Missing' }}</p>
                   </div>
                </div>
             </div>
          </div>

          <!-- Assets -->
          <div class="bg-white rounded-xl p-5 border border-surface-200 shadow-sm">
             <h3 class="text-xs font-medium text-surface-900  tracking-wide mb-4 flex items-center gap-2">
               <svg class="size-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"/></svg>
               Assigned Assets
             </h3>
             <div *ngIf="employeeAssets.length === 0" class="text-center py-6 bg-surface-50 rounded-lg border border-dashed border-surface-200">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide">No assets assigned</p>
             </div>
             <div class="grid grid-cols-1 sm:grid-cols-2 gap-3" *ngIf="employeeAssets.length > 0">
                <div *ngFor="let asset of employeeAssets"
                     (click)="viewAsset(asset.id)"
                     class="flex items-center gap-3 p-3 rounded-lg border border-surface-100 bg-surface-50 hover:bg-white hover:border-primary-200 transition-all cursor-pointer group">
                   <div class="size-8 rounded-lg bg-white border border-surface-200 flex items-center justify-center shrink-0">
                      <svg class="size-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"/></svg>
                   </div>
                   <div class="min-w-0">
                      <p class="text-[8px] font-medium text-surface-400  tracking-wide mb-0.5 truncate">{{ asset.tag }}</p>
                      <p class="text-[10px] font-medium text-surface-900 truncate">{{ asset.name }}</p>
                   </div>
                </div>
             </div>
          </div>
        </div>

        <!-- Right Column -->
        <div class="lg:col-span-4 space-y-4">
           <!-- Payroll Summary -->
           <div class="bg-white rounded-xl p-5 border border-surface-200 shadow-sm">
              <h3 class="text-xs font-medium text-surface-900  tracking-wide mb-6 flex items-center gap-2">
                 <svg class="size-3.5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 6v12m-3-2.818l.879.659c1.546 1.16 3.74.322 4.232-1.233.511-1.611-.741-3.26-2.316-3.821-1.575-.561-2.827-2.209-2.316-3.82.493-1.556 2.686-2.394 4.232-1.234l.879.659" /></svg>
                 Payroll Summary
              </h3>

              <div class="space-y-6">
                 <div class="flex justify-between items-center pb-4 border-b border-surface-100">
                    <div>
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Monthly Gross</p>
                      <p class="text-xl font-medium text-surface-900">{{ employee.grossSalary | currency:'INR':'symbol':'1.0-0' }}</p>
                    </div>
                    <div class="text-right">
                       <p class="text-[10px] font-medium text-emerald-500  tracking-wide mb-1">Monthly Net</p>
                       <p class="text-xl font-medium text-emerald-600">{{ employee.netSalary | currency:'INR':'symbol':'1.0-0' }}</p>
                    </div>
                 </div>

                 <div class="space-y-4">
                    <div>
                       <p class="text-[8px] font-medium  tracking-wide text-surface-400 mb-2">Earnings Breakdown</p>
                       <div class="space-y-2">
                          <div *ngFor="let item of salaryEarnings" class="flex justify-between items-center text-[11px]">
                             <span class="font-medium text-surface-600">{{item.label}}</span>
                             <span class="font-medium text-surface-900">{{item.value | currency:'INR':'symbol':'1.0-0'}}</span>
                          </div>
                       </div>
                    </div>

                    <div>
                       <p class="text-[8px] font-medium  tracking-wide text-rose-400 mb-2">Deductions Breakdown</p>
                       <div class="space-y-2">
                          <div *ngFor="let item of salaryDeductions" class="flex justify-between items-center text-[11px]">
                             <span class="font-medium text-surface-600">{{item.label}}</span>
                             <span class="font-medium text-rose-600">-{{item.value | currency:'INR':'symbol':'1.0-0'}}</span>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
           </div>

           <!-- Tenure -->
           <div class="bg-white rounded-xl p-5 border border-surface-200 shadow-sm">
              <h3 class="text-xs font-medium text-surface-900  tracking-wide mb-4 flex items-center gap-2">
                 <svg class="size-3.5 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 Employment Tenure
              </h3>
              
              <div class="space-y-4">
                 <div>
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Joining Date</p>
                    <p class="text-xs font-medium text-surface-900">{{employee.joinDate | date:'longDate'}}</p>
                 </div>
                 <div>
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Status Since</p>
                    <p class="text-xs font-medium text-surface-900">{{employee.relievingDate || 'Currently Active'}}</p>
                 </div>
              </div>
           </div>
        </div>
      </div>

      <!-- Preview Modal -->
      <div *ngIf="previewDoc" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-surface-900/40 backdrop-blur-sm" (click)="previewDoc = null">
        <div class="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden border border-surface-200" (click)="$event.stopPropagation()">
          <div class="px-6 py-4 border-b border-surface-100 flex items-center justify-between">
            <h3 class="text-xs font-medium text-surface-900  tracking-wide">{{ previewDoc.name || 'Document Preview' }}</h3>
            <button (click)="previewDoc = null" class="text-surface-400 hover:text-surface-900">
              <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="p-6 bg-surface-50 flex items-center justify-center min-h-[300px]">
            <img *ngIf="isImage(previewDoc.type)" [src]="previewDoc.content || previewDoc.url" class="max-w-full max-h-[60vh] rounded-lg shadow-md border border-white">
            <div *ngIf="!isImage(previewDoc.type)" class="text-center space-y-4">
              <svg class="size-16 text-surface-300 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              <p class="text-xs font-medium text-surface-400  tracking-wide">Preview not available for this file type</p>
              <a [href]="previewDoc.url" target="_blank" class="inline-flex items-center gap-2 text-primary-600 font-medium text-[10px]  tracking-wide hover:text-primary-700">
                Open in new tab
                <svg class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
              </a>
            </div>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    :host { display: block; background-color: #f8fafc; min-height: 100vh; }
  `]
})
export class EmployeeViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private sanitizer = inject(DomSanitizer);
  private employeeService = inject(EmployeeService);
  private toast = inject(ToastService);
  private assetService = inject(AssetService);

  employee?: Employee;
  documentList: any[] = [];
  employeeAssets: any[] = [];
  salaryEarnings: { label: string; value: number }[] = [];
  salaryDeductions: { label: string; value: number }[] = [];
  previewDoc: EmployeeDocument | null = null;

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.employeeService.getEmployeeById(id).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.employee = res.data;
            this.loadDocuments(id);
            this.loadAssets(id);
            this.initializeDocumentList();
            this.initializeSalaryBreakdown();
          } else {
            this.toast.show('Employee profile not found', 'error');
            this.router.navigate(['/employees']);
          }
        },
        error: (err) => {
          this.toast.show('Access Denied: Error retrieving organizational nodes', 'error');
          this.router.navigate(['/employees']);
        }
      });
    }
  }

  loadAssets(id: string | number) {
    this.assetService.getEmployeeAssets(id.toString()).subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          this.employeeAssets = res.data;
        }
      }
    });
  }

  loadDocuments(id: string | number) {
    this.employeeService.getDocuments(id).subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          if (!this.employee) return;
          if (!this.employee.documents) this.employee.documents = {};
          const docs = this.employee.documents as any;

          res.data.forEach((doc: any) => {
            docs[doc.doc_type] = {
              name: doc.file_name,
              url: doc.file_url,
              size: doc.file_size,
              type: this.getMimeType(doc.file_name)
            };
          });
          this.initializeDocumentList();
        }
      }
    });
  }

  private getMimeType(fileName: string): string {
    if (fileName.endsWith('.pdf')) return 'application/pdf';
    if (fileName.endsWith('.docx')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if (fileName.match(/\.(jpg|jpeg|png)$/i)) return 'image/jpeg';
    return 'application/octet-stream';
  }

  initializeDocumentList() {
    if (!this.employee) return;
    const docs = this.employee.documents || {};
    this.documentList = [
      { label: 'Aadhaar Identity', data: docs.aadhaar },
      { label: 'Tax Identification', data: docs.pan },
      { label: 'Academic Artifacts', data: docs.certificate },
      { label: 'Residential Proof', data: docs.addressProof }
    ];
  }

  initializeSalaryBreakdown() {
    if (!this.employee) return;
    const gross = Number(this.employee.grossSalary);

    const basic = Math.round(gross * 0.50);
    const hra = Math.round(gross * 0.20);
    const da = Math.round(gross * 0.10);
    const conveyance = 1600;
    const specialAllowance = Math.round(gross * 0.10);
    const medical = Math.round(gross - basic - hra - da - conveyance - specialAllowance);

    this.salaryEarnings = [
      { label: 'Basic Salary', value: basic },
      { label: 'House Rent Allowance', value: hra },
      { label: 'Dearness Allowance', value: da },
      { label: 'Conveyance', value: conveyance },
      { label: 'Special Allowance', value: specialAllowance },
      { label: 'Medical Benefits', value: medical }
    ];

    const pf = Math.round(basic * 0.12);
    const esi = Math.round(gross * 0.0075);
    const professionalTax = 200;
    const tds = Math.round(gross * 0.05);

    this.salaryDeductions = [
      { label: 'Provident Fund', value: pf },
      { label: 'ESI Contribution', value: esi },
      { label: 'Professional Tax', value: professionalTax },
      { label: 'Income Tax (TDS)', value: tds }
    ];
  }

  previewFile(doc: EmployeeDocument) {
    this.previewDoc = doc;
  }

  isImage(type: string): boolean {
    return type?.startsWith('image/');
  }

  goBack() {
    this.router.navigate(['/employees']);
  }

  editEmployee() {
    this.router.navigate(['/employees/edit', this.employee?.id]);
  }

  deleteEmployee() {
    if (this.employee && confirm(`Are you sure you want to permanently delete ${this.employee.name}?`)) {
      this.employeeService.deleteEmployee(this.employee.id).subscribe({
        next: (res) => {
          if (res.success) {
            this.toast.show('Employee deleted successfully', 'success');
            this.router.navigate(['/employees']);
          }
        },
        error: (err) => {
          this.toast.show('Failed to delete employee', 'error');
        }
      });
    }
  }

  deactivateEmployee() {
    if (this.employee && confirm(`Are you sure you want to deactivate ${this.employee.name}?`)) {
      this.employeeService.updateEmployeeStatus(this.employee.id, 'Inactive').subscribe({
        next: (res) => {
          if (res.success) {
            this.toast.show('Employee deactivated successfully', 'success');
            this.employee!.status = 'Inactive';
          }
        },
        error: (err) => {
          this.toast.show('Failed to deactivate employee', 'error');
        }
      });
    }
  }

  activateEmployee() {
    if (this.employee && confirm(`Are you sure you want to activate ${this.employee.name}?`)) {
      this.employeeService.updateEmployeeStatus(this.employee.id, 'Active').subscribe({
        next: (res) => {
          if (res.success) {
            this.toast.show('Employee activated successfully', 'success');
            this.employee!.status = 'Active';
          }
        },
        error: (err) => {
          this.toast.show('Failed to activate employee', 'error');
        }
      });
    }
  }

  openAttendance() {
    if (this.employee) {
      this.router.navigate(['/attendance', this.employee.id, 'insights']);
    }
  }

  viewAsset(assetId: string | number) {
    this.router.navigate(['/assets/employee', assetId]);
  }
}




