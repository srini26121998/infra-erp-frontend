import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AssetService, EmployeeAsset } from '../../../../core/services/asset.service';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { InputComponent } from '../../../../shared/ui/input/input.component';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../../shared/ui/toast/toast.component';
import { StepperComponent, Step } from '../../../../shared/ui/stepper/stepper.component';
import { EmployeeService } from '../../../../core/services/employee.service';

@Component({
  selector: 'app-employee-asset-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ButtonComponent,
    InputComponent,
    ToastComponent,
    StepperComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8 max-w-[1400px] mx-auto animate-in fade-in duration-700">
      <!-- Header -->
     <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 md:p-5 rounded-xl border border-surface-200 shadow-sm">

  <div class="flex items-center gap-5">
    
    <button 
      (click)="goBack()" 
      class="size-12 rounded-xl bg-surface-50 border border-surface-200 flex items-center justify-center hover:bg-surface-100 transition-all active:scale-95 shadow-sm">
      
      <svg class="size-5 text-surface-500 transition-transform group-hover:-translate-x-0.5"
           fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
    </button>

    <div class="space-y-1">
      <h1 class="text-lg font-medium text-surface-900 leading-tight">
        <ng-container [ngSwitch]="true" class="text-[1.2em]">
          <span *ngSwitchCase="isViewMode" class="text-[1.2em]">
            Asset <span class="text-primary-600 text-[1em]">Details</span>
          </span>
          <span *ngSwitchCase="isEditMode">
            Edit <span class="text-primary-600">Assignment</span>
          </span>
          <span *ngSwitchDefault>
            Assign <span class="text-primary-600">Asset</span>
          </span>
        </ng-container>
      </h1>

      <p class="text-[10px] font-medium text-surface-400  tracking-wide">
        <ng-container *ngIf="isViewMode; else formDesc">
          View and manage assets assigned to employees
        </ng-container>
        <ng-template #formDesc>
          Enter assignment and asset specifications
        </ng-template>
      </p>
    </div>
  </div>

  <div class="flex flex-wrap items-center gap-3" *ngIf="isViewMode">

    <app-button variant="secondary" size="sm" (onClick)="goBack()">
      <div class="flex items-center gap-2 px-1">
        <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span class="text-[10px] font-medium  tracking-wide">Back</span>
      </div>
    </app-button>

    <app-button 
      (onClick)="isViewMode = false; isEditMode = true" 
      size="sm">
      <div class="flex items-center gap-2 px-1">
        <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
        <span class="text-[10px] font-medium  tracking-wide">Edit</span>
      </div>
    </app-button>

    <app-button 
      variant="danger" 
      size="sm" 
      (onClick)="promptDelete(asset)">
      <div class="flex items-center gap-2 px-1">
        <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        <span class="text-[10px] font-medium  tracking-wide">Delete</span>
      </div>
    </app-button>

  </div>
</div>

      <div *ngIf="isViewMode" class="animate-in fade-in zoom-in-95 duration-500 pb-12">
  <div class="bg-white rounded-xl shadow-sm border border-surface-200 overflow-hidden">

    <div class="p-5 md:p-6 space-y-6">

      <!-- MAIN CONTENT GRID (MIMICKING SALARY VIEW) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <!-- SUMMARY CARD -->
        <div class="lg:col-span-8 bg-white rounded-xl p-5 border border-surface-200 shadow-sm relative overflow-hidden group transition-all duration-300">
           <div class="relative z-10 space-y-4">
            <div class="flex justify-between items-start">
              <div class="space-y-1">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mb-2 flex items-center gap-2">
                   Asset Information
                </p>
                <h2 class="text-3xl font-medium text-surface-900 tracking-tight leading-none">{{asset.name}}</h2>
                <p class="text-[10px] text-primary-500 font-mono font-medium  tracking-wider mt-2">
                  Asset Tag: {{asset.tag}}
                </p>
              </div>
              <div class="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center border border-primary-100 text-primary-600 shadow-sm">
                <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"/></svg>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-6 pt-5 border-t border-surface-100">
              <div class="space-y-1">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Category</p>
                <p class="text-sm font-medium text-surface-900 tracking-tight">{{asset.category}}</p>
              </div>
              <div class="space-y-1">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Assignment Date</p>
                <p class="text-sm font-medium text-indigo-600 tracking-tight">{{asset.distributedOn | date}}</p>
              </div>
              <div class="space-y-1">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Status</p>
                <p class="text-sm font-medium text-emerald-600 tracking-tight">{{asset.status}}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- STATUS SUMMARY -->
        <div class="lg:col-span-4 bg-white rounded-xl p-5 border border-surface-200 shadow-sm flex flex-col justify-between transition-all">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
                <h3 class="text-[10px] font-medium text-surface-900  tracking-wide leading-none">Asset Health</h3>
                <span class="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded text-[9px] font-medium  tracking-wide border border-emerald-100">STABLE</span>
            </div>
            
            <div class="space-y-1.5">
              <div class="flex items-center justify-between p-2 bg-surface-50 rounded-lg border border-surface-200">
                <span class="text-[10px] font-medium text-surface-400  tracking-wide">State</span>
                <span class="text-xs font-medium text-surface-900">Live</span>
              </div>
              <div class="flex items-center justify-between p-2 bg-white rounded-lg border border-surface-200">
                <span class="text-[10px] font-medium text-indigo-500  tracking-wide">Connectivity</span>
                <span class="text-xs font-medium text-indigo-600">Active</span>
              </div>
              <div class="flex items-center justify-between p-2 bg-white rounded-lg border border-surface-200">
                <span class="text-[10px] font-medium text-emerald-500  tracking-wide">In Use</span>
                <span class="text-xs font-medium text-emerald-600">142 Days</span>
              </div>
            </div>
          </div>
        </div>

        <!-- BREAKDOWN GRID -->
        <div class="lg:col-span-12 grid grid-cols-1 md:grid-cols-12 gap-5">
           
           <!-- EMPLOYEE DETAILS -->
             <div class="md:col-span-6 bg-white rounded-xl p-5 border border-surface-200 shadow-sm transition-all">
              <div class="flex items-center gap-3 mb-4">
                 <div class="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                    <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                 </div>
                 <h3 class="text-[10px] font-medium text-surface-900  tracking-wide">Employee Information</h3>
              </div>

              <div class="space-y-0.5">
                 <div class="flex items-center justify-between p-2 hover:bg-surface-50 rounded-lg transition-all border border-transparent hover:border-surface-100">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide">Assigned Employee</span>
                    <span class="text-xs font-medium text-surface-900">{{asset.employeeName}}</span>
                 </div>
                 <div class="flex items-center justify-between p-2 hover:bg-surface-50 rounded-lg transition-all border border-transparent hover:border-surface-100">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide">Employee Code</span>
                    <span class="text-xs font-medium text-primary-600 font-mono">{{asset.emp_code || 'N/A'}}</span>
                 </div>
                 <div class="flex items-center justify-between p-2 hover:bg-surface-50 rounded-lg transition-all border border-transparent hover:border-surface-100">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide">Department</span>
                    <span class="text-xs font-medium text-surface-900 text-right">IT Infrastructure</span>
                 </div>
              </div>
           </div>

           <!-- ASSET SPECIFICATIONS -->
           <div class="md:col-span-6 bg-white rounded-xl p-5 border border-surface-200 shadow-sm transition-all">
              <div class="flex items-center gap-3 mb-4">
                 <div class="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                    <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"/></svg>
                 </div>
                 <h3 class="text-[10px] font-medium text-surface-900  tracking-wide">Specifications</h3>
              </div>

              <div class="space-y-0.5">
                 <div class="flex items-center justify-between p-2 hover:bg-surface-50 rounded-lg transition-all border border-transparent hover:border-surface-100">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide">Processor</span>
                    <span class="text-xs font-medium text-surface-900 text-right">{{asset.processor || 'N/A'}}</span>
                 </div>
                 <div class="flex items-center justify-between p-2 hover:bg-surface-50 rounded-lg transition-all border border-transparent hover:border-surface-100">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide">Memory (RAM)</span>
                    <span class="text-xs font-medium text-surface-900 text-right">{{asset.memory || 'N/A'}}</span>
                 </div>
                 <div class="flex items-center justify-between p-2 hover:bg-surface-50 rounded-lg transition-all border border-transparent hover:border-surface-100">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide">Storage</span>
                    <span class="text-xs font-medium text-surface-900 text-right">{{asset.storage || 'N/A'}}</span>
                 </div>
              </div>
           </div>

           <!-- NETWORK & SECURITY -->
           <div class="md:col-span-12 bg-white rounded-xl p-4 border border-surface-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 hover:border-surface-300 transition-all group">
              <div class="flex items-center gap-3">
                 <div class="w-10 h-10 rounded-xl bg-surface-50 flex items-center justify-center text-surface-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all border border-surface-200">
                    <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                 </div>
                 <div>
                    <h3 class="text-[10px] font-medium text-surface-900  tracking-wide">Network & Security</h3>
                    <p class="text-[9px] font-medium text-surface-400 mt-0.5  tracking-wide">Infrastructure Protocol</p>
                 </div>
              </div>
              <div class="flex flex-wrap items-center gap-6">
                 <div class="text-right">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Network IP</p>
                    <p class="text-xs font-medium text-surface-900 font-mono">{{asset.network || '192.168.1.104'}}</p>
                 </div>
                 <div class="text-right">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Encryption</p>
                    <p class="text-xs font-medium text-surface-900 ">{{asset.encryption || 'AES-256'}}</p>
                 </div>
                 <div class="text-right">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">Return Due</p>
                    <p class="text-xs font-medium text-rose-600 ">Dec 15, 2027</p>
                 </div>
              </div>
           </div>
        </div>

        <!-- ASSET HISTORY / AUDIT TRAIL -->
        <div class="lg:col-span-12 mt-6" *ngIf="assetHistory.length > 0">
           <div class="bg-white rounded-xl p-5 border border-surface-200 shadow-sm transition-all">
              <div class="flex items-center gap-3 mb-4">
                 <div class="w-7 h-7 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100">
                    <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 </div>
                 <h3 class="text-[10px] font-medium text-surface-900  tracking-wide">Asset Lifecycle History</h3>
              </div>
              <div class="overflow-x-auto">
                 <table class="w-full text-left border-collapse">
                    <thead>
                       <tr class="border-b border-surface-100">
                          <th class="py-2 text-[10px] font-medium text-surface-400  tracking-wide">Date</th>
                          <th class="py-2 text-[10px] font-medium text-surface-400  tracking-wide">Action</th>
                          <th class="py-2 text-[10px] font-medium text-surface-400  tracking-wide">Employee</th>
                          <th class="py-2 text-[10px] font-medium text-surface-400  tracking-wide">Notes</th>
                       </tr>
                    </thead>
                    <tbody>
                       <tr *ngFor="let record of assetHistory" class="border-b border-surface-100 last:border-0 hover:bg-surface-50 transition-colors">
                          <td class="py-2.5 text-xs font-medium text-surface-700">{{record.action_date | date:'mediumDate'}}</td>
                          <td class="py-2.5">
                             <span class="px-2 py-0.5 text-[9px] font-medium  tracking-wide rounded border"
                                   [ngClass]="{
                                      'bg-emerald-50 text-emerald-600 border-emerald-100': record.action === 'Assigned',
                                      'bg-amber-50 text-amber-600 border-amber-100': record.action === 'Maintenance',
                                      'bg-rose-50 text-rose-600 border-rose-100': record.action === 'Returned',
                                      'bg-indigo-50 text-indigo-600 border-indigo-100': record.action === 'Re-Assigned/Updated' || record.action === 'Active'
                                   }">
                                {{record.action}}
                             </span>
                          </td>
                          <td class="py-2.5 text-xs font-medium text-surface-900">{{record.employee_name}} <span class="text-[10px] text-surface-400 font-mono">({{record.emp_code}})</span></td>
                          <td class="py-2.5 text-xs text-surface-600 max-w-xs truncate" [title]="record.notes">{{record.notes || 'N/A'}}</td>
                       </tr>
                    </tbody>
                 </table>
              </div>
           </div>
        </div>

      </div>

    </div>
  </div>
</div>

      <!-- Edit/Add Mode: Unified Form Hub -->
      <app-stepper *ngIf="!isViewMode"
  [steps]="steps"
  [(activeIndex)]="activeStepIndex"
  (complete)="save()">

  <form #f="ngForm" class="space-y-6 py-4">

    <!-- STEP 1 -->
    <div *ngIf="activeStepIndex === 0"
         class="space-y-4 animate-in fade-in slide-in-from-right-6 duration-400">

      <div class="bg-white rounded-xl p-5 border border-surface-200 shadow-sm 
                  grid grid-cols-1 md:grid-cols-3 gap-6">

        <app-input
          label="Asset Tag / Serial"
          [(ngModel)]="asset.tag"
          name="tag"
          [required]="true"
          [error]="errors['tag']"
          (ngModelChange)="validateStep(0)"
          size="sm"
          [noMargin]="true">
        </app-input>

        <app-input
          label="Asset Name"
          [(ngModel)]="asset.name"
          name="name"
          [required]="true"
          [error]="errors['name']"
          (ngModelChange)="validateStep(0)"
          size="sm"
          [noMargin]="true">
        </app-input>

        <app-input
          label="Processor"
          [(ngModel)]="asset.processor"
          name="processor"
          placeholder="e.g. Core i7 vPro"
          size="sm"
          [noMargin]="true">
        </app-input>

        <app-input
          label="Memory (RAM)"
          [(ngModel)]="asset.memory"
          name="memory"
          placeholder="e.g. 32GB DDR5"
          size="sm"
          [noMargin]="true">
        </app-input>

        <app-input
          label="Storage"
          [(ngModel)]="asset.storage"
          name="storage"
          placeholder="e.g. 1TB NVMe"
          size="sm"
          [noMargin]="true">
        </app-input>

        <app-input
          label="Network IP"
          [(ngModel)]="asset.network"
          name="network"
          placeholder="e.g. 192.168.1.1"
          size="sm"
          [noMargin]="true">
        </app-input>

        <app-input
          label="Encryption Type"
          [(ngModel)]="asset.encryption"
          name="encryption"
          placeholder="e.g. AES-256"
          size="sm"
          [noMargin]="true">
        </app-input>

        <div class="space-y-1">
          <label class="text-[10px]  font-medium tracking-wide text-surface-400 block">
            Category
          </label>

          <select
            [(ngModel)]="asset.category"
            name="category"
            (change)="validateStep(0)"
            class="w-full bg-surface-50 border border-surface-200 
                   rounded-xl h-10 px-3 text-sm 
                   focus:ring-2 focus:ring-primary-500/20 
                   focus:border-primary-500 transition outline-none">

            <option value="Laptop">Laptop</option>
            <option value="Mobile">Mobile</option>
            <option value="Headset">Headset</option>
            <option value="Monitor">Monitor</option>
            <option value="Keyboard">Keyboard</option>

          </select>
        </div>

      </div>
    </div>


    <!-- STEP 2 -->
    <div *ngIf="activeStepIndex === 1"
         class="space-y-4 animate-in fade-in slide-in-from-right-6 duration-400">

      <div class="bg-white rounded-xl p-5 border border-surface-200 shadow-sm 
                  grid grid-cols-1 md:grid-cols-3 gap-6">

        <app-input
          label="Select Employee"
          type="select"
          [options]="employees"
          [(ngModel)]="asset.employeeId"
          name="employeeId"
          [required]="true"
          [error]="errors['employeeId']"
          (ngModelChange)="validateStep(1)"
          size="sm"
          [noMargin]="true">
        </app-input>

        <app-input
          label="Employee Name"
          [(ngModel)]="asset.employeeName"
          name="employeeName"
          [required]="true"
          [error]="errors['employeeName']"
          (ngModelChange)="validateStep(1)"
          size="sm"
          [noMargin]="true">
        </app-input>

        <app-input
          label="Assignment Date"
          type="date"
          [(ngModel)]="asset.distributedOn"
          name="distributedOn"
          [required]="true"
          [error]="errors['distributedOn']"
          (ngModelChange)="validateStep(1)"
          size="sm"
          [noMargin]="true">
        </app-input>

      </div>
    </div>


    <!-- STEP 3 -->
    <div *ngIf="activeStepIndex === 2"
         class="space-y-4 animate-in fade-in slide-in-from-right-6 duration-400">

      <div class="bg-white rounded-xl p-6 border border-surface-200 shadow-sm">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 items-end">

          <div>
            <p class="text-[10px]  font-medium tracking-wide text-surface-400 mb-2">
              Registry Entry
            </p>
            <p class="text-base font-medium text-surface-900">
              {{asset.name}}
            </p>
            <p class="text-xs text-primary-600 font-mono font-medium mt-0.5 ">
              UID: {{asset.tag}}
            </p>
          </div>

          <div>
            <p class="text-[10px]  font-medium tracking-wide text-surface-400 mb-2">
              Assigned Operator
            </p>
            <p class="text-base font-medium text-surface-900">
              {{asset.employeeName}}
            </p>
            <p class="text-xs text-surface-500 font-mono mt-0.5">
              {{asset.emp_code || asset.employeeId}}
            </p>
          </div>

          <div class="space-y-2">
            <label class="text-[10px]  font-medium tracking-wide text-surface-400 block">
              Assignment Status
            </label>
            <select
              [(ngModel)]="asset.status"
              name="status"
              (ngModelChange)="validateStep(2)"
              class="w-full bg-surface-50 border border-surface-200 
                     rounded-xl h-10 px-3 text-sm 
                     focus:ring-2 focus:ring-primary-500/20 
                     focus:border-primary-500 transition outline-none font-medium  tracking-wide">
              <option value="Active">Active</option>
              <option value="In Repair">In Repair</option>
              <option value="Retired">Retired</option>
            </select>
          </div>

        </div>
      </div>

    </div>

  </form>
</app-stepper>

      <!-- Premium Purge Authorization Overlay -->
      <div *ngIf="isDeleteModalOpen"
     class="fixed inset-0 z-[100] flex items-center justify-center p-6 
            bg-white/60 backdrop-blur-sm animate-in fade-in duration-200">

  <div class="bg-white rounded-xl p-8 max-w-lg w-full 
              shadow-sm border border-surface-200 
              space-y-8 animate-in zoom-in-95 duration-300">

    <!-- ICON -->
    <div class="size-20 rounded-xl bg-white 
                border border-surface-200 
                flex items-center justify-center 
                text-rose-600 mx-auto shadow-sm">

      <svg class="size-10" fill="none" viewBox="0 0 24 24"
           stroke="currentColor" stroke-width="2">
        <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 
                 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 
                 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>

    </div>

    <!-- CONTENT -->
    <div class="text-center space-y-3">

      <h3 class="text-lg font-medium text-surface-900">
        Delete this asset?
      </h3>

      <p class="text-sm text-surface-500 leading-relaxed">
        This action will permanently remove
        <span class="font-medium text-surface-900">
          {{assetToDelete?.name}}
        </span>
        from the registry. This cannot be undone.
      </p>

    </div>

    <!-- ACTIONS -->
    <div class="flex flex-col sm:flex-row gap-4 pt-2">

      <button
        (click)="closeDeleteModal()"
        class="flex-1 h-12 bg-surface-100 hover:bg-slate-200 
               text-surface-700 font-medium rounded-xl 
               text-sm transition active:scale-95">

        Cancel

      </button>

      <button
        (click)="confirmDelete()"
        class="flex-1 h-12 bg-white hover:bg-white 
               text-surface-900 font-medium rounded-xl 
               text-sm transition active:scale-95 shadow-sm">

        Delete

      </button>

    </div>

  </div>
 </div>
</div>
  `,
  styles: [`:host { display: block; background-color: #fbfcff; min-height: 100vh; }`]
})
export class EmployeeAssetFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private assetService = inject(AssetService);
  private employeeService = inject(EmployeeService);
  private toast = inject(ToastService);

  isEditMode = false;
  isViewMode = false;
  activeStepIndex = 0;

  steps: Step[] = [
    { label: 'Asset Details', icon: 'inventory_2' },
    { label: 'Assignment', icon: 'person_add' },
    { label: 'Finalize', icon: 'task_alt', isValid: true }
  ];

  asset: EmployeeAsset = {
    id: 0,
    tag: '',
    employeeId: '',
    name: '',
    category: 'Laptop',
    employeeName: '',
    distributedOn: '',
    status: 'Active',
    processor: '',
    memory: '',
    storage: '',
    network: '',
    encryption: ''
  };
  errors: any = {};
  isDeleteModalOpen = false;
  assetToDelete: any = null;
  employees: any[] = [];
  assetHistory: any[] = [];

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.assetService.getEmployeeAssetById(id).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            const data = res.data;
            this.asset = {
              id: data.id,
              tag: data.tag,
              employeeId: data.employee_id,
              name: data.name,
              category: data.category,
              employeeName: data.employee_name || 'N/A',
              emp_code: data.emp_code,
              distributedOn: data.distributed_on ? new Date(data.distributed_on).toISOString().split('T')[0] : '',
              status: data.status,
              notes: data.notes,
              processor: data.processor || '',
              memory: data.memory || '',
              storage: data.storage || '',
              network: data.network || '',
              encryption: data.encryption || ''
            };

            if (this.router.url.includes('/edit/')) {
              this.isEditMode = true;
              this.steps.forEach(s => s.isValid = true);
            } else {
              this.isViewMode = true;
            }
          }
        },
        error: () => {
          this.toast.show('Asset not found', 'error');
          this.goBack();
        }
      });

      this.assetService.getAssetHistory(id).subscribe({
        next: (res) => {
          if (res.success) {
            this.assetHistory = res.data;
          }
        }
      });
    }
    this.loadEmployees();
  }

  loadEmployees() {
    this.employeeService.fetchEmployees(1, 1000).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.employees = res.data.map((e: any) => ({
            label: `${e.name} (${e.employee_id})`,
            value: e.id
          }));
        }
      }
    });
  }

  validateStep(index: number): boolean {
    this.errors = {};
    let isValid = true;
    if (index === 0) {
      if (!this.asset.tag) { this.errors.tag = 'Required'; isValid = false; }
      if (!this.asset.name) { this.errors.name = 'Required'; isValid = false; }
      this.steps[0].isValid = isValid;
    } else if (index === 1) {
      if (!this.asset.employeeId) { this.errors.employeeId = 'Required'; isValid = false; }
      if (!this.asset.distributedOn) { this.errors.distributedOn = 'Required'; isValid = false; }
      this.steps[1].isValid = isValid;
    } else if (index === 2) {
      this.steps[2].isValid = true;
    }
    return isValid;
  }

  goBack() {
    this.router.navigate(['/assets/employee']);
  }

  promptDelete(asset: any) {
    this.assetToDelete = asset;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.assetToDelete = null;
  }

  confirmDelete() {
    if (this.assetToDelete) {
      this.assetService.deleteEmployeeAsset(this.assetToDelete.id).subscribe({
        next: () => {
          this.toast.show('Asset purged successfully', 'success');
          this.isDeleteModalOpen = false;
          setTimeout(() => this.goBack(), 1000);
        },
        error: () => this.toast.show('Failed to delete asset', 'error')
      });
    }
  }

  save() {
    if (this.validateStep(0) && this.validateStep(1)) {
      // Backend expects employee_id (UUID), tag, name, category, distributed_on
      const payload = {
        id: this.asset.id,
        tag: this.asset.tag,
        name: this.asset.name,
        category: this.asset.category,
        employeeId: this.asset.employeeId,
        distributedOn: this.asset.distributedOn,
        status: this.asset.status,
        notes: this.asset.notes,
        processor: this.asset.processor,
        memory: this.asset.memory,
        storage: this.asset.storage,
        network: this.asset.network,
        encryption: this.asset.encryption
      };

      this.assetService.saveEmployeeAsset(payload).subscribe({
        next: () => {
          this.toast.show(this.isEditMode ? 'Asset updated' : 'Asset assigned', 'success');
          setTimeout(() => this.goBack(), 1500);
        },
        error: (err) => {
          this.toast.show(err.error?.message || 'Failed to save asset', 'error');
        }
      });
    } else {
      this.toast.show('Please complete all steps', 'error');
    }
  }
}




