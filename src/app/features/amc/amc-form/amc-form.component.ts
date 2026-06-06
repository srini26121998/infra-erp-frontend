import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StepperComponent, Step } from '../../../shared/ui/stepper/stepper.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { AMCService } from '../../../core/services/amc.service';

@Component({
  selector: 'app-amc-form',
  standalone: true,
  imports: [CommonModule, FormsModule, StepperComponent, InputComponent, CardComponent, ModalComponent],
  template: `
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- PAGE HEADER -->
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <button (click)="goBack()" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all cursor-pointer shrink-0" title="Go back">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
              <div>
                <div class="flex items-center gap-2 mb-1">
                  <span class="px-2 py-0.5 bg-white border border-surface-200 rounded-md text-[10px] font-medium  tracking-wide text-surface-900">Service & Maintenance</span>
                  <span class="text-[11px] font-medium text-surface-400  tracking-tight">Ref: {{amc.amcNumber}}</span>
                </div>
                <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">
                  Agreement <span class="text-surface-900">{{ isViewMode ? 'Governance' : (isEditMode ? 'Modification' : 'Provisioning') }}</span>
                </h1>
              </div>
            </div>
            
            <div class="flex items-center gap-3 shrink-0">
              <span class="px-3 py-1.5 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  tracking-wide text-surface-900 flex items-center gap-2 shadow-sm">
                <span class="size-1.5 rounded-full bg-surface-400 animate-pulse"></span>
                {{amc.status}}
              </span>
              <div class="h-6 w-px bg-surface-200 hidden lg:block"></div>
              <div class="flex flex-wrap gap-2">
                <button *ngIf="isViewMode" (click)="isViewMode = false; isEditMode = true" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all cursor-pointer" title="Modify Record">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                </button>
                <button (click)="handleAction('export')" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all cursor-pointer" title="Export Ledger">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                </button>
                <button (click)="handleAction('audit')" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all cursor-pointer" title="System Audit">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                </button>
              </div>
            </div>
          </div>

          <!-- View Mode: Tactical Dashboard -->
          <div *ngIf="isViewMode" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <!-- Main Content -->
            <div class="lg:col-span-8 space-y-6">
              <div class="bg-white rounded-xl border border-surface-200 p-6 shadow-sm">
                <div class="space-y-6">
                  <div class="flex items-center gap-6 pb-6 border-b border-surface-50">
                    <div class="size-16 rounded-xl bg-surface-50 flex items-center justify-center text-2xl font-medium text-surface-900 border border-surface-200 shrink-0">
                      {{(amc.amcName || '?')[0].toUpperCase()}}
                    </div>
                    <div>
                      <h2 class="text-2xl font-medium tracking-tight text-surface-900  leading-tight">{{amc.amcName || 'Untitled Contract'}}</h2>
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide mt-1 leading-none">Client Partner: {{amc.customer || 'N/A'}}</p>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                    <div class="space-y-1.5">
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide">Service Scope</p>
                      <p class="text-xs font-medium text-surface-900 ">{{amc.amcType || 'N/A'}}</p>
                    </div>
                    <div class="space-y-1.5">
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide">Client Partner</p>
                      <p class="text-xs font-medium text-surface-900 ">{{amc.customer || 'N/A'}}</p>
                    </div>
                    <div class="space-y-1.5">
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide">Billing Cadence</p>
                      <p class="text-xs font-medium text-surface-900 ">{{amc.paymentFrequency || 'N/A'}}</p>
                    </div>
                    <div class="space-y-1.5">
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide">Agreement Value</p>
                      <p class="text-xs font-medium text-surface-900 ">{{amc.totalAmcValue | currency:'INR':'symbol-narrow':'1.0-0'}}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div class="bg-white rounded-xl border border-surface-200 p-6 shadow-sm space-y-6">
                    <h3 class="text-[10px] font-medium text-surface-400  tracking-wide flex items-center gap-2">
                       <span class="size-1.5 rounded-full bg-surface-300"></span> Service Level Commitments (SLA)
                    </h3>
                    <div class="space-y-4">
                       <div class="flex justify-between items-center">
                          <span class="text-[10px] font-medium text-surface-400  tracking-wide">Initial Response SLA</span>
                          <span class="text-[11px] font-medium text-surface-900 ">{{amc.responseTimeSLA}} Hours</span>
                       </div>
                       <div class="flex justify-between items-center">
                          <span class="text-[10px] font-medium text-surface-400  tracking-wide">Resolution Commitment SLA</span>
                          <span class="text-[11px] font-medium text-surface-900 ">{{amc.resolutionTimeSLA}} Hours</span>
                       </div>
                       <div class="flex justify-between items-center">
                          <span class="text-[10px] font-medium text-surface-400  tracking-wide">Breach Penalty per Hour</span>
                          <span class="text-[11px] font-medium text-rose-600 ">{{amc.penaltyPerHour | currency:'INR':'symbol-narrow':'1.0-0'}}/Hr</span>
                       </div>
                    </div>
                 </div>

                 <div class="bg-white rounded-xl border border-surface-200 p-6 shadow-sm space-y-6">
                    <h3 class="text-[10px] font-medium text-surface-400  tracking-wide flex items-center gap-2">
                       <span class="size-1.5 rounded-full bg-surface-300"></span> Contract Duration & Timeline
                    </h3>
                    <div class="space-y-4">
                       <div class="flex justify-between items-center">
                          <span class="text-[10px] font-medium text-surface-400  tracking-wide">Start Date</span>
                          <span class="text-[11px] font-medium text-surface-900 ">{{amc.startDate | date:'mediumDate'}}</span>
                       </div>
                       <div class="flex justify-between items-center">
                          <span class="text-[10px] font-medium text-surface-400  tracking-wide">Expiration Date</span>
                          <span class="text-[11px] font-medium text-surface-900 ">{{amc.endDate | date:'mediumDate'}}</span>
                       </div>
                       <div class="flex justify-between items-center">
                          <span class="text-[10px] font-medium text-surface-400  tracking-wide">Automatic Renewal</span>
                          <span class="text-[11px] font-medium text-surface-900 ">{{amc.autoRenewal ? 'ENABLED' : 'MANUAL_ONLY'}}</span>
                       </div>
                    </div>
                 </div>
              </div>
            </div>

            <!-- Sidebar Info -->
            <div class="lg:col-span-4 space-y-6">
               <div class="bg-white rounded-xl border border-surface-200 p-6 shadow-sm">
                  <div class="space-y-6">
                     <h3 class="text-[10px] font-medium text-surface-400  tracking-wide border-b border-surface-100 pb-4">Service SLA Policy</h3>
                     <div class="flex items-center gap-4">
                        <div class="size-12 rounded-xl bg-surface-50 border border-surface-200 flex items-center justify-center shrink-0">
                           <svg class="size-6 text-surface-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <div>
                           <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Response Commitment</p>
                           <p class="text-xl font-medium text-surface-900 tracking-tight">{{amc.responseTimeSLA}} Hours Guaranteed</p>
                        </div>
                     </div>
                     <div class="pt-4 mt-6 border-t border-surface-100">
                        <button (click)="router.navigate(['/amc/tickets/new'], {queryParams: {customer: amc.customer}})" class="w-full py-2.5 bg-white border border-surface-200 rounded-xl text-[10px] font-medium text-surface-900  tracking-wide transition-all hover:bg-surface-50 active:scale-95">Create Service Ticket</button>
                     </div>
                  </div>
               </div>

               <div class="bg-white rounded-xl border border-surface-200 p-6 shadow-sm space-y-4">
                  <div class="flex items-center gap-3">
                     <div class="size-8 rounded-lg bg-surface-50 flex items-center justify-center border border-surface-200">
                        <svg class="size-4 text-surface-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 12l2 2 4-4" /></svg>
                     </div>
                     <h3 class="text-[10px] font-medium text-surface-400  tracking-wide">Compliance Status</h3>
                  </div>
                  <p class="text-xs font-medium text-surface-500 leading-relaxed">System has verified all SLA parameters against the base contract. Asset is compliant with {{amc.amcType}} criteria.</p>
               </div>
            </div>
          </div>

          <!-- Edit/Add Mode: Stepper -->
          <app-stepper *ngIf="!isViewMode" [steps]="steps" [(activeIndex)]="activeIndex" (complete)="saveAmc()">
            
            <!-- Step 1: Basic Information -->
            <div *ngIf="activeIndex === 0" class="space-y-8">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <app-input label="Service Agreement Reference ID" [(ngModel)]="amc.amcNumber" name="amcNumber" [required]="true" (ngModelChange)="validateSteps()" icon="tag"></app-input>
                <app-input label="Agreement Title" [(ngModel)]="amc.amcName" name="amcName" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="description"></app-input>
                <app-input label="Client / Partner Name" [(ngModel)]="amc.customer" name="customer" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="business"></app-input>
                <div class="flex flex-col gap-2">
                  <label class="text-xs font-medium text-surface-400  tracking-wide">Service Scope</label>
                  <select [(ngModel)]="amc.amcType" name="amcType" [disabled]="isViewMode" (change)="validateSteps()"
                          class="w-full h-12 px-4 rounded-xl border-2 border-surface-100 bg-white focus:border-primary-500 transition-all text-sm font-medium outline-none appearance-none">
                    <option value="Comprehensive">Comprehensive</option>
                    <option value="Non-Comprehensive">Non-Comprehensive</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Step 2: Commercials & Timeline -->
            <div *ngIf="activeIndex === 1" class="space-y-8">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <app-input label="Total Contract Value (INR)" type="number" [(ngModel)]="amc.totalAmcValue" name="totalAmcValue" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="payments"></app-input>
                <div class="flex flex-col gap-2">
                  <label class="text-xs font-medium text-surface-400  tracking-wide">Billing Cadence</label>
                  <select [(ngModel)]="amc.paymentFrequency" name="paymentFrequency" [disabled]="isViewMode" (change)="validateSteps()"
                          class="w-full h-12 px-4 rounded-xl border-2 border-surface-100 bg-white focus:border-primary-500 transition-all text-sm font-medium outline-none appearance-none">
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly Advance">Quarterly Advance</option>
                    <option value="Annually">Annually</option>
                  </select>
                </div>
                <app-input label="Start Date" type="date" [(ngModel)]="amc.startDate" name="startDate" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()"></app-input>
                <app-input label="End Date" type="date" [(ngModel)]="amc.endDate" name="endDate" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()"></app-input>
              </div>
            </div>

            <!-- Step 3: Service Levels (SLA) -->
            <div *ngIf="activeIndex === 2" class="space-y-8">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <app-input label="Response SLA Commitment (Hours)" type="number" [(ngModel)]="amc.responseTimeSLA" name="responseTimeSLA" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="speed"></app-input>
                <app-input label="Resolution SLA Commitment (Hours)" type="number" [(ngModel)]="amc.resolutionTimeSLA" name="resolutionTimeSLA" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="timer"></app-input>
                <app-input label="Breach Penalty per Hour (INR)" type="number" [(ngModel)]="amc.penaltyPerHour" name="penaltyPerHour" [disabled]="isViewMode" icon="error_outline"></app-input>
              </div>
              <div class="flex items-center gap-3 p-4 bg-white rounded-xl border border-surface-200">
                <input type="checkbox" [(ngModel)]="amc.autoRenewal" name="autoRenewal" [disabled]="isViewMode" class="size-5 rounded border-surface-300 text-primary-600 focus:ring-primary-600">
                <div>
                  <label class="text-sm font-medium text-surface-900">Auto-Renewal</label>
                  <p class="text-xs text-surface-400">Enable this to automatically initiate contract extension process.</p>
                </div>
              </div>
            </div>

            <!-- Step 4: Review & Finalize -->
            <div *ngIf="activeIndex === 3" class="space-y-8">
              <app-card class="bg-primary-50/30 border-primary-100">
                <div class="space-y-6 p-2">
                  <h3 class="text-lg font-medium text-surface-900">Agreement Summary</h3>
                  <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                    <div>
                      <span class="text-[10px] font-medium  tracking-wide text-surface-400">Total Value</span>
                      <p class="text-xl font-medium text-surface-900">{{ amc.totalAmcValue | currency:'INR' }}</p>
                    </div>
                    <div>
                      <span class="text-[10px] font-medium  tracking-wide text-surface-400">Status</span>
                      <p class="font-medium text-surface-900">{{ amc.status }}</p>
                    </div>
                    <div>
                      <span class="text-[10px] font-medium  tracking-wide text-surface-400">Response SLA</span>
                      <p class="font-medium text-surface-900">{{ amc.responseTimeSLA }} Hrs</p>
                    </div>
                    <div>
                      <span class="text-[10px] font-medium  tracking-wide text-surface-400">Payment</span>
                      <p class="font-medium text-surface-900">{{ amc.paymentFrequency }}</p>
                    </div>
                  </div>
                </div>
              </app-card>
            </div>

          </app-stepper>

        </div>
      </div>

      <!-- EXPORT CONFIRMATION MODAL -->
      <app-modal [isOpen]="isExportModalOpen" title="Confirm Service Agreement Export" (closeEvent)="isExportModalOpen = false" size="sm">
        <div class="space-y-4">
           <p class="text-sm text-surface-600 font-medium">Generate maintenance agreement PDF export?</p>
           <div class="p-4 bg-white border border-surface-200 rounded-xl flex items-start gap-3">
              <div class="size-8 rounded-lg bg-surface-50 border border-surface-200 flex items-center justify-center shrink-0">
                 <svg class="size-4 text-surface-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              </div>
              <div class="space-y-1">
                 <p class="text-xs font-medium text-surface-900 ">Agreement_Export_PDF</p>
                 <p class="text-[10px] text-surface-500 leading-relaxed">This action logs an entry in the system audit trail. Ensure authorization before proceeding.</p>
              </div>
           </div>
        </div>
        <div footer class="flex flex-wrap justify-end gap-3 w-full">
           <button (click)="isExportModalOpen = false" class="px-4 py-2 bg-white text-surface-400 border border-surface-200 rounded-xl hover:text-surface-900 hover:border-surface-200 font-medium text-[10px]  tracking-wider shadow-sm">Abort</button>
           <button (click)="confirmExport()" class="px-4 py-2 bg-white text-surface-900 border border-surface-200 rounded-xl hover:bg-surface-50 font-medium text-[10px]  tracking-wider">Confirm Export</button>
        </div>
      </app-modal>

      <!-- AUDIT CONFIRMATION MODAL -->
      <app-modal [isOpen]="isAuditModalOpen" title="Initiate SLA Compliance Check" (closeEvent)="isAuditModalOpen = false" size="sm">
         <div class="space-y-4">
            <p class="text-sm text-surface-600 font-medium">Trigger deep SLA compliance verification for this contract?</p>
            <div class="p-4 bg-surface-50 border border-surface-200 rounded-xl flex items-start gap-3">
               <div class="size-8 rounded-lg bg-white border border-surface-200 flex items-center justify-center shrink-0">
                  <svg class="size-4 text-surface-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               </div>
               <div class="space-y-1">
                  <p class="text-xs font-medium text-surface-900 ">SLA Compliance Check</p>
                  <p class="text-[10px] text-surface-400 leading-relaxed">System will verify SLA metrics, response times, breach penalties, and contract timelines.</p>
               </div>
            </div>
         </div>
         <div footer class="flex flex-wrap justify-end gap-3 w-full">
            <button (click)="isAuditModalOpen = false" class="px-4 py-2 bg-white text-surface-400 border border-surface-200 rounded-xl hover:text-surface-900 hover:border-surface-200 font-medium text-[10px]  tracking-wider shadow-sm">Cancel</button>
            <button (click)="confirmAudit()" class="px-4 py-2 bg-primary-600 text-white border border-primary-600 rounded-xl hover:bg-primary-700 font-medium text-[10px]  tracking-wider shadow-sm">Run Compliance Check</button>
         </div>
      </app-modal>
    </div>
  `
})
export class AmcFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  protected router = inject(Router);
  private amcService = inject(AMCService);
  private toast = inject(ToastService);

  activeIndex = 0;
  isEditMode = false;
  isViewMode = false;
  isExportModalOpen = false;
  isAuditModalOpen = false;

  amc: any = {
    amcNumber: '',
    amcName: '',
    customer: '',
    amcType: 'Comprehensive',
    numberOfUnits: 1,
    totalAmcValue: 0,
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    paymentFrequency: 'Quarterly Advance',
    responseTimeSLA: 4,
    resolutionTimeSLA: 24,
    penaltyPerHour: 5000,
    autoRenewal: false,
    status: 'Draft'
  };

  steps: Step[] = [
    { label: 'General Info', description: 'Basic Details & Type', isValid: false },
    { label: 'Commercial', description: 'Value & Timeline', isValid: false },
    { label: 'Service Level SLA', description: 'Commitments & Penalties', isValid: false },
    { label: 'Review', description: 'Final Summary', isValid: true }
  ];

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    this.isEditMode = this.route.snapshot.url.some(s => s.path === 'edit');
    this.isViewMode = !this.isEditMode && !!id;

    if (id) {
      this.amcService.getContractById(id).subscribe(existing => {
        if (existing) {
          this.amc = { ...existing };
          this.validateSteps();
        }
      });
    }
  }

  validateSteps() {
    this.steps[0].isValid = !!(this.amc.amcNumber && this.amc.amcName && this.amc.customer && this.amc.amcType);
    this.steps[1].isValid = !!(this.amc.totalAmcValue > 0 && this.amc.startDate && this.amc.endDate);
    this.steps[2].isValid = !!(this.amc.responseTimeSLA > 0 && this.amc.resolutionTimeSLA > 0);
  }

  saveAmc() {
    if (this.isEditMode) {
      this.amcService.updateContract(this.amc.id, this.amc).subscribe(() => {
        this.toast.show('Service Agreement updated successfully', 'success');
        this.router.navigate(['/amc']);
      });
    } else if (!this.isViewMode) {
      this.amcService.addContract(this.amc).subscribe(() => {
        this.toast.show('Service Agreement created successfully', 'success');
        this.router.navigate(['/amc']);
      });
    } else {
      this.router.navigate(['/amc']);
    }
  }

  handleAction(action: string) {
    if (action === 'export') {
      this.isExportModalOpen = true;
    } else if (action === 'audit') {
      this.isAuditModalOpen = true;
    }
  }

  confirmExport() {
    this.isExportModalOpen = false;
    if (!this.amc.id) return;

    this.toast.show('Requesting Service Agreement Ledger...', 'info');
    this.amcService.exportContract(this.amc.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `AMC_LEDGER_${this.amc.amcNumber}.pdf`;
        a.click();
        this.toast.show('Export Complete', 'success');
      },
      error: () => this.toast.show('Export failed', 'error')
    });
  }

  confirmAudit() {
    this.isAuditModalOpen = false;
    if (!this.amc.id) return;

    this.toast.show('Initiating System Audit...', 'info');
    this.amcService.auditContract(this.amc.id).subscribe({
      next: () => {
        this.toast.show('Audit Passed: AMC Verified', 'success');
        this.amc.status = 'Verified';
      },
      error: () => this.toast.show('Audit failed', 'error')
    });
  }

  goBack() {
    this.router.navigate(['/amc']);
  }
}
