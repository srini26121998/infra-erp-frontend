import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { BranchService } from '../../../core/services/branch.service';

@Component({
  selector: 'app-branch-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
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
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Branches</h1>
              <p class="text-[12px] text-surface-400 mt-0.5">Manage regional office locations and sites</p>
            </div>
            <app-button (onClick)="openAddModal()" class="w-full sm:w-auto shrink-0">
              <span class="flex items-center justify-center gap-2">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M12 4v16m8-8H4" /></svg>
                Add Branch
              </span>
            </app-button>
          </div>

      <!-- Desktop Table View -->
      <div class="hidden xl:block bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden flex flex-col">
        <table class="w-full text-left border-collapse text-xs md:text-sm">
          <thead>
            <tr class="bg-surface-50 border-b border-surface-200">
              <th class="p-4 text-[10px] font-medium text-surface-400  tracking-[0.2em]">Branch Name</th>
              <th class="p-4 text-[10px] font-medium text-surface-400  tracking-[0.2em]">Location</th>
              <th class="p-4 text-[10px] font-medium text-surface-400  tracking-[0.2em]">Manager</th>
              <th class="p-4 text-[10px] font-medium text-surface-400  tracking-[0.2em]">Contact</th>
              <th class="p-4 text-[10px] font-medium text-surface-400  tracking-[0.2em] text-center">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr *ngFor="let branch of branches()" (click)="navigateToView(branch.id)" class="group hover:bg-surface-50/50 cursor-pointer transition-colors duration-200">
              <td class="p-4">
                <div class="flex items-center gap-3">
                  <div class="size-10 rounded-xl bg-white text-surface-900 flex items-center justify-center font-medium text-sm  border border-surface-200">
                    {{ branch.name.substring(0, 2) }}
                  </div>
                  <div class="min-w-0">
                    <span class="block text-sm font-medium text-surface-900 truncate">{{ branch.name }}</span>
                    <span class="block text-[10px] font-medium text-surface-400  tracking-wide">{{ branch.code }}</span>
                  </div>
                </div>
              </td>
              <td class="p-4 text-xs font-medium text-surface-600">
                <div class="flex items-center gap-2">
                    <svg class="size-3.5 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    {{ branch.location }}
                </div>
              </td>
              <td class="p-4">
                 <div class="flex items-center gap-3">
                    <div class="size-7 rounded-full bg-white text-surface-900 flex items-center justify-center text-[10px] font-medium border border-surface-200 shadow-sm">
                        {{ branch.manager.substring(0, 1) }}
                    </div>
                    <span class="text-xs font-medium text-surface-700">{{ branch.manager }}</span>
                 </div>
              </td>
              <td class="p-4">
                <div class="space-y-0.5">
                    <div class="text-[11px] font-medium text-surface-900">{{ branch.email }}</div>
                    <div class="text-[10px] font-medium text-surface-400  tracking-tight">{{ branch.phone }}</div>
                </div>
              </td>
              <td class="p-4 text-center">
                <div class="inline-flex items-center justify-center px-2 py-1 rounded-full text-[9px] font-medium  tracking-wide border" [ngClass]="{'bg-white text-emerald-600 border-surface-200': branch.status === 'Active', 'bg-white text-rose-600 border-surface-200': branch.status === 'Inactive'}">
                    {{ branch.status }}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile/Tablet Card View -->
      <div class="xl:hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div *ngFor="let branch of branches()" (click)="navigateToView(branch.id)" class="bg-white border border-surface-200 rounded-xl p-5 shadow-sm active:scale-95 transition-transform cursor-pointer relative overflow-hidden group">
            <div class="relative z-10 flex flex-col gap-5">
                <div class="flex justify-between items-start">
                    <div class="flex items-center gap-3">
                        <div class="size-12 rounded-xl bg-white text-surface-900 flex items-center justify-center font-medium text-lg  border border-surface-200">
                            {{ branch.name.substring(0, 2) }}
                        </div>
                        <div class="min-w-0">
                            <span class="block text-base font-medium text-surface-900 truncate">{{ branch.name }}</span>
                            <span class="block text-[10px] font-medium text-surface-400  tracking-wide">{{ branch.code }}</span>
                        </div>
                    </div>
                     <div class="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[9px] font-medium  tracking-wide border shrink-0" [ngClass]="{'bg-white text-emerald-600 border-surface-200': branch.status === 'Active', 'bg-white text-rose-600 border-surface-200': branch.status === 'Inactive'}">
                        {{ branch.status }}
                    </div>
                </div>
                
                <div class="space-y-3 py-4 border-y border-surface-100 border-dashed">
                    <div class="flex items-center gap-3 text-xs font-medium text-surface-600">
                        <div class="size-8 rounded-lg bg-white flex items-center justify-center text-surface-400 shrink-0 border border-surface-200">
                          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        </div>
                        <span class="truncate">{{ branch.location }}</span>
                    </div>
                    <div class="flex items-center gap-3 text-xs font-medium text-surface-600">
                        <div class="size-8 rounded-lg bg-white flex items-center justify-center text-surface-400 shrink-0 border border-surface-200">
                          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        </div>
                        <span class="truncate">{{ branch.manager }}</span>
                    </div>
                </div>

                <div class="flex items-center justify-between text-[10px] font-medium text-surface-900  tracking-wide">
                    <span>View Details</span>
                    <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </div>
            </div>
        </div>
      </div>

        </div>
      </div>
    </div>
  `
})
export class BranchListComponent {
  private router = inject(Router);
  private branchService = inject(BranchService);
  private toast = inject(ToastService);

  branches = this.branchService.branches;

  navigateToView(id: string | number) {
    this.router.navigate(['/branches', id]);
  }

  openAddModal() {
    this.router.navigate(['/branches/new']);
  }
}



