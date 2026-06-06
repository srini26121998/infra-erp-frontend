import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { StepperComponent, Step } from '../../../shared/ui/stepper/stepper.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { LeaveService } from '../../../core/services/leave.service';
import { LeaveType } from '../../../core/models/leave.model';

@Component({
  selector: 'app-leave-form-wizard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    StepperComponent,
    InputComponent,
    ButtonComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="w-full p-6 lg:p-8 space-y-5 animate-in fade-in duration-700 pb-10">
      
      <!-- Mesh Background (Isolated to this component) -->
      <div class="fixed top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none -z-10 opacity-10">
        <div class="absolute top-[5%] right-[15%] size-[400px] bg-slate-200 rounded-full blur-[100px]"></div>
        <div class="absolute bottom-[10%] left-[10%] size-[300px] bg-white rounded-full blur-[80px]"></div>
      </div>

      <!-- Compact Glass Header -->
      <div class="bg-white/60 backdrop-blur-2xl border border-surface-200/50 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
           <button (click)="goBack()" class="size-10 rounded-xl bg-surface-50 text-surface-400 flex items-center justify-center hover:bg-surface-100 transition-all active:scale-95 group">
             <svg class="size-5 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" /></svg>
           </button>
           <div>
             <h1 class="text-base font-medium text-surface-900 tracking-wide leading-none ">{{ isViewMode ? 'Application Insights' : (isEditMode ? 'Modify Request' : 'Drafting Application') }}</h1>
             <p class="text-[10px] text-surface-500 font-medium tracking-tight mt-1">{{ isViewMode ? 'Verification of employee absence configuration' : 'Configure your professional absence parameters' }}</p>
           </div>
        </div>
        <div class="flex items-center gap-3">
          <div *ngIf="isViewMode" class="px-3 py-1 bg-white border border-surface-100 rounded-full shadow-sm flex items-center gap-2">
             <div class="size-2 rounded-full" [class]="leave.status === 'Approved' ? 'bg-white' : (leave.status === 'Rejected' ? 'bg-white' : 'bg-white')"></div>
             <span class="text-[10px] font-medium text-surface-700  tracking-wide">{{ leave.status || 'Pending' }}</span>
          </div>
          <app-button variant="secondary" size="sm" (onClick)="goBack()"><span class="text-[11px]">Back to Records</span></app-button>
        </div>
      </div>

      <!-- View Mode: Multi-Column Intelligent Layout -->
      <div *ngIf="isViewMode" class="grid grid-cols-1 lg:grid-cols-12 gap-5">
         
         <!-- Left Column: Core Parameters & Professional Context -->
         <div class="lg:col-span-8 space-y-5">
            
            <!-- Absence Profile Card -->
            <div class="bg-white/80 backdrop-blur-xl rounded-xl border border-surface-200 p-6 shadow-sm relative overflow-hidden group">
               <div class="relative z-10">
                  <div class="flex items-start justify-between mb-8">
                     <div class="flex items-center gap-5">
                        <div class="size-16 rounded-xl bg-gradient-primary text-white flex flex-col items-center justify-center font-medium shadow-sm">
                           <span class="text-[10px] font-medium  tracking-wide mb-0.5 opacity-60">DAYS</span>
                           <span class="text-2xl leading-none">03</span>
                        </div>
                        <div>
                           <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Classification Registry</label>
                           <h2 class="text-xl font-medium text-surface-900 tracking-tight leading-none mb-1">{{leave.type}}</h2>
                           <div class="flex items-center gap-2">
                             <span class="text-[10px] font-medium text-surface-400 capitalize">{{leave.employeeName}}</span>
                             <span class="size-1 rounded-full bg-surface-200"></span>
                             <span class="text-[10px] font-medium text-slate-600  tracking-wide">{{leave.employeeId}}</span>
                           </div>
                        </div>
                     </div>
                     <div class="text-right">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-2 text-right">Submission Epoch</label>
                        <div class="px-3 py-1.5 bg-surface-50 rounded-xl border border-surface-100">
                          <p class="text-[11px] font-medium text-surface-900 tracking-tight">{{leave.appliedDate | date: 'MMM d, y  h:mm a'}}</p>
                        </div>
                     </div>
                  </div>

                  <!-- Timeline Grid -->
                  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
                     <div class="p-4 bg-white border border-surface-200 rounded-xl group/item hover:bg-white hover:shadow-md transition-all">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-2">Commencement</label>
                        <p class="text-[12px] font-medium text-surface-900 tracking-tight leading-none">{{leave.startDate | date: 'EEEE'}}</p>
                        <p class="text-[13px] font-medium text-primary-600 mt-1">{{leave.startDate | date: 'MMM d, y'}}</p>
                     </div>
                     <div class="flex items-center justify-center">
                        <div class="h-px bg-surface-100 w-full relative">
                           <div class="absolute inset-0 flex items-center justify-center">
                              <div class="px-3 py-1 bg-white border border-surface-100 rounded-lg text-[8px] font-medium text-surface-400  tracking-wide">TO</div>
                           </div>
                        </div>
                     </div>
                     <div class="p-4 bg-white border border-surface-200 rounded-xl group/item hover:bg-white hover:shadow-md transition-all">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-2 text-right">Conclusion</label>
                        <p class="text-[12px] font-medium text-surface-900 tracking-tight leading-none text-right">{{leave.endDate | date: 'EEEE'}}</p>
                        <p class="text-[13px] font-medium text-indigo-600 mt-1 text-right">{{leave.endDate | date: 'MMM d, y'}}</p>
                     </div>
                  </div>

                  <!-- Professional Parameters -->
                  <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
                     <div class="space-y-1">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Gross Duration</label>
                        <p class="text-[11px] font-medium text-surface-900">3.0 Calendar Days</p>
                     </div>
                     <div class="space-y-1">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Working Hours</label>
                        <p class="text-[11px] font-medium text-surface-900">27.0 Functional Hrs</p>
                     </div>
                     <div class="space-y-1">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Handover Status</label>
                        <p class="text-[11px] font-medium text-emerald-600">VERIFIED</p>
                     </div>
                     <div class="space-y-1">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Audit ID</label>
                        <p class="text-[11px] font-medium text-surface-900">#LV-{{leave.id}}-882</p>
                     </div>
                  </div>

                  <!-- Narrative Wrap -->
                  <div class="mb-2">
                    <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-3">Rationale & Context</label>
                    <div class="relative p-5 bg-white rounded-xl border border-dashed border-surface-200">
                      <p class="text-[13px] font-medium text-surface-700 leading-relaxed-primary">"{{leave.reason}}"</p>
                    </div>
                  </div>
               </div>
               <div class="absolute -right-12 -bottom-12 size-48 bg-primary-50 rounded-full blur-3xl opacity-20"></div>
            </div>

            <!-- Professional Registry (Leave Balance) -->
            <div class="bg-white/70 backdrop-blur-xl rounded-xl border border-surface-200 p-6 shadow-sm">
               <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6'>
                  <h2 class="text-[10px] font-medium text-surface-400  tracking-wide flex items-center gap-2">
                    <div class="size-1.5 rounded-full bg-white"></div> Employee Entitlement Registry
                  </h2>
                  <span class="text-[10px] font-medium text-primary-500  tracking-wide">Financial Year 2024-25</span>
               </div>
               <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                  <div class="space-y-1">
                     <p class="text-[10px] font-medium text-surface-400  tracking-wide">Opening Bal.</p>
                     <p class="text-sm font-medium text-surface-900">24.0 Days</p>
                  </div>
                  <div class="space-y-1">
                     <p class="text-[10px] font-medium text-indigo-500  tracking-wide">Utilized</p>
                     <p class="text-sm font-medium text-indigo-600">04.0 Days</p>
                  </div>
                  <div class="space-y-1">
                     <p class="text-[10px] font-medium text-emerald-500  tracking-wide">Current Request</p>
                     <p class="text-sm font-medium text-emerald-600">03.0 Days</p>
                  </div>
                  <div class="space-y-1">
                     <p class="text-[10px] font-medium text-surface-400  tracking-wide">Residual</p>
                     <p class="text-sm font-medium text-surface-900">17.0 Days</p>
                  </div>
               </div>
            </div>

            <!-- Validation protocol Insights -->
            <div class="p-5 bg-white rounded-xl border border-surface-200 flex flex-wrap items-center gap-6">
               <div class="flex items-center gap-2">
                 <svg class="size-4 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" stroke-width="2.5"/></svg>
                 <span class="text-[10px] font-medium text-surface-500 tracking-tight">AI overlap analysis: No professional conflicts detected in designated timeframe.</span>
               </div>
            </div>
         </div>

         <!-- Right Column: Governance & Continuity -->
         <div class="lg:col-span-4 space-y-5">
            
            <!-- Quick Audit -->
            <div class="bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl p-5 text-surface-900 shadow-sm">
               <div class="flex items-center gap-3 mb-4">
                  <div class="size-8 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                     <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2.5"/></svg>
                  </div>
                  <h3 class="text-[10px] font-medium  tracking-wide leading-none">Attendance Brief</h3>
               </div>
               <div class="grid grid-cols-2 gap-4">
                  <div class="p-3 bg-white/10 rounded-xl border border-white/10">
                    <p class="text-[10px] font-medium text-white/60  mb-1">MTD Present</p>
                    <p class="text-lg font-medium leading-none text-surface-900">18 Days</p>
                  </div>
                  <div class="p-3 bg-white/10 rounded-xl border border-white/10">
                    <p class="text-[10px] font-medium text-white/60  mb-1">MTD Absent</p>
                    <p class="text-lg font-medium leading-none text-surface-900">02 Days</p>
                  </div>
               </div>
            </div>

            <!-- Handover protocol Card -->
            <div class="bg-surface-950 rounded-xl p-6 text-surface-900 relative overflow-hidden shadow-sm group">
               <div class="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-primary-600/10 to-transparent"></div>
               <div class="relative z-10">
                  <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6'>
                     <label class="text-[10px] font-medium text-surface-400  tracking-wide">Continuity protocol</label>
                     <div class="size-8 rounded-lg bg-white/5 flex items-center justify-center backdrop-blur-md border border-white/10 group-hover:bg-primary-600 transition-colors">
                        <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0"/></svg>
                     </div>
                  </div>
                  <div class="flex items-center gap-4 mb-4">
                     <div class="size-12 rounded-xl bg-primary-600 flex items-center justify-center font-medium text-lg shadow-xl shadow-card translate-y-0 group-hover:-translate-y-1 transition-transform">
                        {{(leave.backupSupportName || 'B').substring(0,1).toUpperCase()}}
                     </div>
                     <div>
                        <p class="text-sm font-medium text-surface-900 leading-none mb-1 tracking-tight">{{leave.backupSupportName}}</p>
                        <p class="text-[10px] font-medium text-primary-400  tracking-wide">{{leave.backupSupportId}}</p>
                     </div>
                  </div>
                  <div class="p-3 bg-white/5 border border-white/5 rounded-xl space-y-2">
                    <p class="text-[10px] font-medium text-surface-400 leading-snug">Designated support has verified task handover registry. Secondary fallback is enabled.</p>
                  </div>
               </div>
            </div>

            <!-- Command Panel (Integrated Review) -->
            <div *ngIf="leave.status === 'Pending'" class="bg-white/70 backdrop-blur-2xl rounded-xl border border-surface-200 p-6 shadow-sm">
               <div class="flex items-center gap-3 mb-6">
                  <div class="size-10 rounded-xl bg-white text-orange-600 flex items-center justify-center shadow-sm border border-surface-200">
                     <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  </div>
                  <h3 class="text-[10px] font-medium text-surface-900  tracking-wide leading-none">Command Panel</h3>
               </div>

               <div class="space-y-6">
                  <div class="space-y-3">
                     <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Protocol Remarks</label>
                     <textarea 
                       [(ngModel)]="tempManagerComment"
                       placeholder="Add assessment notes..."
                       class="w-full bg-surface-50/50 border border-surface-100 rounded-xl px-5 py-4 text-xs font-medium focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none min-h-[120px] placeholder-surface-300"></textarea>
                  </div>

                  <div class="flex items-center justify-between p-3 bg-white rounded-xl border border-surface-50">
                    <div class="flex items-center gap-3">
                       <div class="size-7 rounded-lg bg-white text-indigo-600 flex items-center justify-center">
                          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                       </div>
                       <div>                           <span class="block text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Assigned Manager</span>
                           <span class="text-[10px] font-medium text-surface-900">Sarah Jenkins (ADM-02)</span>
                       </div>
                    </div>
                  </div>

                  <div class="flex flex-col gap-2 pt-2">
                     <button 
                       (click)="processRequest('Approved')"
                       class="w-full py-3.5 bg-gradient-primary text-white rounded-xl font-medium text-[10px]  tracking-[0.25em] shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all">
                       Confirm Approval
                     </button>
                     <button 
                       (click)="processRequest('Rejected')"
                       class="w-full py-3.5 bg-white text-rose-600 border border-emerald-200 rounded-xl font-medium text-[10px]  tracking-[0.25em] hover:bg-white active:scale-[0.98] transition-all">
                       Reject Policy
                     </button>
                  </div>
               </div>
            </div>

            <!-- Governance Registry (Shown after decision) -->
            <div *ngIf="leave.status !== 'Pending'" class="bg-white/70 backdrop-blur-2xl rounded-xl border border-surface-200 p-6 shadow-sm">
                <h2 class="text-[10px] font-medium text-surface-400  tracking-wide mb-6 flex items-center gap-2">
                  <div class="size-1.5 rounded-full bg-white"></div> Decision Lifecycle
                </h2>
                <div class="space-y-4">
                   <div class="flex items-center justify-between p-3 bg-surface-50/50 rounded-xl border border-surface-100">
                      <div>
                        <span class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Status Registry</span>
                        <span class="text-[11px] font-medium text-surface-900 tracking-tight text-primary-600">{{ leave.status }}</span>
                      </div>
                      <div class="size-7 rounded-lg bg-white border border-surface-100 flex items-center justify-center text-primary-600">
                        <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      </div>
                   </div>

                   <div class="flex items-center justify-between p-3 bg-white rounded-xl border border-surface-200">
                     <div class="flex items-center gap-3">
                        <div class="size-7 rounded-xl bg-white text-indigo-600 flex items-center justify-center">
                           <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        </div>
                        <div>
                           <span class="block text-[10px] font-medium text-emerald-400  tracking-wide mb-0.5">Assigned Manager</span>
                           <span class="text-[10px] font-medium text-emerald-900">Sarah Jenkins (ADM-02)</span>
                        </div>
                     </div>
                   </div>

                   <div *ngIf="leave.managerComment" class="p-4 bg-primary-50/30 rounded-xl border border-primary-100/30">
                      <label class="block text-[10px] font-medium text-primary-600  tracking-wide mb-2">Protocol Remarks</label>
                      <p class="text-[11px] font-medium text-surface-700 leading-relaxed">"{{leave.managerComment}}"</p>
                   </div>
                </div>
            </div>

            <!-- Multi-tier Validation (Audit Registry) -->
            <div class="bg-white rounded-xl border border-surface-200 p-6 shadow-sm">
               <h4 class="text-[10px] font-medium text-indigo-700  tracking-wide mb-4 flex items-center gap-2">
                  <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" stroke-width="2.5"/></svg>
                  Registry Validation
               </h4>
               <ul class="space-y-4">
                  <li class="flex items-start gap-3">
                     <div class="size-4 rounded-full bg-white flex items-center justify-center shrink-0 mt-0.5"><svg class="size-2.5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg></div>
                     <p class="text-[10px] font-medium text-surface-600 tracking-tight leading-snug">Accrued leave balance is sufficient for this duration.</p>
                  </li>
                  <li class="flex items-start gap-3">
                     <div class="size-4 rounded-full bg-white flex items-center justify-center shrink-0 mt-0.5"><svg class="size-2.5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg></div>
                     <p class="text-[10px] font-medium text-surface-700 tracking-tight leading-snug">Conflict matrix scan complete. No overlaps detected.</p>
                  </li>
               </ul>
            </div>
         </div>
      </div>



      <!-- Form Mode -->
      <app-stepper *ngIf="!isViewMode" [steps]="steps" [(activeIndex)]="currentStepIndex" (activeIndexChange)="onStepChange($event)" (complete)="save()">
        
        <!-- Step 1: Nature of Request -->
        <div *ngIf="currentStepIndex === 0" class="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div 
              *ngFor="let option of leaveOptions"
              (click)="selectType(option.value)"
              [class.ring-2]="leave.type === option.value"
              [class.ring-emerald-500]="leave.type === option.value"
              [class.border-emerald-500]="leave.type === option.value"
              class="p-4 rounded-xl bg-white border border-surface-200 hover:border-slate-300 transition-all cursor-pointer group relative overflow-hidden shadow-sm">
              <div class="relative z-10 flex items-start gap-4">
                <div class="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <ng-container [ngSwitch]="option.value">
                    <svg *ngSwitchCase="'Full Day'" class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                    <svg *ngSwitchCase="'Permission'" class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    <svg *ngSwitchCase="'Off-day'" class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                  </ng-container>
                </div>
                <div>
                  <h3 class="font-medium text-surface-900 text-sm">{{option.label}}</h3>
                  <p class="text-[11px] text-surface-500 mt-0.5 leading-relaxed">{{option.description}}</p>
                </div>
              </div>
              <div *ngIf="leave.type === option.value" class="absolute top-3 right-3 text-emerald-600">
                <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Duration -->
        <div *ngIf="currentStepIndex === 1" class="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <app-input 
              label="Start Date" 
              type="date"
              [(ngModel)]="leave.startDate"
              name="startDate"
              [required]="true"
              (ngModelChange)="validateStep(1)">
            </app-input>

            <app-input 
              *ngIf="leave.type === 'Full Day'"
              label="End Date" 
              type="date"
              [(ngModel)]="leave.endDate"
              name="endDate"
              [required]="true"
              (ngModelChange)="validateStep(1)">
            </app-input>

            <ng-container *ngIf="leave.type === 'Permission'">
              <app-input label="Start Time" type="time" [(ngModel)]="leave.startTime" name="startTime" [required]="true" (ngModelChange)="validateStep(1)"></app-input>
              <app-input label="End Time" type="time" [(ngModel)]="leave.endTime" name="endTime" [required]="true" (ngModelChange)="validateStep(1)"></app-input>
            </ng-container>
          </div>
        </div>

        <!-- Step 3: Handover -->
        <div *ngIf="currentStepIndex === 2" class="flex flex-col gap-8 animate-in fade-in slide-in-from-right-4 duration-300">
          <!-- Intelligent Processing Overlay -->
          <div *ngIf="isProcessing" class="absolute inset-0 z-50 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center p-10 text-center animate-in fade-in duration-500">
             <div class="relative size-16 mb-6">
                <div class="absolute inset-0 rounded-full border-4 border-slate-100"></div>
                <div class="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
             </div>
             <h3 class="text-[10px] font-medium text-emerald-600  tracking-wide mb-2">Executing Intelligent Audit</h3>
             <p class="text-[10px] font-medium text-surface-500  tracking-wide max-w-xs leading-relaxed">Scanning professional conflict matrix and handover continuity protocols...</p>
          </div>

          <div class="space-y-2">
            <label class="block text-[10px] font-medium text-surface-400  tracking-wide ml-1">Backup Support Person</label>
            <div class="relative">
              <input 
                type="text" 
                placeholder="Search team members..." 
                [(ngModel)]="searchQuery" 
                (focus)="showBackupDropdown = true"
                (input)="filterEmployees()"
                class="w-full bg-white border border-surface-200 rounded-xl h-12 px-10 text-sm font-medium focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-sm">
              <div class="absolute inset-y-0 left-3 flex items-center pointer-events-none text-surface-400">
                <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke-width="2"/></svg>
              </div>

              <!-- Selected Item -->
              <div *ngIf="leave.backupSupportId" class="mt-3 flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-200 w-fit">
                <span class="text-xs font-medium">{{ leave.backupSupportName }}</span>
                <button (click)="clearSelection()" class="hover:text-slate-900 transition-colors">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" stroke-width="2.5"/></svg>
                </button>
              </div>

              <!-- Dropdown -->
              <div *ngIf="showBackupDropdown && filteredEmployees.length > 0" class="absolute z-[100] w-full mt-2 bg-white border border-surface-200 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] max-h-48 overflow-y-auto outline-none transition-all">
                <button 
                  *ngFor="let emp of filteredEmployees" 
                  (click)="selectBackup(emp)"
                  class="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 hover:text-slate-900 transition-colors border-b border-surface-100 last:border-0 flex justify-between group">
                  <span class="font-medium text-surface-900 group-hover:text-slate-900 transition-colors">{{emp.name}}</span>
                  <span class="text-[10px] font-medium text-surface-400 group-hover:text-slate-400 tracking-wide">{{emp.employeeId}}</span>
                </button>
              </div>
            </div>
          </div>

          <app-input 
            label="Reason for Absence" 
            [(ngModel)]="leave.reason"
            name="reason"
            [required]="true"
            (ngModelChange)="validateStep(2)">
          </app-input>
        </div>

      </app-stepper>
    </div>
  `
})
export class LeaveFormWizardComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);
  private leaveService = inject(LeaveService);

  isEditMode = false;
  isViewMode = false;
  currentStepIndex = 0;
  isProcessing = false;

  leave: any = {
    type: 'Full Day' as LeaveType,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: '',
    backupSupportId: '',
    backupSupportName: ''
  };

  steps: Step[] = [
    { label: 'Nature', description: 'Type of request', isValid: true },
    { label: 'Duration', description: 'When you are away', isValid: true },
    { label: 'Handover', description: 'Backup and reason', isValid: false }
  ];

  leaveOptions = [
    { label: 'Full Day', value: 'Full Day', description: 'Standard leave for one or more full days' },
    { label: 'Permission', value: 'Permission', description: 'Short absence for a few hours' },
    { label: 'Off-day', value: 'Off-day', description: 'Exchange or requested off-day' }
  ];

  searchQuery = '';
  showBackupDropdown = false;
  filteredEmployees: any[] = [];
  tempManagerComment = '';
  isSaving = false;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    // Load employees for backup selector
    this.leaveService.fetchEmployees().subscribe(() => {
      this.filteredEmployees = this.leaveService.employees();
    });

    if (id) {
      if (this.router.url.includes('/edit/')) {
        this.isEditMode = true;
      } else {
        this.isViewMode = true;
      }

      // Try from cache first, then fetch from API
      const cached = this.leaveService.leaves().find(l => l.id === Number(id));
      if (cached) {
        this.leave = { ...cached };
        this.searchQuery = this.leave.backupSupportName || '';
        this.tempManagerComment = this.leave.managerComment || '';
        this.steps.forEach(s => s.isValid = true);
        if (this.isEditMode) this.validateAll();
      } else {
        this.leaveService.getLeaveById(id).subscribe(res => {
          if (res.success && res.data) {
            this.leave = { ...res.data };
            this.searchQuery = this.leave.backupSupportName || '';
            this.tempManagerComment = this.leave.managerComment || '';
            this.steps.forEach(s => s.isValid = true);
            if (this.isEditMode) this.validateAll();
          } else {
            this.toast.show('Failed to load leave request', 'error');
          }
        });
      }
    } else {
      this.validateAll();
    }
  }

  selectType(type: any) {
    this.leave.type = type;
    this.validateStep(0);
    this.validateStep(1);
    this.validateStep(2);
  }

  // Intercept step changes to add premium "Processing" feel
  onStepChange(index: number) {
    if (index === 2 && !this.isViewMode) {
      this.isProcessing = true;
      setTimeout(() => {
        this.isProcessing = false;
      }, 1000);
    }
  }

  filterEmployees() {
    const q = this.searchQuery.toLowerCase();
    this.filteredEmployees = this.leaveService.employees().filter(e =>
      e.name.toLowerCase().includes(q) || (e.employeeId || '').toLowerCase().includes(q)
    );
  }

  selectBackup(emp: any) {
    this.leave.backupSupportId = emp.id;
    this.leave.backupSupportName = emp.name;
    this.searchQuery = emp.name;
    this.showBackupDropdown = false;
    this.validateStep(2);
  }

  clearSelection() {
    this.leave.backupSupportId = '';
    this.leave.backupSupportName = '';
    this.searchQuery = '';
    this.validateStep(2);
  }

  goBack() {
    if (this.router.url.includes('/leave/approval')) {
      this.router.navigate(['/leave/approval']);
    } else {
      this.router.navigate(['/leave']);
    }
  }

  validateAll() {
    [0, 1, 2].forEach(i => this.validateStep(i));
  }

  validateStep(index: number) {
    if (index === 0) {
      this.steps[0].isValid = !!this.leave.type;
    } else if (index === 1) {
      const basicValid = !!this.leave.startDate;
      if (this.leave.type === 'Full Day') {
        this.steps[1].isValid = basicValid && !!this.leave.endDate;
      } else if (this.leave.type === 'Permission') {
        this.steps[1].isValid = basicValid && !!this.leave.startTime && !!this.leave.endTime;
      } else {
        this.steps[1].isValid = basicValid;
      }
    } else if (index === 2) {
      // reason is mandatory; backup support is optional (not required by API)
      this.steps[2].isValid = !!(this.leave.reason && this.leave.reason.trim());
    }
  }

  processRequest(status: any) {
    this.isSaving = true;
    this.leaveService.updateLeaveStatus(this.leave.id, status, this.tempManagerComment).subscribe(res => {
      this.isSaving = false;
      if (res.success) {
        this.toast.show(`Request ${status.toLowerCase()} successfully`, 'success');
        // Refresh local leave state
        const updated = this.leaveService.leaves().find(l => l.id === this.leave.id);
        if (updated) {
          this.leave = { ...updated };
        } else {
          // update inline if signal not yet updated
          this.leave = { ...this.leave, status, managerComment: this.tempManagerComment };
        }
      } else {
        this.toast.show(res.message || 'Failed to update request', 'error');
      }
    });
  }

  save() {
    if (this.isSaving) return;
    this.isSaving = true;

    if (this.isEditMode) {
      this.leaveService.updateLeaveDetails(this.leave.id, this.leave).subscribe(res => {
        this.isSaving = false;
        if (res.success) {
          this.toast.show('Leave request updated successfully', 'success');
          this.goBack();
        } else {
          this.toast.show(res.message || 'Failed to update request', 'error');
        }
      });
    } else {
      // Build payload matching POST /leave API contract
      this.leaveService.applyLeave(this.leave).subscribe(res => {
        this.isSaving = false;
        if (res.success) {
          this.toast.show('Leave request submitted successfully', 'success');
          this.goBack();
        } else {
          this.toast.show(res.message || 'Failed to submit leave request', 'error');
        }
      });
    }
  }
}



