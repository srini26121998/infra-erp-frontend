import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { RoleService } from '../../../core/services/role.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [
    CommonModule,
    ToastComponent,
    ButtonComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- PAGE HEADER -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Roles & Permissions</h1>
              <p class="text-[12px] text-surface-400 mt-0.5">System Access Protocol Management</p>
            </div>
            <app-button (onClick)="openAddModal()">
              + Add Role
            </app-button>
          </div>

      <!-- Desktop Table View -->
      <div class="hidden lg:block bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden flex flex-col">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-surface-50 border-b border-surface-100">
              <th class="px-4 py-3 text-[10px] font-medium text-surface-400  tracking-wide">Role Name</th>
              <th class="px-4 py-3 text-[10px] font-medium text-surface-400  tracking-wide text-center">Permissions</th>
              <th class="px-4 py-3 text-[10px] font-medium text-surface-400  tracking-wide text-center">Users</th>
              <th class="px-4 py-3 text-[10px] font-medium text-surface-400  tracking-wide text-center">Status</th>

            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            <tr *ngFor="let role of roles()" (click)="navigateToView(role.id)" class="group hover:bg-surface-50 cursor-pointer transition-colors duration-200">
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <div class="size-9 rounded-lg bg-white text-surface-900 border border-surface-200 flex items-center justify-center font-medium text-xs shadow-sm">
                    {{ role.name.substring(0, 1) }}
                  </div>
                  <div>
                    <span class="block text-xs font-medium text-surface-900 group-hover:text-surface-600 transition-colors  tracking-tight">{{ role.name }}</span>
                    <span class="block text-[9px] font-medium text-surface-300 font-mono ">ID: {{ role.id }}</span>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 text-center">
                 <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-white text-surface-900 text-[10px] font-medium  tracking-wider border border-surface-200">
                    {{ role.permissionsCount }} <span class="opacity-50 ml-1">RULES</span>
                 </span>
              </td>
              <td class="px-4 py-3 text-center">
                 <div class="flex items-center justify-center -space-x-1.5">
                    <div *ngFor="let i of [1,2,3]" class="size-6 rounded-full border border-white bg-surface-100 flex items-center justify-center text-surface-300">
                        <svg class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    </div>
                    <div class="size-6 rounded-full border border-white bg-white text-surface-900 flex items-center justify-center text-[9px] font-medium z-10 shadow-sm leading-none tabular-nums">
                        {{ role.usersCount }}
                    </div>
                 </div>
              </td>
              <td class="px-4 py-3 text-center">
                <div class="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-medium  tracking-wide border" [ngClass]="getStatusClass(role.status)">
                    {{ role.status }}
                </div>
              </td>

            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile Card View -->
      <div class="lg:hidden grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <div *ngFor="let role of roles()" (click)="navigateToView(role.id)" class="bg-white border border-surface-200 rounded-xl p-4 shadow-sm active:scale-95 transition-transform cursor-pointer relative overflow-hidden group hover:border-surface-200">
            <div class="flex flex-col gap-4">
                <div class="flex justify-between items-start gap-2">
                    <div class="flex items-center gap-3 min-w-0">
                        <div class="size-12 rounded-xl bg-white text-surface-900 border border-surface-200 flex items-center justify-center font-medium text-lg shrink-0">
                             {{ role.name.substring(0, 1) }}
                        </div>
                        <div class="min-w-0">
                            <span class="block text-base font-medium text-surface-900 truncate  tracking-tight">{{ role.name }}</span>
                            <span class="block text-[10px] font-medium text-surface-400  tracking-wide">{{ role.usersCount }} Users</span>
                        </div>
                    </div>
                     <div class="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[9px] font-medium  tracking-wide border shrink-0" [ngClass]="getStatusClass(role.status)">
                        {{ role.status }}
                    </div>
                </div>
                
                <div class="space-y-3 py-4 border-t border-surface-100 border-dashed">
                    <div class="flex justify-between items-center text-[10px] font-medium text-surface-600  tracking-wide">
                        <span class="text-surface-400">Total Permissions</span>
                        <span class="font-mono bg-white px-2 py-0.5 rounded border border-surface-200 text-surface-900">{{ role.permissionsCount }}</span>
                    </div>
                </div>
            </div>
        </div>
      </div>
      
       <!-- Delete Confirmation Modal Overlay -->
      <div *ngIf="isDeleteModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-50/50">
          <div class="bg-white rounded-xl border border-surface-200 shadow-sm max-w-sm w-full p-6 space-y-4">
              <h3 class="text-lg font-medium text-surface-900 text-center  tracking-tight">Confirm Deletion</h3>
              <p class="text-sm text-surface-600 text-center px-2">
                  Are you sure you want to delete <span class="font-medium text-surface-900">{{roleToDelete?.name}}</span>? This action is irreversible and will revoke access for all assigned users.
              </p>
              <div class="grid grid-cols-2 gap-3 pt-2">
                  <button (click)="closeDeleteModal()" class="px-4 py-2 bg-white text-surface-400 border border-surface-200 rounded-xl hover:text-surface-900 font-medium text-[10px]  tracking-wider">Cancel</button>
                  <button (click)="confirmDelete()" class="px-4 py-2 bg-white text-surface-900 border border-surface-200 rounded-xl hover:bg-surface-50 font-medium text-[10px]  tracking-wider">Delete Role</button>
              </div>
          </div>
      </div>

        </div>
      </div>
  `
})
export class RoleListComponent implements OnInit {
  private router = inject(Router);
  private roleService = inject(RoleService);
  private toast = inject(ToastService);

  roles = this.roleService.roles;
  isDeleteModalOpen = false;
  roleToDelete: any = null;

  ngOnInit() {
    this.roleService.fetchRoles().subscribe({
      error: () => this.toast.show('Failed to fetch roles', 'error')
    });
  }

  navigateToView(id: number | string) {
    this.router.navigate(['/roles', id]);
  }

  openAddModal() {
    this.router.navigate(['/roles/new']);
  }

  editRole(id: number | string) {
    this.router.navigate(['/roles', id, 'edit']);
  }

  promptDelete(role: any) {
    this.roleToDelete = role;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.roleToDelete = null;
  }

  confirmDelete() {
    if (this.roleToDelete) {
      this.roleService.deleteRole(this.roleToDelete.id).subscribe({
        next: () => {
          this.toast.show('Role deleted successfully', 'success');
          this.closeDeleteModal();
        },
        error: () => this.toast.show('Failed to delete role', 'error')
      });
    }
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'Active': return 'bg-white text-emerald-600 border-surface-200';
      case 'Inactive': return 'bg-white text-rose-600 border-surface-200';
      default: return 'bg-surface-50 text-surface-600 border-surface-100';
    }
  }
}



