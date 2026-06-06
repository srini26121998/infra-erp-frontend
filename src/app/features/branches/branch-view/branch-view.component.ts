import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BranchService, Branch } from '../../../core/services/branch.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';

@Component({
  selector: 'app-branch-view',
  standalone: true,
  imports: [CommonModule, ToastComponent],
  template: `
    <app-toast></app-toast>

    <!-- Loading State -->
    <div *ngIf="isLoading" class="min-h-screen flex items-center justify-center">
      <div class="flex flex-col items-center gap-3">
        <div class="size-8 border-2 border-surface-200 border-t-primary-600 rounded-full animate-spin"></div>
        <p class="text-xs font-medium text-surface-400  tracking-wide">Loading branch details...</p>
      </div>
    </div>

    <div *ngIf="!isLoading && branch" class="min-h-screen font-sans pb-10" style="font-family: 'Inter', sans-serif;">
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- Header Section -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

            <div>
              <h1 class="text-[22px] font-medium text-surface-900">
                {{branch.name}}
              </h1>
              <div class="flex items-center gap-2 mt-0.5">
                <span class="text-[12px] text-surface-400">{{branch.code}}</span>
                <span class="text-[12px] text-surface-300">·</span>
                <span class="text-[12px] text-surface-400">{{branch.location}}</span>
                <span [ngClass]="getStatusBadgeClass(branch.status)"
                      class="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide border whitespace-nowrap">
                  {{branch.status}}
                </span>
              </div>
            </div>

            <div class="flex flex-wrap gap-1.5">
              <button (click)="editBranch()"
                      class="px-5 py-2.5 bg-white border border-surface-200 rounded-xl text-xs font-medium  text-surface-900 tracking-wider transition-all hover:bg-surface-50 active:scale-95 flex items-center gap-2">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
                </svg>
                Edit
              </button>
              <button (click)="promptDelete()"
                      class="px-5 py-2.5 bg-white border border-surface-200 rounded-xl text-xs font-medium  text-surface-900 tracking-wider transition-all hover:bg-surface-50 active:scale-95">
                Delete
              </button>
              <button (click)="goBack()"
                      class="px-5 py-2.5 bg-white border border-surface-200 rounded-xl text-xs font-medium  text-surface-900 tracking-wider transition-all hover:bg-surface-50 active:scale-95">
                Back
              </button>
            </div>
          </div>

          <!-- Main Content Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">

            <!-- Left Column -->
            <div class="lg:col-span-8 space-y-6">

              <!-- Manager Card -->
              <div class="bg-white border border-surface-200 rounded-xl p-6 shadow-sm">

                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">

                  <div class="space-y-2">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide">
                      Executive Management
                    </p>
                    <h2 class="text-2xl font-medium text-surface-900 tracking-tight">
                      {{branch.manager}}
                    </h2>
                    <p class="text-xs font-medium text-surface-500 italic border-l-2 border-surface-200 pl-4 py-1">
                      Operational Oversight, {{branch.location}} Site
                    </p>
                  </div>

                  <div class="flex gap-3">
                    <a href="mailto:{{branch.email}}"
                       class="size-10 rounded-xl bg-white border border-surface-200 text-surface-700 flex items-center justify-center transition-all hover:bg-surface-50 active:scale-90">
                      <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                      </svg>
                    </a>

                    <a href="tel:{{branch.phone}}"
                       class="size-10 rounded-xl bg-white border border-surface-200 text-surface-700 flex items-center justify-center transition-all hover:bg-surface-50 active:scale-90">
                      <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                      </svg>
                    </a>
                  </div>

                </div>

                <!-- Contact Grid -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6 pt-6 border-t border-surface-100">

                  <div class="space-y-1">
                    <p class="text-[9px] font-medium text-surface-400  tracking-wide">
                      Secure Communications
                    </p>
                    <p class="text-sm font-medium text-surface-900">
                      {{branch.email}}
                    </p>
                  </div>

                  <div class="space-y-1">
                    <p class="text-[9px] font-medium text-surface-400  tracking-wide">
                      Direct Protocol Link
                    </p>
                    <p class="text-sm font-medium text-surface-900">
                      {{branch.phone}}
                    </p>
                  </div>

                </div>
              </div>

              <!-- Location Card -->
              <div class="bg-white border border-surface-200 rounded-xl p-6 shadow-sm">

                <h2 class="text-[10px] font-medium text-surface-400  tracking-wide mb-4 flex items-center gap-3">
                  <div class="size-1.5 rounded-full bg-surface-400"></div>
                  Physical Infrastructure Node
                </h2>

                <p class="text-lg font-medium text-surface-900 leading-relaxed max-w-2xl">
                  {{branch.address}}
                </p>

              </div>

            </div>

            <!-- Right Column -->
            <div class="lg:col-span-4 space-y-6">

              <div class="bg-white rounded-xl p-6 border border-surface-200 shadow-sm space-y-6 h-full">

                <div class="space-y-2">
                  <h2 class="text-[10px] font-medium text-surface-400  tracking-wide">
                    Operations Center
                  </h2>
                  <p class="text-xs font-medium text-surface-500 leading-relaxed">System-wide identification and regional status for real-time synchronization.</p>
                </div>

                <div class="space-y-4">
                  <div class="flex items-center justify-between p-4 bg-white rounded-xl border border-surface-200">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide">
                      Node ID
                    </span>
                    <span class="text-sm font-medium font-mono text-surface-900">
                      {{branch.code}}
                    </span>
                  </div>

                  <div class="flex items-center justify-between p-4 bg-white rounded-xl border border-surface-200">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide">
                      Regional Class
                    </span>
                    <span class="text-sm font-medium text-surface-900  tracking-tighter">
                      {{branch.location}}
                    </span>
                  </div>
                </div>

                <div class="pt-6 border-t border-surface-100 text-center">
                  <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-surface-200 text-surface-900 text-[10px] font-medium  tracking-wide">
                    <div class="size-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    {{branch.status === 'Active' ? 'Link Active' : 'Link Inactive'}}
                  </div>
                </div>

              </div>

            </div>

          </div>

          <!-- Delete Modal -->
          <div *ngIf="isDeleteModalOpen"
               class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-50/50">

            <div class="bg-white rounded-xl border border-surface-200 shadow-sm max-w-sm w-full p-6 space-y-4">

              <div class="size-12 rounded-xl bg-white border border-surface-200 text-surface-400 flex items-center justify-center mx-auto">
                 <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 17c-.77 1.333.192 3 1.732 3z" /></svg>
              </div>

              <div class="text-center space-y-2">
                <h3 class="text-base font-medium text-surface-900">
                  Confirm Deletion
                </h3>

                <p class="text-xs text-surface-500">
                  Are you sure you want to delete
                  <span class="font-medium text-surface-900">{{branch.name}}</span>?
                  This action cannot be undone.
                </p>
              </div>

              <div class="flex gap-2 pt-2">

                <button (click)="cancelDelete()"
                        class="flex-1 px-4 py-2 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  text-surface-400 tracking-wider transition-all hover:text-surface-900 hover:bg-surface-50">
                  Cancel
                </button>

                <button (click)="confirmDelete()"
                        class="flex-1 px-4 py-2 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  text-surface-400 tracking-wider transition-all hover:text-surface-900 hover:bg-surface-50">
                  Delete
                </button>

              </div>

            </div>

          </div>

        </div>
      </div>
    </div>
  `
})
export class BranchViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private branchService = inject(BranchService);
  private toast = inject(ToastService);

  branch: Branch | undefined;
  isDeleteModalOpen = false;
  isLoading = true;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.branchService.getBranchById(id).subscribe({
        next: (data) => {
          this.branch = data;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.toast.show('Failed to load branch details', 'error');
          this.router.navigate(['/branches']);
        }
      });
    } else {
      this.isLoading = false;
      this.toast.show('Branch ID not found', 'error');
      this.router.navigate(['/branches']);
    }
  }

  editBranch() {
    if (this.branch) {
      this.router.navigate(['/branches', this.branch.id, 'edit']);
    }
  }

  goBack() {
    this.router.navigate(['/branches']);
  }

  promptDelete() {
    this.isDeleteModalOpen = true;
  }

  cancelDelete() {
    this.isDeleteModalOpen = false;
  }

  confirmDelete() {
    if (this.branch) {
      this.branchService.deleteBranch(this.branch.id).subscribe(() => {
        this.toast.show('Branch deleted successfully', 'success');
        this.router.navigate(['/branches']);
      });
    }
  }

  getStatusBadgeClass(status: string) {
    switch (status) {
      case 'Active': return 'bg-white text-emerald-600 border-surface-200';
      case 'Inactive': return 'bg-white text-rose-600 border-surface-200';
      default: return 'bg-surface-50 text-surface-600 border-surface-100';
    }
  }
}
