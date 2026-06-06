import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StepperComponent, Step } from '../../../shared/ui/stepper/stepper.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { EmailService } from '../../../core/services/email.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { Employee, EmployeeDocument } from '../../../core/models/employee.model';
import { NavService } from '../../../core/services/nav.service';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, FormsModule, StepperComponent, InputComponent, ButtonComponent],
  template: `
    <div class="w-full p-4 sm:p-6 lg:p-8">
      <div class="flex items-center gap-3 mb-5">
        <button (click)="goBack()" class="p-1.5 rounded-lg hover:bg-surface-100 transition-all text-surface-400">
          <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </button>
        <div>
          <h1 class="text-[1.2em] font-medium text-surface-900 leading-tight">
            {{ isEditMode ? 'Edit Employee' : 'Add New Employee' }}
          </h1>
          <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">Follow the steps to complete the employee profile verification and setup.</p>
        </div>
      </div>

      <app-stepper [steps]="steps" [(activeIndex)]="activeIndex" (complete)="saveEmployee()">
        
        <!-- Step 1: Basic Information -->
        <div *ngIf="activeIndex === 0" class="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <app-input label="Employee ID" [(ngModel)]="employee.employeeId" name="employeeId" [required]="true" [disabled]="isEditMode" size="md" (ngModelChange)="validateSteps()"></app-input>
            <app-input label="Full Name" [(ngModel)]="employee.name" name="name" [required]="true" size="md" (ngModelChange)="validateSteps()"></app-input>
            <app-input label="Professional Role" [(ngModel)]="employee.role" name="role" [required]="true" [disabled]="!isAllowedToEditRole()" size="md" (ngModelChange)="validateSteps()"></app-input>
            <app-input label="Department" [(ngModel)]="employee.department" name="department" [required]="true" size="md" (ngModelChange)="validateSteps()"></app-input>
            <app-input label="Designation" [(ngModel)]="employee.designation" name="designation" [required]="true" size="md" (ngModelChange)="validateSteps()"></app-input>
            <app-input label="Branch" [(ngModel)]="employee.branch" name="branch" [required]="true" size="md" (ngModelChange)="validateSteps()"></app-input>
            
            <div class="flex flex-col gap-3">
              <label class="text-[10px] font-medium text-surface-400  tracking-wide">Employment Status</label>
              <div class="flex gap-2">
                <button *ngFor="let s of ['Active', 'Inactive', 'On Leave']"
                        (click)="employee.status = $any(s); validateSteps()"
                        class="flex-1 py-2.5 rounded-xl text-caption font-medium transition-all border-2"
                        [class.bg-primary-50]="employee.status === s"
                        [class.border-primary-600]="employee.status === s"
                        [class.text-primary-700]="employee.status === s"
                        [class.border-surface-100]="employee.status !== s"
                        [class.text-surface-600]="employee.status !== s"
                        [class.bg-white]="employee.status !== s">
                  {{ s }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Contact & Verification -->
        <div *ngIf="activeIndex === 1" class="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <app-input label="Work Email" [(ngModel)]="employee.email" name="email" type="email" [required]="true" size="md" (ngModelChange)="validateSteps()"></app-input>
            <app-input label="Personal Email" [(ngModel)]="employee.personalEmail" name="personalEmail" type="email" size="md"></app-input>
            <app-input label="Phone Number" [(ngModel)]="employee.phoneNumber" name="phoneNumber" type="tel" [required]="true" size="md" maxlength="10" inputmode="numeric" [error]="errors.phoneNumber" (ngModelChange)="validateSteps()"></app-input>
            
            <div class="space-y-3 md:col-span-2 bg-surface-50 p-4 rounded-xl border border-surface-100">
              <h3 class="text-[10px] font-medium text-surface-900  tracking-wide flex items-center gap-2">
                <div class="size-6 rounded-lg bg-primary-600 text-surface-900 flex items-center justify-center shadow-lg shadow-primary-500 shrink-0">
                   <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>
                </div>
                Identity Verification
              </h3>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <!-- Aadhaar -->
                <div class="space-y-3">
                   <div class="flex items-end gap-2">
                      <div class="flex-1">
                        <app-input class="text-value text-[0.6em]" label="Aadhaar (UIDAI Card) Number" [(ngModel)]="employee.aadhaarNumber" name="aadhaarNumber" [disabled]="isVerified('aadhaarNumber')" [noMargin]="true" size="md" maxlength="12" inputmode="numeric" [error]="errors.aadhaarNumber" (ngModelChange)="validateSteps()"></app-input>
                      </div>
                      <app-button *ngIf="!isVerified('aadhaarNumber') && !isOtpSent('aadhaarNumber')" size="sm" (onClick)="sendOtp('aadhaarNumber')">Verify</app-button>
                      <div *ngIf="isVerified('aadhaarNumber')" class="mb-3 text-success-600 flex items-center gap-1 font-medium text-[10px] ">
                        <svg class="size-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"/></svg>
                        Verified
                      </div>
                   </div>
                   <div *ngIf="isOtpSent('aadhaarNumber') && !isVerified('aadhaarNumber')" class="space-y-2 animate-in slide-in-from-top-2">
                      <div class="flex items-end gap-2">
                        <app-input class="text-value" label="Enter OTP" [(ngModel)]="otpInputs.aadhaarNumber" name="aadhaarOtp" class="flex-1" [noMargin]="true" size="md"></app-input>
                        <app-button size="sm" variant="secondary" (onClick)="confirmOtp('aadhaarNumber')">OK</app-button>
                      </div>
                      <div class="flex justify-between items-center px-1">
                        <span *ngIf="timers['aadhaarNumber'] > 0" class="text-[10px] font-medium text-surface-400">Resend in 00:{{ timers['aadhaarNumber'] | number:'2.0-0' }}</span>
                        <button *ngIf="timers['aadhaarNumber'] === 0" (click)="sendOtp('aadhaarNumber')" class="text-[10px] font-medium text-primary-600  tracking-wide hover:text-primary-700 flex items-center gap-1">
                          <svg class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                          Resend OTP
                        </button>
                      </div>
                   </div>
                </div>

                <!-- PAN -->
                <div class="space-y-3">
                   <div class="flex items-end gap-2">
                      <div class="flex-1">
                        <app-input class="text-value" label="PAN (Tax ID Card) Number" [(ngModel)]="employee.panNumber" name="panNumber" [disabled]="isVerified('panNumber')" [noMargin]="true" size="md" maxlength="10" [error]="errors.panNumber" (ngModelChange)="validateSteps()"></app-input>
                      </div>
                      <app-button *ngIf="!isVerified('panNumber') && !isOtpSent('panNumber')" size="sm" (onClick)="sendOtp('panNumber')">Verify</app-button>
                      <div *ngIf="isVerified('panNumber')" class="mb-3 text-success-600 flex items-center gap-1 font-medium text-[10px] ">
                        <svg class="size-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"/></svg>
                        Verified
                      </div>
                   </div>
                   <div *ngIf="isOtpSent('panNumber') && !isVerified('panNumber')" class="space-y-2 animate-in slide-in-from-top-2">
                      <div class="flex items-end gap-2">
                        <app-input label="Enter OTP" [(ngModel)]="otpInputs.panNumber" name="panOtp" class="flex-1" [noMargin]="true" size="md"></app-input>
                        <app-button size="sm" variant="secondary" (onClick)="confirmOtp('panNumber')">OK</app-button>
                      </div>
                      <div class="flex justify-between items-center px-1">
                        <span *ngIf="timers['panNumber'] > 0" class="text-[10px] font-medium text-surface-400">Resend in 00:{{ timers['panNumber'] | number:'2.0-0' }}</span>
                        <button *ngIf="timers['panNumber'] === 0" (click)="sendOtp('panNumber')" class="text-[10px] font-medium text-primary-600  tracking-wide hover:text-primary-700 flex items-center gap-1">
                          <svg class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                          Resend OTP
                        </button>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 3: Bank Details -->
        <div *ngIf="activeIndex === 2" class="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <app-input label="Bank Name" [(ngModel)]="employee.bankName" name="bankName" [required]="true" size="md" (ngModelChange)="validateSteps()"></app-input>
            <app-input label="Account Number" [(ngModel)]="employee.accountNumber" name="accountNumber" [required]="true" size="md" [error]="errors.accountNumber" (ngModelChange)="validateSteps()"></app-input>
            <app-input label="IFSC Code" [(ngModel)]="employee.ifscCode" name="ifscCode" [required]="true" size="md" [error]="errors.ifscCode" (ngModelChange)="validateSteps()"></app-input>
          </div>
        </div>

        <!-- Step 4: Documents Upload -->
        <div *ngIf="activeIndex === 3" class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div *ngFor="let docType of documentTypes" class="p-6 rounded-xl border-2 border-dashed border-surface-200 hover:border-primary-400 hover:bg-primary-50/20 transition-all group relative">
              <div class="flex flex-col items-center text-center">
                <div class="size-12 rounded-xl bg-surface-100 text-surface-400 flex items-center justify-center mb-4 group-hover:bg-primary-100 group-hover:text-primary-600 transition-colors">
                  <svg *ngIf="!employee.documents?.[docType.key]" class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                  <svg *ngIf="employee.documents?.[docType.key]" class="size-6 text-success-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <h4 class="text-xs font-medium text-surface-900  tracking-wide mb-1">{{ docType.label }}</h4>
                <div *ngIf="editingKey !== docType.key" class="flex items-center justify-center gap-1 group/name">
                  <p class="text-[10px] text-surface-500 mb-4">{{ getDocName(employee.documents?.[docType.key]) || 'Upload .docx, PDF or Images' }}</p>
                </div>
                
                <div *ngIf="editingKey === docType.key" class="mb-4 flex items-center gap-2 relative z-30">
                  <input #renameInput [value]="getDocName(employee.documents?.[docType.key])" 
                         (blur)="saveRename(docType.key, renameInput.value)"
                         (keyup.enter)="saveRename(docType.key, renameInput.value)"
                         class="text-[10px] p-1 border border-primary-300 rounded bg-white w-32 font-medium focus:ring-1 focus:ring-primary-500 outline-none">
                </div>
                
                <input *ngIf="!employee.documents?.[docType.key]" type="file" (change)="onFileSelected($event, docType.key)" class="absolute inset-0 opacity-0 cursor-pointer z-10" accept=".docx,.pdf,image/*">
                
                <div *ngIf="employee.documents?.[docType.key]" class="flex gap-1.5 relative z-30">
                   <app-button variant="secondary" size="sm" (onClick)="$event.stopPropagation(); startRename(docType.key)">Rename</app-button>
                   <app-button variant="secondary" size="sm" (onClick)="$event.stopPropagation(); removeFile(docType.key)">Remove</app-button>
                   <app-button size="sm" (onClick)="$event.stopPropagation(); previewFile(docType.key)">Preview</app-button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 5: Employment & Salary -->
        <div *ngIf="activeIndex === 4" class="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <app-input label="Date of Joining" [(ngModel)]="employee.joinDate" name="joinDate" type="date" [required]="true" size="md" (ngModelChange)="validateSteps()"></app-input>
            <app-input label="Relieving Date" [(ngModel)]="employee.relievingDate" name="relievingDate" type="date" size="md"></app-input>
            <app-input label="Gross Salary" [(ngModel)]="employee.grossSalary" name="grossSalary" type="number" [required]="true" size="md" (ngModelChange)="validateSteps()"></app-input>
            <app-input label="Net Payable Salary" [(ngModel)]="employee.netSalary" name="netSalary" type="number" [required]="true" size="md" (ngModelChange)="validateSteps()"></app-input>
          </div>
          
          <div class="p-6 bg-primary-50 border border-primary-100 rounded-xl">
              <div class="flex gap-4">
                <div class="size-10 rounded-xl bg-primary-600 text-surface-900 flex items-center justify-center shrink-0 shadow-lg shadow-primary-200">
                   <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div>
                   <h4 class="text-emerald-700 font-medium  tracking-wide text-[10px] mb-1">Ready to Finalize</h4>
                   <p class="text-primary-700 text-xs leading-relaxed">Review the information and documents provided. Once saved, the profile will be available for management.</p>
                </div>
              </div>
          </div>
        </div>

      </app-stepper>

      <!-- Global Preview Modal -->
      <div *ngIf="previewDoc" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-surface-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden border border-surface-100 flex flex-col max-h-[90vh]">
              <div class="p-4 border-b border-surface-100 flex items-center justify-between">
                  <h3 class="text-xs font-medium  tracking-wide text-surface-900">Document Preview: {{ getDocName(previewDoc) }}</h3>
                  <button (click)="previewDoc = null" class="p-2 hover:bg-surface-50 rounded-xl transition-colors">
                    <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
              </div>
              <div class="flex-1 overflow-auto bg-surface-50 p-8 flex flex-col items-center justify-center min-h-[400px]">
                  <div *ngIf="getDocName(previewDoc)?.endsWith('.docx')" class="w-full max-w-md bg-white p-10 shadow-lg border border-surface-200 rounded-lg">
                      <div class="flex items-center gap-4 mb-6 pb-6 border-b border-dashed border-surface-100">
                         <div class="size-10 rounded bg-white text-blue-600 flex items-center justify-center">
                           <svg class="size-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
                         </div>
                         <div>
                            <p class="text-xs font-medium  text-surface-400">Microsoft Word Document</p>
                             <p class="text-sm font-medium text-surface-900">{{ getDocName(previewDoc) }}</p>
                         </div>
                      </div>
                      <div class="space-y-4">
                         <div class="h-4 bg-surface-50 rounded w-full"></div>
                         <div class="h-4 bg-surface-50 rounded w-5/6"></div>
                         <div class="h-4 bg-surface-50 rounded w-4/6"></div>
                         <div class="h-32 bg-surface-25 rounded w-full border border-dashed border-surface-100 flex items-center justify-center">
                            <p class="text-[10px] font-medium  text-surface-300 tracking-tighter">Content Preview Simulation</p>
                         </div>
                         <div class="h-4 bg-surface-50 rounded w-full mt-6"></div>
                      </div>
                  </div>
                  <div *ngIf="!getDocName(previewDoc)?.endsWith('.docx')" class="w-full h-full flex items-center justify-center">
                      <img *ngIf="previewDoc.type?.startsWith('image/')" [src]="previewDoc.content || previewDoc.url" class="max-w-full max-h-full rounded shadow-xl">
                      <div *ngIf="previewDoc.type === 'application/pdf'" class="text-center">
                        <svg class="size-16 text-red-500 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clip-rule="evenodd"/></svg>
                        <p class="font-medium text-surface-900">PDF Document: {{ getDocName(previewDoc) }}</p>
                        <p class="text-xs text-surface-500 mt-2">Cannot render PDF directly in simulation.</p>
                      </div>
                  </div>
              </div>
          </div>
      </div>
    </div>
    `
})
export class EmployeeFormComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);
  private emailService = inject(EmailService);
  private employeeService = inject(EmployeeService);
  private navService = inject(NavService);

  isAllowedToEditRole(): boolean {
    const actualRole = this.navService.getActualRole();
    return actualRole === 'super-admin' || actualRole === 'admin';
  }

  isEditMode = false;
  activeIndex = 0;
  employee: Employee = this.getInitialEmployee();
  previewDoc: EmployeeDocument | null = null;
  editingKey: string | null = null;

  documentTypes = [
    { label: 'Aadhaar (UIDAI ID) Card', key: 'aadhaar' as keyof Employee['documents'] },
    { label: 'PAN (Tax ID) Card', key: 'pan' as keyof Employee['documents'] },
    { label: 'Educational Certificate', key: 'certificate' as keyof Employee['documents'] },
    { label: 'Address Proof', key: 'addressProof' as keyof Employee['documents'] }
  ];

  verifications: any = {
    aadhaarNumber: { verified: false, otpSent: false, expectedOtp: null },
    panNumber: { verified: false, otpSent: false, expectedOtp: null }
  };
  otpInputs = { aadhaarNumber: '', panNumber: '' };
  timers: any = { aadhaarNumber: 0, panNumber: 0 };
  private timerIntervals: any = { aadhaarNumber: null, panNumber: null };

  steps: Step[] = [
    { label: 'Basic Info', description: 'Core ID & Professional Role', isValid: false },
    { label: 'Identity & Contact Info', description: 'Identity & Communication', isValid: false },
    { label: 'Financial', description: 'Bank Account Details', isValid: false },
    { label: 'Documents', description: 'Upload Proofs & Certs', isValid: true }, // Not mandatory for prototype
    { label: 'Employment', description: 'Salary & Tenure Info', isValid: false }
  ];

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEditMode = true;
      this.employeeService.getEmployeeById(id).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            const data = res.data;
            if (data.joinDate) {
              data.joinDate = new Date(data.joinDate).toISOString().split('T')[0];
            }
            if (data.relievingDate) {
              data.relievingDate = new Date(data.relievingDate).toISOString().split('T')[0];
            }
            this.employee = { ...data };
            this.loadDocuments(id);
            this.resetVerifications(true);
            this.validateSteps();
          }
        },
        error: (err) => {
          this.toast.show('Failed to fetch employee details', 'error');
          this.router.navigate(['/employees']);
        }
      });
    }
    this.validateSteps();
  }

  ngOnDestroy() {
    if (this.timerIntervals.aadhaarNumber) clearInterval(this.timerIntervals.aadhaarNumber);
    if (this.timerIntervals.panNumber) clearInterval(this.timerIntervals.panNumber);
  }

  loadDocuments(employeeId: string | number) {
    this.employeeService.getDocuments(employeeId).subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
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

  getInitialEmployee(): Employee {
    return {
      id: 0,
      employeeId: '',
      name: '',
      role: '',
      department: '',
      designation: '',
      branch: '',
      status: 'Active',
      email: '',
      phoneNumber: '',
      joinDate: new Date().toISOString().split('T')[0],
      grossSalary: 0,
      netSalary: 0,
      documents: {}
    };
  }

  pendingDocuments: any[] = [];
  errors = {
    phoneNumber: '',
    aadhaarNumber: '',
    panNumber: '',
    accountNumber: '',
    ifscCode: ''
  };

  onFileSelected(event: any, key: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e: any) => {
      if (!this.employee.documents) this.employee.documents = {};
      const docs = this.employee.documents as any;

      const docData = {
        name: file.name,
        url: `https://storage.infraerp.com/documents/${file.name}`, // Simulated URL
        size: file.size,
        type: file.type || this.getMimeType(file.name),
        content: e.target.result // Keep for local preview
      };

      docs[key] = docData;

      if (this.isEditMode) {
        this.employeeService.uploadDocument(this.employee.id, {
          docType: key,
          fileName: docData.name,
          fileUrl: docData.url,
          fileSize: docData.size
        }).subscribe({
          next: () => this.toast.show(`${file.name} uploaded successfully`, 'success'),
          error: () => this.toast.show(`Failed to upload ${file.name}`, 'error')
        });
      } else {
        this.pendingDocuments.push({ ...docData, docType: key });
        this.toast.show(`${file.name} added to queue`, 'info');
      }
    };
    reader.readAsDataURL(file);
  }

  removeFile(key: any) {
    if (this.employee.documents) {
      delete this.employee.documents[key as keyof Employee['documents']];
      this.toast.show('File removed', 'info');
    }
  }

  previewFile(key: any) {
    const doc = this.employee.documents?.[key as keyof Employee['documents']];
    if (doc) {
      this.previewDoc = doc as any;
    }
  }

  startRename(key: string) {
    this.editingKey = key;
  }

  saveRename(key: string, newName: string) {
    if (this.employee.documents && (this.employee.documents as any)[key]) {
      (this.employee.documents as any)[key].name = newName;
      this.toast.show('Document renamed', 'success');
    }
    this.editingKey = null;
  }

  isVerified(key: string): boolean {
    return this.verifications[key].verified;
  }

  isOtpSent(key: string): boolean {
    return this.verifications[key].otpSent;
  }

  sendOtp(key: string) {
    if (!this.employee[key as keyof Employee]) {
      this.toast.show(`Please enter ${key === 'aadhaarNumber' ? 'Aadhaar' : 'PAN'} number`, 'error');
      return;
    }
    const otp = this.emailService.sendOtp(this.employee.email || 'hr@company.com', key);
    this.verifications[key].expectedOtp = otp;
    this.verifications[key].otpSent = true;

    // Simulation: Auto-fill OTP for prototype testing
    setTimeout(() => {
      this.otpInputs[key as keyof typeof this.otpInputs] = otp;
      this.toast.show('Simulation: OTP auto-filled', 'info');
    }, 800);

    this.startTimer(key);
    this.toast.show('OTP sent for verification', 'info');
  }

  private startTimer(key: string) {
    if (this.timerIntervals[key]) clearInterval(this.timerIntervals[key]);
    this.timers[key] = 60;
    this.timerIntervals[key] = setInterval(() => {
      if (this.timers[key] > 0) {
        this.timers[key]--;
      } else {
        clearInterval(this.timerIntervals[key]);
      }
    }, 1000);
  }

  confirmOtp(key: string) {
    if (this.otpInputs[key as keyof typeof this.otpInputs] === this.verifications[key].expectedOtp) {
      this.verifications[key].verified = true;
      if (this.timerIntervals[key]) clearInterval(this.timerIntervals[key]);
      this.timers[key] = 0;
      this.toast.show('Verification successful', 'success');
      this.validateSteps();
    } else {
      this.toast.show('Invalid OTP', 'error');
    }
  }

  resetVerifications(asVerified = false) {
    this.verifications = {
      aadhaarNumber: { verified: asVerified, otpSent: false, expectedOtp: null },
      panNumber: { verified: asVerified, otpSent: false, expectedOtp: null }
    };
  }

  validateSteps() {
    this.steps[0].isValid = !!(this.employee.employeeId && this.employee.name && this.employee.role && this.employee.department && this.employee.designation && this.employee.branch);

    const phoneDigits = (this.employee.phoneNumber || '').replace(/\D/g, '');
    const aadhaarDigits = (this.employee.aadhaarNumber || '').replace(/\D/g, '');
    const panAlphanum = (this.employee.panNumber || '').replace(/[^a-zA-Z0-9]/g, '');

    // Phone Validation
    if (this.employee.phoneNumber && phoneDigits.length !== 10) {
      this.errors.phoneNumber = 'Phone number must be exactly 10 digits';
    } else {
      this.errors.phoneNumber = '';
    }

    // Aadhaar Validation
    if (this.employee.aadhaarNumber && aadhaarDigits.length !== 12) {
      this.errors.aadhaarNumber = 'Aadhaar must be exactly 12 digits';
    } else {
      this.errors.aadhaarNumber = '';
    }

    // PAN Validation
    if (this.employee.panNumber && panAlphanum.length !== 10) {
      this.errors.panNumber = 'PAN must be exactly 10 characters';
    } else {
      this.errors.panNumber = '';
    }

    // Account Number Validation
    const accDigits = (this.employee.accountNumber || '').replace(/\D/g, '');
    if (this.employee.accountNumber && (accDigits.length < 9 || accDigits.length > 18)) {
      this.errors.accountNumber = 'Account number must be between 9 and 18 digits';
    } else {
      this.errors.accountNumber = '';
    }

    // IFSC Validation
    const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (this.employee.ifscCode && !ifscPattern.test(this.employee.ifscCode)) {
      this.errors.ifscCode = 'Invalid IFSC format (e.g. SBIN0001234)';
    } else {
      this.errors.ifscCode = '';
    }

    const isPhoneValid = phoneDigits.length === 10;
    const isAadhaarValid = aadhaarDigits.length === 12;
    const isPanValid = panAlphanum.length === 10;
    const isAccValid = accDigits.length >= 9 && accDigits.length <= 18;
    const isIfscValid = ifscPattern.test(this.employee.ifscCode || '');

    this.steps[1].isValid = !!(this.employee.email && isPhoneValid && this.verifications.aadhaarNumber.verified && this.verifications.panNumber.verified);
    this.steps[2].isValid = !!(this.employee.bankName && isAccValid && isIfscValid);
    this.steps[3].isValid = true;
    this.steps[4].isValid = !!(this.employee.joinDate && this.employee.grossSalary > 0);
  }

  saveEmployee() {
    if (!this.steps.every(s => s.isValid)) {
      this.toast.show('Please complete all required fields', 'error');
      return;
    }

    const action = this.isEditMode
      ? this.employeeService.updateEmployee(this.employee.id, this.employee)
      : this.employeeService.addEmployee(this.employee);

    action.subscribe({
      next: (res) => {
        if (res.success) {
          const empId = res.data?.id || this.employee.id;

          // Process pending documents if any
          if (this.pendingDocuments.length > 0) {
            this.pendingDocuments.forEach(doc => {
              this.employeeService.uploadDocument(empId, {
                docType: doc.docType,
                fileName: doc.name,
                fileUrl: doc.url,
                fileSize: doc.size
              }).subscribe();
            });
          }

          this.toast.show(`Employee ${this.isEditMode ? 'updated' : 'created'} successfully`, 'success');
          this.router.navigate(['/employees']);
        } else {
          this.toast.show(res.message || 'Operation failed', 'error');
        }
      },
      error: (err) => {
        console.error('API Error:', err);
        this.toast.show(err.error?.message || `Failed to ${this.isEditMode ? 'update' : 'create'} employee`, 'error');
      }
    });
  }

  goBack() {
    this.router.navigate(['/employees']);
  }

  getDocName(doc: any): string | undefined {
    if (!doc) return undefined;
    return doc.name || doc.fileName;
  }
}



