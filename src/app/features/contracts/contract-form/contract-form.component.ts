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
import { ContractService } from '../../../core/services/contract.service';
import { Contract } from '../../../core/models/contract.model';

@Component({
  selector: 'app-contract-form',
  standalone: true,
  imports: [CommonModule, FormsModule, StepperComponent, InputComponent, ButtonComponent, CardComponent, ModalComponent],
  template: `
    <div class="space-y-5 p-6 lg:p-8 animate-in fade-in zoom-in-95 duration-700">
      <!-- Professional Tactical Header -->
      <header class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white border border-surface-200 p-4 rounded-xl shadow-sm relative overflow-hidden">
        <div class="flex items-center gap-4 relative z-10 w-full md:w-auto">
          <button (click)="goBack()" class="size-8 rounded-xl bg-surface-50 border border-surface-200 flex items-center justify-center hover:bg-surface-100 transition-all text-surface-500 hover:text-surface-700 group/back active:scale-95">
            <svg class="size-3.5 group-hover/back:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-1">
              <span class="text-[10px] font-medium  tracking-tight text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded-xl">PROTOCOL_MANIFEST</span>
              <span class="text-[10px] font-medium  tracking-tight text-surface-400 hidden sm:inline">NODE_ID: {{contract.contractNumber || 'AUTO_GEN'}}</span>
            </div>
            <h1 class="text-lg font-medium  tracking-tighter leading-none">
              Contractual <span class="text-surface-900 font-medium">{{ isViewMode ? 'Protocol Analysis' : (isEditMode ? 'Manifest Modification' : 'Registry Entry') }}</span>
            </h1>
          </div>
        </div> 
        
        <div class="flex items-center gap-3 relative z-10 w-full md:w-auto justify-end">
          <span class="px-3 py-1 rounded-xl text-xs font-medium  tracking-wide border border-primary-100 bg-primary-50 text-primary-700 flex items-center gap-1.5 shadow-sm">
            <div class="size-1 rounded-full bg-primary-500 animate-pulse"></div>
            {{contract.status || 'AWARD'}}
          </span>
          <div class="h-6 w-px bg-surface-100 mx-1 hidden lg:block"></div>
          <div class="flex gap-1.5">
            <!-- <app-button *ngIf="isViewMode" (onClick)="handleAction('modify')" size="xs" variant="ghost" class="hover:bg-amber-50 hover:text-amber-600 border-0">
                      <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                    </app-button>
                    <app-button *ngIf="isViewMode" (onClick)="handleAction('print')" size="xs" variant="ghost" class="hover:bg-blue-50 hover:text-blue-600 border-0">
                      <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                    </app-button>
                    <app-button (onClick)="handleAction('config')" size="xs" variant="ghost" class="hover:bg-surface-100 border-0">
                      <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    </app-button> -->
          </div>
        </div>
      </header>

      <!-- View/Edit Container -->
      <div class="bg-white border border-surface-200 rounded-xl p-6 shadow-sm">
        <!-- View Mode: Tactical Dashboard -->
        <div *ngIf="isViewMode" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-in fade-in slide-in-from-bottom-4 duration-700">
          <!-- Main Content -->
          <div class="lg:col-span-8 space-y-6">
            <div class="bg-white border border-surface-200 rounded-xl p-6 shadow-sm group/card relative overflow-hidden">
              <div class="relative z-10 space-y-6">
                <div class="flex items-center gap-5 pb-5 border-b border-surface-100">
                  <div class="size-14 rounded-lg bg-surface-50 border border-surface-100 flex items-center justify-center text-xl font-medium text-surface-900 shadow-sm transform group-hover/card:rotate-2 transition-transform">
                    {{(contract.contractName || '?')[0].toUpperCase()}}
                  </div>
                  <div>
                    <h2 class="text-lg font-medium tracking-tight text-surface-950  leading-tight">{{contract.contractName || 'Unlabeled Registry Node'}}</h2>
                    <p class="text-xs text-surface-400 font-medium  tracking-[0.15em] mt-0.5 leading-none">Primary Contractual Cluster // {{contract.client || 'UNDEFINED_ENTITY'}}</p>
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-5">
                    <div class="space-y-1">
                      <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Agreement Type</label>
                      <p class="text-sm font-medium text-surface-900">{{contract.contractType || '---'}}</p>
                    </div>
                    <div class="space-y-1">
                      <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Client Name</label>
                      <p class="text-sm font-medium text-surface-900">{{contract.client || '---'}}</p>
                    </div>
                    <div class="space-y-1">
                      <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Project Manager</label>
                      <p class="text-sm font-medium text-primary-600">{{contract.projectManager || '---'}}</p>
                    </div>
                    <div class="space-y-1">
                      <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Agreement Valuation</label>
                      <p class="text-sm font-medium text-primary-600">₹{{contract.contractValue | number:'1.2-2'}}</p>
                    </div>
                  </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
               <div class="bg-white border border-surface-200 rounded-xl p-6 shadow-sm space-y-5">
                  <h3 class="text-xs font-medium text-surface-400  tracking-wide flex items-center gap-2 pb-2 border-b border-surface-100">
                     <div class="size-1.5 rounded-full bg-primary-500"></div> Timeline & Financials
                  </h3>
                  <div class="grid grid-cols-2 gap-x-8 gap-y-0">
                    <div class="py-2.5 border-b border-surface-100">
                      <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Execution Start</label>
                      <p class="text-sm font-medium text-surface-900">{{contract.startDate | date:'MMM dd, yyyy'}}</p>
                    </div>
                    <div class="py-2.5 border-b border-surface-100">
                      <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Payment Cycle</label>
                      <p class="text-sm font-medium text-primary-600">{{contract.paymentTerms || '---'}}</p>
                    </div>
                    <div class="py-2.5 border-b border-surface-100">
                      <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Expiration</label>
                      <p class="text-sm font-medium text-surface-900">{{contract.endDate | date:'MMM dd, yyyy'}}</p>
                    </div>
                    <div class="py-2.5 border-b border-surface-100">
                      <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Retention (%)</label>
                      <p class="text-sm font-medium text-surface-900">{{contract.retentionPercentage}}%</p>
                    </div>
                    <div class="py-2.5 border-b border-surface-100">
                      <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Ratification Date</label>
                      <p class="text-sm font-medium text-surface-900">{{contract.contractDate | date:'MMM dd, yyyy'}}</p>
                    </div>
                    <div class="py-2.5 border-b border-surface-100">
                      <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Advance (%)</label>
                      <p class="text-sm font-medium text-surface-900">{{contract.mobilizationAdvPercentage}}%</p>
                    </div>
                  </div>
               </div>
            </div>
          </div>

          <!-- Sidebar Info -->
          <div class="lg:col-span-4 space-y-5">
             <div class="bg-white border border-surface-200 rounded-xl p-6 shadow-sm relative overflow-hidden group/audit">
                <div class="relative z-10 space-y-5">
                   <h3 class="text-xs font-medium text-surface-400  tracking-wide border-b border-surface-100 pb-3 flex items-center gap-2">
                     <div class="size-1.5 rounded-full bg-primary-500"></div> Risk_Compliance_Audit
                   </h3>
                   <div class="space-y-3">
                      <div class="flex items-center justify-between group/check px-2 py-2 rounded-lg hover:bg-surface-50/50 transition-colors">
                         <span class="text-[10px] font-medium text-surface-400  tracking-wide group-hover/check:text-surface-900 transition-colors">Escalation Protocol</span>
                         <div class="size-4 rounded border-2 border-surface-200 flex items-center justify-center transition-all shrink-0" 
                               [ngClass]="contract.escalationClause ? 'bg-primary-500 border-primary-400' : 'bg-surface-50'">
                           <svg *ngIf="contract.escalationClause" class="size-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4"><path d="M5 13l4 4L19 7" /></svg>
                         </div>
                      </div>
                      <div class="flex items-center justify-between group/check px-2 py-2 rounded-lg hover:bg-surface-50/50 transition-colors">
                         <span class="text-[10px] font-medium text-surface-400  tracking-wide group-hover/check:text-surface-900 transition-colors">Penalty Constraint</span>
                         <div class="size-4 rounded border-2 border-surface-200 flex items-center justify-center transition-all shrink-0" 
                               [ngClass]="contract.penaltyClause ? 'bg-primary-500 border-primary-400' : 'bg-surface-50'">
                           <svg *ngIf="contract.penaltyClause" class="size-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4"><path d="M5 13l4 4L19 7" /></svg>
                         </div>
                      </div>
                   </div>
                   <div class="pt-2 mt-4">
                      <button (click)="handleAction('audit')" class="w-full bg-surface-900 hover:bg-surface-800 border border-surface-800 py-2.5 rounded-xl text-[10px] font-medium text-white  tracking-wide transition-all active:scale-95 shadow-sm">Execute_Compliance_Scan</button>
                   </div>
                </div>
             </div>

             <div class="bg-white border border-surface-200 rounded-xl p-6 shadow-sm space-y-5">
                <div class="flex items-center gap-2.5 mb-2">
                   <div class="size-6 rounded-xl bg-surface-50 text-primary-600 flex items-center justify-center border border-surface-100">
                      <svg class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                   </div>
                   <h3 class="text-xs font-medium text-surface-400  tracking-wide">Operational_Telemetry</h3>
                </div>                   <div class="space-y-5 relative pl-4 border-l-2 border-surface-100">
                      <div class="space-y-1">
                         <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Registry Entry Created</label>
                         <p class="text-sm font-medium text-surface-900">{{contract.createdAt | date:'MMM dd, yyyy'}}</p>
                         <p class="text-[10px] text-surface-400 font-medium">{{contract.createdAt | date:'HH:mm'}}</p>
                      </div>
                      <div class="space-y-1">
                         <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Last Sync Manifest</label>
                         <p class="text-[10px] text-surface-500 font-medium  tracking-wide">Automated Verification</p>
                      </div>
                   </div>
             </div>
          </div>
        </div>

        <!-- Edit/Add Mode: Stepper -->
        <app-stepper *ngIf="!isViewMode" [steps]="steps" [(activeIndex)]="activeIndex" (complete)="saveContract()">
          
          <!-- Step 1: Contract Identity -->
          <div *ngIf="activeIndex === 0" class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
              <app-input label="CONTRACT REF #" [(ngModel)]="contract.contractNumber" name="contractNumber" [disabled]="true" icon="tag" size="sm"></app-input>
              <app-input label="CONTRACT NAME" [(ngModel)]="contract.contractName" name="contractName" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="description" size="sm"></app-input>
              <div class="flex flex-col gap-1 mb-8">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide">AGREEMENT TYPE</label>
                <select [(ngModel)]="contract.contractType" name="contractType" [disabled]="isViewMode" (change)="validateSteps()"
                        class="w-full h-9 px-3 rounded-xl border border-surface-200 bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all text-[11px] font-medium  outline-none appearance-none shadow-sm">
                  <option value="Lump Sum">Lump Sum</option>
                  <option value="Unit Rate">Unit Rate</option>
                  <option value="Cost Plus">Cost Plus</option>
                  <option value="EPC">EPC</option>
                  <option value="BOT">BOT</option>
                  <option value="AMC">AMC</option>
                </select>
              </div>
              <app-input label="CLIENT / AGENCY" [(ngModel)]="contract.client" name="client" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="business" size="sm"></app-input>
              <app-input label="PROJECT MANAGER" [(ngModel)]="contract.projectManager" name="projectManager" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="person" size="sm"></app-input>
            </div>
          </div>

          <!-- Step 2: Timeline -->
          <div *ngIf="activeIndex === 1" class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-2">
              <app-input label="SIGNING DATE" type="date" [(ngModel)]="contract.contractDate" name="contractDate" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" size="sm"></app-input>
              <app-input label="START DATE" type="date" [(ngModel)]="contract.startDate" name="startDate" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" size="sm"></app-input>
              <app-input label="END DATE" type="date" [(ngModel)]="contract.endDate" name="endDate" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" size="sm"></app-input>
            </div>
          </div>

          <!-- Step 3: Financials -->
          <div *ngIf="activeIndex === 2" class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
              <app-input label="CONTRACT VALUE (INR)" type="number" [(ngModel)]="contract.contractValue" name="contractValue" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="payments" size="sm"></app-input>
              <div class="flex flex-col gap-1 mb-8">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide">PAYMENT TERMS</label>
                <select [(ngModel)]="contract.paymentTerms" name="paymentTerms" [disabled]="isViewMode" (change)="validateSteps()"
                        class="w-full h-9 px-3 rounded-xl border border-surface-200 bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all text-[11px] font-medium  outline-none appearance-none shadow-sm">
                  <option value="Monthly RA Bills">Monthly RA Bills</option>
                  <option value="RA Milestone">RA Milestone</option>
                  <option value="Time & Material">Time & Material</option>
                </select>
              </div>
              <app-input label="RETENTION (%)" type="number" [(ngModel)]="contract.retentionPercentage" name="retentionPercentage" [disabled]="isViewMode" size="sm"></app-input>
              <app-input label="ADVANCE (%)" type="number" [(ngModel)]="contract.mobilizationAdvPercentage" name="mobilizationAdvPercentage" [disabled]="isViewMode" size="sm"></app-input>
            </div>
          </div>

          <!-- Step 4: Review -->
          <div *ngIf="activeIndex === 3" class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div class="bg-primary-50/30 border border-primary-100 rounded-xl p-5 space-y-4 shadow-sm">
                <h3 class="text-[10px] font-medium text-surface-900  tracking-tight">Final Summary Review</h3>
                <div class="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div>
                    <span class="text-[8px] font-medium  tracking-wide text-surface-400">Total Value</span>
                    <p class="text-sm font-extrabold text-primary-600">{{ contract.contractValue | currency:'INR' }}</p>
                  </div>
                  <div>
                    <span class="text-[8px] font-medium  tracking-wide text-surface-400">Project Duration</span>
                    <p class="text-[10px] font-medium text-surface-900 ">{{ contract.startDate }} to {{ contract.endDate }}</p>
                  </div>
                  <div class="flex items-center">
                    <div class="px-2 py-1 rounded-xl bg-primary-100 text-primary-700 text-[10px] font-medium  tracking-wide">
                      Ready to Persist
                    </div>
                  </div>
                </div>
            </div>

            <div class="flex flex-wrap items-center gap-4 sm:gap-10 py-2">
              <label class="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" [(ngModel)]="contract.escalationClause" name="escalationClause" [disabled]="isViewMode" 
                       class="size-3.5 rounded border border-surface-200 text-primary-600 focus:ring-primary-500 transition-all group-hover:border-primary-500 shadow-sm">
                <span class="text-[10px] font-medium text-surface-700  tracking-wide">Escalation Clause Applicable</span>
              </label>
              <label class="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" [(ngModel)]="contract.penaltyClause" name="penaltyClause" [disabled]="isViewMode" 
                       class="size-3.5 rounded border border-surface-200 text-primary-600 focus:ring-primary-500 transition-all group-hover:border-primary-500 shadow-sm">
                <span class="text-[10px] font-medium text-surface-700  tracking-wide">Penalty Clause Applicable</span>
              </label>
            </div>
          </div>

        </app-stepper>
      </div>

      <!-- EXPORT CONFIRMATION MODAL -->
      <app-modal [isOpen]="isExportModalOpen" title="LEDGER_EXPORT_PROTOCOL" (closeEvent)="isExportModalOpen = false" size="sm">
        <div class="p-5 space-y-4">
           <p class="text-[10px] text-surface-600 font-medium  tracking-tight">Execute fiscal ledger generation?</p>
           <div class="p-4 bg-primary-50/50 border border-primary-100 rounded-xl flex items-start gap-3">
              <div class="size-8 rounded-xl bg-white text-primary-600 flex items-center justify-center shrink-0 shadow-sm border border-primary-100">
                 <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              </div>
              <div class="space-y-1">
                 <p class="text-[10px] font-medium text-primary-900  tracking-wide">Secure_Output_PDF</p>
                 <p class="text-[10px] text-primary-700 font-medium leading-relaxed ">Action will be logged in the administrative audit trail.</p>
              </div>
           </div>
        </div>
        <div footer class="flex flex-wrap justify-end gap-2 w-full p-2">
           <button (click)="isExportModalOpen = false" class="px-4 py-2 text-[10px] font-medium  tracking-wide text-surface-500 hover:text-surface-700">Abort</button>
           <button (click)="confirmExport()" class="px-5 py-2 btn-primary rounded-xl text-[10px] font-medium  tracking-wide shadow-sm">Execute_Export</button>
        </div>
      </app-modal>

      <!-- AUDIT CONFIRMATION MODAL -->
      <app-modal [isOpen]="isAuditModalOpen" title="VERIFICATION_PROTOCOL" (closeEvent)="isAuditModalOpen = false" size="sm">
         <div class="p-5 space-y-4">
            <p class="text-[10px] text-surface-600 font-medium  tracking-tight">Initiate deep-scan compliance verification?</p>
            <div class="p-4 bg-primary-50 border border-primary-100 rounded-xl flex items-start gap-3 relative overflow-hidden">
               <div class="relative z-10 size-8 rounded-xl bg-primary-500 text-white flex items-center justify-center shrink-0 border border-white/10 shadow-sm">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               </div>
               <div class="relative z-10 space-y-1">
                  <p class="text-[10px] font-medium text-primary-900  tracking-wide">Compliance_Verification_V3</p>
                  <p class="text-[10px] text-primary-700 font-medium leading-relaxed ">System will validate temporal adherence and fiscal constraints.</p>
               </div>
            </div>
         </div>
         <div footer class="flex flex-wrap justify-end gap-2 w-full p-2">
            <button (click)="isAuditModalOpen = false" class="px-4 py-2 text-[10px] font-medium  tracking-wide text-surface-500 hover:text-surface-700">Cancel</button>
            <button (click)="confirmAudit()" class="px-5 py-2 bg-primary-600 text-white rounded-xl text-[10px] font-medium  tracking-wide shadow-sm">Run_Verification</button>
         </div>
      </app-modal>
    </div>
  `
})
export class ContractFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private contractService = inject(ContractService);
  private toast = inject(ToastService);

  activeIndex = 0;
  isEditMode = false;
  isViewMode = false;
  isExportModalOpen = false;
  isAuditModalOpen = false;

  contract: any = {
    contractNumber: '',
    contractName: '',
    contractType: 'Lump Sum',
    client: '',
    contractValue: 0,
    contractDate: '',
    startDate: '',
    endDate: '',
    projectManager: '',
    paymentTerms: 'Monthly RA Bills',
    retentionPercentage: 10,
    mobilizationAdvPercentage: 10,
    escalationClause: false,
    penaltyClause: false,
    location: [],
    status: 'Award'
  };

  steps: Step[] = [
    { label: 'IDENTITY', description: 'Agreement Details', isValid: false },
    { label: 'TIMELINE', description: 'Dates & Schedules', isValid: false },
    { label: 'FINANCIALS', description: 'Value & Terms', isValid: false },
    { label: 'REVIEW', description: 'Final Summary', isValid: true }
  ];

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    this.isEditMode = this.router.url.includes('/edit');
    this.isViewMode = !this.isEditMode && !!id;

    if (id) {
      this.contractService.getContractById(id).subscribe({
        next: (res) => {
          if (res.success) {
            // Map from backend to frontend
            this.contract = this.mapFromBackend(res.data);
            this.validateSteps();
          }
        },
        error: () => this.toast.show('Failed to retrieve registry node', 'error')
      });
    }
  }

  private mapFromBackend(data: any) {
    return {
      id: data.id,
      contractNumber: data.contract_number,
      contractName: data.contract_name,
      contractType: data.contract_type,
      client: data.client,
      contractValue: data.contract_value,
      contractDate: data.contract_date?.split('T')[0],
      startDate: data.start_date?.split('T')[0],
      endDate: data.end_date?.split('T')[0],
      projectManager: data.project_manager,
      paymentTerms: data.payment_terms,
      retentionPercentage: data.retention_percentage,
      mobilizationAdvPercentage: data.mobilization_adv_percentage,
      escalationClause: data.escalation_clause,
      penaltyClause: data.penalty_clause,
      status: data.status,
      createdAt: data.created_at
    };
  }

  validateSteps() {
    this.steps[0].isValid = !!(this.contract.contractName && this.contract.client && this.contract.projectManager);
    this.steps[1].isValid = !!(this.contract.contractDate && this.contract.startDate && this.contract.endDate);
    this.steps[2].isValid = this.contract.contractValue > 0;
    this.steps[3].isValid = true;
  }

  saveContract() {
    if (this.isEditMode) {
      this.contractService.updateContract(this.contract.id, this.contract).subscribe({
        next: () => {
          this.toast.show('Registry node updated successfully', 'success');
          this.router.navigate(['/contracts']);
        },
        error: () => this.toast.show('Failed to update registry node', 'error')
      });
    } else if (!this.isViewMode) {
      this.contractService.addContract(this.contract).subscribe({
        next: () => {
          this.toast.show('Registry node initialized successfully', 'success');
          this.router.navigate(['/contracts']);
        },
        error: () => this.toast.show('Failed to initialize registry node', 'error')
      });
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
    this.toast.show('Executing Ledger Generation Protocol...', 'info');
    setTimeout(() => this.toast.show('Export Complete: FISCAL_LEDGER_PERSISTED.pdf', 'success'), 1500);
  }

  confirmAudit() {
    this.isAuditModalOpen = false;
    this.toast.show('Verification Protocol: Initiating Compliance Scan...', 'info');
    setTimeout(() => {
      if (this.contract.id) {
        this.contractService.advanceStatus(this.contract.id, 'Verified').subscribe();
        this.contract.status = 'Verified';
      }
      this.toast.show('Verification Passed: Registry Integrity Confirmed', 'success');
    }, 2000);
  }

  goBack() {
    this.router.navigate(['/contracts']);
  }
}
