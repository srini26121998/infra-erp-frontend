import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { RoleService, Role } from '../../../core/services/role.service';

@Component({
  selector: 'app-role-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent, InputComponent],
  template: `
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- PAGE HEADER -->
          <div class="flex items-center justify-between gap-3">
            <div>
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">{{isEditMode ? 'Modify Protocol' : 'New Access Protocol'}}</h1>
            </div>
            <app-button variant="secondary" (onClick)="goBack()">Cancel</app-button>
          </div>

      <!-- Card Wrapper -->
      <div class="bg-white rounded-xl border border-surface-100 shadow-sm">
        <!-- Stepper Progress Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 pt-6 mb-6">
            <div *ngFor="let step of steps; let i = index" class="flex items-center flex-1">
                <div class="flex flex-col items-center">
                <div [class.bg-surface-900]="currentStep >= i + 1" 
                        [class.text-white]="currentStep >= i + 1"
                        [class.bg-surface-200]="currentStep < i + 1"
                        [class.text-surface-500]="currentStep < i + 1"
                        class="size-8 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300 shadow-sm border-4 border-white">
                    {{i + 1}}
                </div>
                <span class="text-[9px] font-medium text-surface-400  tracking-wide mt-2"
                        [class.text-surface-900]="currentStep === (i + 1)">
                    {{step}}
                </span>
                </div>
                <div *ngIf="i < steps.length - 1" class="h-0.5 flex-1 mx-4 rounded-full bg-surface-100">
                <div class="h-full bg-surface-900 transition-all duration-500" [style.width]="currentStep > i + 1 ? '100%' : '0%'"></div>
                </div>
            </div>
        </div>

        <div class="bg-white rounded-xl p-6 border border-surface-200 mx-6 mb-6">

        <!-- Step 1: Basic Info -->
        <div *ngIf="currentStep === 1" class="space-y-5">
          <h2 class="text-[10px] font-medium text-surface-400  tracking-[0.2em] mb-4">Protocol Identity</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <app-input 
              label="Role Designation" 
              placeholder="e.g., HR Manager, IT Admin"
              [(ngModel)]="currentRole.name" 
              name="name" 
              [required]="true">
            </app-input>
            
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1 ml-1">Protocol Description</label>
              <textarea 
                [(ngModel)]="currentRole.description" 
                name="description" 
                rows="3" 
                class="w-full bg-white border border-surface-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none placeholder-surface-400" 
                placeholder="Define access boundaries and responsibilities...">
              </textarea>
            </div>

            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1 ml-1">Initial Status</label>
              <select 
                [(ngModel)]="currentRole.status" 
                name="status" 
                class="w-full bg-white border border-surface-200 rounded-xl h-[48px] px-4 text-sm font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all">
                <option value="Active">Active / Operational</option>
                <option value="Inactive">Inactive / Suspended</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Step 2: Permissions -->
        <div *ngIf="currentStep === 2" class="space-y-5">
          <h2 class="text-[10px] font-medium text-surface-400  tracking-[0.2em] mb-4">Access Matrix Selection</h2>
          <div class="space-y-3 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
            <div *ngFor="let group of roleService.permissionGroups" class="bg-white rounded-xl p-4 border border-surface-100">
              <h3 class="text-[10px] font-medium text-surface-500  tracking-wide mb-3 flex items-center gap-2">
                <div class="size-1.5 rounded-full bg-surface-300"></div>
                {{group.name}}
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div *ngFor="let perm of group.permissions" 
                  (click)="togglePermission(perm)"
                  class="flex items-center gap-3 px-3 py-2 bg-white rounded-lg border border-surface-100 cursor-pointer hover:border-surface-200 transition-colors group">
                  <div class="size-4 rounded border flex items-center justify-center transition-colors shrink-0"
                    [class.bg-white]="currentRole.permissions?.includes(perm)"
                    [class.border-slate-950]="currentRole.permissions?.includes(perm)"
                    [class.bg-white]="!currentRole.permissions?.includes(perm)"
                    [class.border-surface-200]="!currentRole.permissions?.includes(perm)">
                    <svg *ngIf="currentRole.permissions?.includes(perm)" class="size-2.5 text-surface-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4"><path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </div>
                  <span class="text-xs font-medium text-surface-600 group-hover:text-surface-900 transition-colors  tracking-tight truncate">{{formatPermission(perm)}}</span>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-white border border-surface-200 rounded-xl p-3 flex items-start gap-3">
            <div class="size-8 rounded-lg bg-white border border-surface-200 flex items-center justify-center text-surface-900 shrink-0">
               <span class="text-xs font-medium">{{currentRole.permissions?.length || 0}}</span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-[10px] font-medium text-surface-900  tracking-wide leading-none mt-1">Active Directives Selected</p>
              <p class="text-[9px] text-surface-400 font-medium  tracking-wider mt-1 opacity-70">Review the matrix before proceeding to final verification.</p>
            </div>
          </div>
        </div>

        <!-- Step 3: Review -->
        <div *ngIf="currentStep === 3" class="space-y-4">
          <h2 class="text-[10px] font-medium text-surface-400  tracking-[0.2em] mb-4">Final Protocol Audit</h2>
          
          <div class="bg-white rounded-xl p-6 text-surface-900 border border-surface-200 shadow-sm">
            <div class="relative z-10">
               <h3 class="text-xl font-medium  tracking-tight mb-2 truncate">{{currentRole.name}}</h3>
               <p class="text-[11px] text-surface-400 font-medium  tracking-wide mb-4 leading-relaxed line-clamp-2" *ngIf="currentRole.description">{{currentRole.description}}</p>
               <div class="flex flex-wrap items-center gap-4">
                 <span class="px-3 py-1 rounded-lg text-[9px] font-medium  tracking-[0.2em] border border-surface-200 bg-surface-50">
                   Status: {{currentRole.status}}
                 </span>
                 <div class="hidden sm:block h-4 w-px bg-surface-200"></div>
                 <span class="text-[9px] font-medium  tracking-[0.2em] text-surface-900">
                   {{currentRole.permissions?.length || 0}} Directives Mapped
                 </span>
               </div>
            </div>
          </div>

          <div class="space-y-3">
            <h4 class="text-[10px] font-medium text-surface-400  tracking-[0.2em] pl-1">Directive Mapping</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              <div *ngFor="let perm of currentRole.permissions" 
                class="flex items-center gap-2 bg-surface-50 border border-surface-100 rounded-lg px-3 py-2 group hover:border-surface-200 transition-colors">
                <svg class="size-3 text-surface-900 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                  <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span class="text-[10px] font-medium text-surface-700  tracking-tight group-hover:text-surface-900 truncate">{{formatPermission(perm) || 'All Access Permit'}}</span>
              </div>
            </div>
            <p *ngIf="!currentRole.permissions || currentRole.permissions.length === 0" 
              class="text-[10px] font-medium text-surface-400  tracking-wide text-center py-4 bg-white rounded-xl border border-surface-200">No security directives assigned.</p>
          </div>
        </div>

        </div>
        <!-- End form content -->

        <div class="px-6 pb-6">
          <div class="flex justify-between items-center w-full">
            <app-button variant="secondary" (onClick)="goBack()">Cancel</app-button>
            <div class="flex gap-3">
              <app-button *ngIf="currentStep > 1" variant="secondary" (onClick)="previousStep()">Previous</app-button>
              <app-button *ngIf="currentStep < 3" (onClick)="nextStep()">Continue</app-button>
              <app-button *ngIf="currentStep === 3" variant="primary" (onClick)="saveRole()">{{isEditMode ? 'Update' : 'Create'}} Role</app-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  `
})
export class RoleFormComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  roleService = inject(RoleService);

  isEditMode = false;
  currentStep = 1;
  steps = ['Basic Info', 'Permissions', 'Review'];

  currentRole: Partial<Role> = {
    name: '',
    description: '',
    permissions: [],
    status: 'Active',
    usersCount: '0'
  };

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.roleService.getRoleById(+id).subscribe({
        next: (res) => {
          if (res.success) {
            this.currentRole = res.data;
          }
        },
        error: () => {
          this.toast.show('Role not found', 'error');
          this.router.navigate(['/roles']);
        }
      });
    }
  }

  nextStep() {
    if (this.currentStep === 1 && !this.currentRole.name) {
      this.toast.show('Please enter a role name', 'error');
      return;
    }
    if (this.currentStep < 3) {
      this.currentStep++;
    }
  }

  previousStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  togglePermission(perm: string) {
    if (!this.currentRole.permissions) this.currentRole.permissions = [];

    const index = this.currentRole.permissions.indexOf(perm);
    if (index === -1) {
      this.currentRole.permissions.push(perm);
    } else {
      this.currentRole.permissions.splice(index, 1);
    }
  }

  formatPermission(perm: string): string {
    return perm.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  }

  saveRole() {
    if (!this.currentRole.name) {
      this.toast.show('Please enter a role name', 'error');
      return;
    }

    const roleData = {
      name: this.currentRole.name,
      description: this.currentRole.description,
      permissions: this.currentRole.permissions || [],
      status: this.currentRole.status || 'Active'
    };

    const action = this.isEditMode && this.currentRole.id
      ? this.roleService.updateRole(this.currentRole.id, roleData)
      : this.roleService.createRole(roleData);

    action.subscribe({
      next: () => {
        this.toast.show(`Role ${this.isEditMode ? 'updated' : 'created'} successfully`, 'success');
        this.router.navigate(['/roles']);
      },
      error: () => this.toast.show('Failed to save role', 'error')
    });
  }

  goBack() {
    this.router.navigate(['/roles']);
  }
}



