import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { RoleService, Role } from '../../../core/services/role.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';

@Component({
  selector: 'app-role-view',
  standalone: true,
  imports: [CommonModule, ToastComponent],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;" *ngIf="role">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- PAGE HEADER -->
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div class="flex items-center gap-4">
              <div class="size-12 rounded-xl bg-white text-surface-900 border border-surface-200 flex items-center justify-center font-medium text-xl shadow-sm shrink-0">
                {{ role.name.substring(0, 1) }}
              </div>
              <div>
                <div class="flex items-center gap-3">
                  <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">{{ role.name }}</h1>
                  <span class="px-2.5 py-0.5 rounded-full text-[9px] font-medium  tracking-wide border shrink-0" [ngClass]="getStatusClass(role.status)">{{ role.status }}</span>
                </div>
                <div class="flex items-center gap-2 mt-0.5">
                  <span class="text-[12px] text-surface-400">{{ role.usersCount }} Users Assigned</span>
                  <span class="text-surface-200">/</span>
                  <span class="text-[12px] text-surface-400">{{ role.permissionsCount }} Permissions Active</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-3">
              <button (click)="goBack()" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all active:scale-95" title="Go Back">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
              <button (click)="promptDelete()" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all active:scale-95" title="Delete Role">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
              <button (click)="editRole()" class="px-5 py-2.5 bg-white border border-surface-200 rounded-xl text-xs font-medium  text-surface-900 transition-all hover:bg-surface-50 active:scale-95 flex items-center gap-2">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" stroke-linecap="round" stroke-linejoin="round"/></svg>
                Edit Role
              </button>
            </div>
          </div>

          <!-- Main Content -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <!-- Left Column -->
            <div class="lg:col-span-4 flex flex-col gap-6">
              <!-- Description Card -->
              <div class="bg-white rounded-xl border border-surface-200 p-6 shadow-sm flex-1">
                <div class="space-y-5">
                  <div class="space-y-3">
                    <p class="text-xs font-medium text-surface-400  tracking-[0.2em]">
                      Role Description
                    </p>
                    <p class="text-sm text-surface-600 font-medium leading-relaxed">
                      {{ role.description || "No specific description has been provided for this role protocol." }}
                    </p>
                  </div>

                  <div class="pt-6 border-t border-surface-100 grid grid-cols-2 gap-6">
                    <div class="space-y-1">
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide">Created</p>
                      <p class="text-sm font-medium text-surface-900">Jan 2024</p>
                    </div>
                    <div class="text-right space-y-1">
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide">Reference</p>
                      <p class="text-xs font-medium font-mono text-surface-400 leading-tight truncate">ID: {{ role.id }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Stats Card -->
              <div class="bg-white rounded-xl border border-surface-200 p-6 space-y-4 shadow-sm">
                <h3 class="text-xs font-medium text-surface-400  tracking-[0.2em] mb-4">Role Overview</h3>

                <div class="space-y-3">
                  <div *ngFor="let stat of [
                    { label: 'Total Permissions', val: role.permissions.length },
                    { label: 'Assigned Users', val: role.usersCount },
                    { label: 'Security Level', val: 'Standard' }
                  ]" class="flex items-center justify-between p-4 bg-white rounded-xl border border-surface-200 group/stat hover:border-surface-200 transition-colors">
                    <span class="text-[11px] font-medium text-surface-400  tracking-wide group-hover/stat:text-surface-600 transition-colors">
                      {{ stat.label }}
                    </span>
                    <span class="text-xs font-medium text-surface-900">
                      {{ stat.val || 0 }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Column -->
            <div class="lg:col-span-8">
              <div class="bg-white rounded-xl border border-surface-200 p-6 shadow-sm h-full flex flex-col">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-surface-50">
                  <h3 class="text-xs font-medium text-surface-400  tracking-[0.2em] flex items-center gap-2">
                    <div class="size-1.5 rounded-full bg-surface-400"></div> Assigned Permissions
                  </h3>
                  <div class="inline-flex px-2.5 py-1 rounded-lg bg-white border border-surface-200 items-center gap-2 text-[10px] text-surface-600 font-medium  tracking-wide w-fit">
                    <div class="size-2 rounded-full bg-surface-400"></div>
                    Active Matrix
                  </div>
                </div>

                <div class="space-y-10 flex-1">
                  <div *ngFor="let group of roleService.permissionGroups" class="space-y-5">
                    <h4 class="text-xs font-medium text-surface-400  tracking-wide pl-1">
                      {{ group.name }}
                    </h4>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div *ngFor="let perm of group.permissions" class="flex items-center gap-3 px-4 py-3 rounded-xl border transition-all"
                        [ngClass]="hasPermission(perm) ? 'bg-white border-surface-200 shadow-sm' : 'bg-surface-50 border-surface-100 opacity-50'">
                        <div class="size-5 rounded-full flex items-center justify-center shrink-0"
                          [ngClass]="hasPermission(perm) ? 'bg-surface-900 text-white shadow-sm' : 'bg-surface-200 text-surface-400'">
                          <svg *ngIf="hasPermission(perm)" class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                            <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                          <svg *ngIf="!hasPermission(perm)" class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                            <path d="M6 18L18 6M6 6l12 12" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </div>
                        <span class="text-xs font-medium text-surface-700  tracking-tight truncate">
                          {{ formatPermission(perm) }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div *ngIf="isDeleteModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-50/50">
      <div class="bg-white rounded-xl border border-surface-200 shadow-sm max-w-sm w-full p-6 space-y-4">
        <h3 class="text-lg font-medium text-surface-900 text-center  tracking-tight">Confirm Deletion</h3>
        <p class="text-sm text-surface-600 text-center px-2">
          Are you sure you want to delete <span class="font-medium text-surface-900">{{role?.name}}</span>? This action is irreversible and will revoke access for all assigned users.
        </p>
        <div class="grid grid-cols-2 gap-3 pt-2">
          <button (click)="closeDeleteModal()" class="px-4 py-2 bg-white text-surface-400 border border-surface-200 rounded-xl hover:text-surface-900 font-medium text-[10px]  tracking-wider">Cancel</button>
          <button (click)="confirmDelete()" class="px-4 py-2 bg-white text-surface-900 border border-surface-200 rounded-xl hover:bg-surface-50 font-medium text-[10px]  tracking-wider">Delete Role</button>
        </div>
      </div>
    </div>

    <!-- Not Found State -->
    <div *ngIf="!role" class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="flex items-center justify-center min-h-[70vh]">
          <div class="text-center space-y-6">
            <div class="size-24 bg-white rounded-xl mx-auto flex items-center justify-center text-surface-200 border border-surface-200 shadow-sm">
              <svg class="size-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div class="space-y-2">
              <h2 class="text-2xl font-medium text-surface-900 tracking-tight">Role Not Found</h2>
              <p class="text-sm font-medium text-surface-500 max-w-sm mx-auto">
                The requested role does not exist or may have been removed from the system.
              </p>
            </div>
            <button (click)="goBack()" class="px-5 py-2.5 bg-white border border-surface-200 rounded-xl text-xs font-medium  text-surface-900 transition-all hover:bg-surface-50 active:scale-95">
              Back to Roles
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class RoleViewComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  roleService = inject(RoleService);

  role: Role | undefined;
  isDeleteModalOpen = false;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.roleService.getRoleById(+id).subscribe({
        next: (res) => {
          if (res.success) {
            const r = res.data;
            this.role = {
              id: r.id,
              name: r.name,
              description: r.description,
              permissions: r.permissions || [],
              permissionsCount: this.roleService.getPermissionsCount(r.permissions || []),
              usersCount: r.user_count || '0',
              status: 'Active'
            };
          }
        },
        error: () => this.toast.show('Role not found', 'error')
      });
    }
  }

  hasPermission(perm: string): boolean {
    return (
      this.role?.permissions?.includes(perm) ||
      this.role?.permissions?.includes('all') ||
      false
    );
  }

  formatPermission(perm: string): string {
    return perm
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  editRole() {
    if (this.role) {
      this.router.navigate(['/roles', this.role.id, 'edit']);
    }
  }

  promptDelete() {
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
  }

  confirmDelete() {
    if (this.role) {
      this.roleService.deleteRole(this.role.id).subscribe({
        next: () => {
          this.toast.show('Role deleted successfully', 'success');
          this.router.navigate(['/roles']);
        },
        error: () => this.toast.show('Failed to delete role', 'error')
      });
    }
  }

  goBack() {
    this.router.navigate(['/roles']);
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'Active':
        return 'bg-white text-emerald-600 border-surface-200';
      case 'Inactive':
        return 'bg-white text-rose-600 border-surface-200';
      default:
        return 'bg-surface-50 text-surface-600 border-surface-100';
    }
  }
}
