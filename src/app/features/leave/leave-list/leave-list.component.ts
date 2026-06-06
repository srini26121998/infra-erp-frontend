import { Component, inject, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { LeaveService } from '../../../core/services/leave.service';

@Component({
  selector: 'app-leave-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TableComponent,
    ButtonComponent,
    ModalComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2 flex-wrap">
        <div>
           <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-none ">Leave Request Audit</h1>
           <p class="text-[0.9em] text-surface-500 font-medium tracking-tight mt-1">Super Admin View: Review and manage organization-wide leave applications</p>
        </div>
        <div class="flex items-center gap-3 flex-wrap">
          <!-- Apply Leave CTA -->
          <button
            (click)="applyLeave()"
            class="flex items-center gap-2 bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-5 py-2.5 rounded-xl text-[11px] font-medium  tracking-wider cursor-pointer select-none shadow-md shadow-emerald-500/10 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 active:scale-95">
            <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
            Apply for Leave
          </button>
          <!-- Tabs -->
          <div class="flex gap-1.5 p-1 bg-surface-50 rounded-xl border border-surface-100 shadow-inner">
            <button 
              (click)="filterStatus.set('Pending')" 
              class="px-5 py-2 rounded-xl text-[11px] font-medium  tracking-wider transition-all duration-200 select-none"
              [ngClass]="filterStatus() === 'Pending' 
                ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-white shadow-md shadow-emerald-500/10' 
                : 'text-surface-500 hover:text-surface-700 hover:bg-white'">
              Pending ({{ leaveService.pendingLeaves().length }})
            </button>
            <button 
              (click)="filterStatus.set('History')" 
              class="px-5 py-2 rounded-xl text-[11px] font-medium  tracking-wider transition-all duration-200 select-none"
              [ngClass]="filterStatus() === 'History' 
                ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-white shadow-md shadow-emerald-500/10' 
                : 'text-surface-500 hover:text-surface-700 hover:bg-white'">
              History
            </button>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8 font-primary">
        <!-- Global Requests -->
        <div (click)="filterStatus.set('all')" class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer" [ngClass]="filterStatus() === 'all' ? 'bg-primary-50 border-primary-200 ring-2 ring-primary-200' : 'bg-white border-surface-200'">
           <div class="flex justify-between items-start">
             <div class="size-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300" [ngClass]="filterStatus() === 'all' ? 'bg-primary-100 text-primary-700' : 'bg-surface-100 text-surface-700'">
                <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
             </div>
             <span class="text-[10px] font-medium  tracking-wide" [ngClass]="filterStatus() === 'all' ? 'text-primary-600' : 'text-surface-400'">Audit</span>
           </div>
           <div class="mt-4">
             <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ leaveService.leaves().length }}</p>
             <p class="text-xs font-medium text-surface-500  tracking-wide mt-2">Global Requests</p>
           </div>
        </div>

        <!-- Awaiting -->
        <div (click)="filterStatus.set('Pending')" class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer" [ngClass]="filterStatus() === 'Pending' ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-200' : 'bg-white border-surface-200'">
           <div class="flex justify-between items-start">
             <div class="size-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300" [ngClass]="filterStatus() === 'Pending' ? 'bg-indigo-100 text-indigo-700' : 'bg-indigo-50 text-indigo-600'">
                <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
             </div>
             <span class="text-[10px] font-medium px-2 py-0.5 rounded-full" [ngClass]="filterStatus() === 'Pending' ? 'bg-indigo-100 text-indigo-800' : 'bg-indigo-50 text-indigo-600'">Pending</span>
           </div>
           <div class="mt-4">
             <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ leaveService.pendingLeaves().length }}</p>
             <p class="text-xs font-medium text-surface-500  tracking-wide mt-2">Awaiting Action</p>
           </div>
        </div>

        <!-- Approved -->
        <div (click)="filterStatus.set('approved')" class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer" [ngClass]="filterStatus() === 'approved' ? 'bg-emerald-50 border-emerald-200 ring-2 ring-emerald-200' : 'bg-white border-surface-200'">
           <div class="flex justify-between items-start">
             <div class="size-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300" [ngClass]="filterStatus() === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-50 text-emerald-600'">
                <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
             </div>
             <span class="text-[10px] font-medium px-2 py-0.5 rounded-full" [ngClass]="filterStatus() === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-50 text-emerald-600'">Approved</span>
           </div>
           <div class="mt-4">
             <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ leaveService.approvedLeaves().length }}</p>
             <p class="text-xs font-medium text-surface-500  tracking-wide mt-2">Finalized Positive</p>
           </div>
        </div>

        <!-- Rejected -->
        <div (click)="filterStatus.set('rejected')" class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer" [ngClass]="filterStatus() === 'rejected' ? 'bg-rose-50 border-rose-200 ring-2 ring-rose-200' : 'bg-white border-surface-200'">
           <div class="flex justify-between items-start">
             <div class="size-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300" [ngClass]="filterStatus() === 'rejected' ? 'bg-rose-100 text-rose-700' : 'bg-rose-50 text-rose-600'">
                <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
             </div>
             <span class="text-[10px] font-medium px-2 py-0.5 rounded-full" [ngClass]="filterStatus() === 'rejected' ? 'bg-rose-100 text-rose-800' : 'bg-rose-50 text-rose-600'">Declined</span>
           </div>
           <div class="mt-4">
             <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ leaveService.rejectedLeaves().length }}</p>
             <p class="text-xs font-medium text-surface-500  tracking-wide mt-2">Rejected Policy</p>
           </div>
        </div>
      </div>

      <!-- Loading Skeleton -->
      <div *ngIf="leaveService.isLoading()" class="mt-8 space-y-3">
        <div *ngFor="let i of [1,2,3,4,5]" class="h-12 bg-surface-100 rounded-xl animate-pulse"></div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!leaveService.isLoading() && leavesWithStats().length === 0" class="mt-6 flex flex-col items-center justify-center text-center gap-3">
        <div class="size-16 bg-surface-100 rounded-xl flex items-center justify-center text-surface-400">
          <svg class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
        </div>
        <p class="text-sm font-medium text-surface-500">No {{ filterStatus() === 'Pending' ? 'pending' : '' }} leave requests found</p>
      </div>

      <!-- Table Section -->
      <div *ngIf="!leaveService.isLoading() && leavesWithStats().length > 0" class="mt-6">
        <app-table class="text-xs md:text-sm"
          [data]="leavesWithStats()"
          [columns]="columns()"
          (rowClick)="handleRowClick($event)">
        </app-table>
      </div>

      <!-- Delete Confirmation Modal -->
      <app-modal
        [isOpen]="isDeleteModalOpen"
        title="Delete Request"
        (closeEvent)="closeDeleteModal()">
        <div class="p-6 text-center space-y-4">
           <div class="size-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
              <svg class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
           </div>
           <div class="space-y-1">
              <h3 class="text-base font-medium text-surface-900">Confirm Deletion?</h3>
              <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-relaxed px-4">Permanent removal of this leave request from organization audit records. This action cannot be reversed.</p>
           </div>
        </div>
        <div footer class="flex justify-end gap-2 w-full p-2">
          <app-button variant="secondary" size="sm" (onClick)="closeDeleteModal()">Cancel</app-button>
          <app-button variant="danger" size="sm" (onClick)="confirmDelete()" [disabled]="isDeleting">
            {{ isDeleting ? 'Deleting...' : 'Confirm Delete' }}
          </app-button>
        </div>
      </app-modal>
    </div>
  `
})
export class LeaveListComponent implements OnInit {
  leaveService = inject(LeaveService);
  router = inject(Router);
  private toast = inject(ToastService);

  isDeleteModalOpen = false;
  isDeleting = false;
  leaveToDelete: any = null;
  filterStatus = signal<'all' | 'Pending' | 'History' | 'approved' | 'rejected'>('Pending');

  ngOnInit() {
    this.leaveService.fetchLeaves().subscribe({
      error: (err) => {
        this.toast.show('Failed to load leave requests', 'error');
      }
    });
  }

  applyLeave() {
    this.router.navigate(['/leave/approval/new']);
  }

  leavesWithStats = computed(() => {
    const filter = this.filterStatus();
    switch (filter) {
      case 'Pending':
        return this.leaveService.pendingLeaves();
      case 'History':
        return this.leaveService.leaves().filter(l => l.status === 'Approved' || l.status === 'Rejected');
      case 'approved':
        return this.leaveService.approvedLeaves();
      case 'rejected':
        return this.leaveService.rejectedLeaves();
      default:
        return this.leaveService.leaves();
    }
  });

  columns = computed(() => {
    const base = [
      { key: 'employeeName', label: 'Employee', type: 'text' },
      { key: 'type', label: 'Type', type: 'badge' },
      { key: 'startDate', label: 'From', type: 'date' },
      { key: 'endDate', label: 'To', type: 'date' },
      { key: 'status', label: 'Status', type: 'badge' }
    ] as any[];

    if (this.filterStatus() === 'History') {
      return [...base, { key: 'managerComment', label: 'Protocol Remarks', type: 'text' }];
    }

    return base;
  });

  handleRowClick(row: any) {
    this.router.navigate(['/leave/approval/review', row.id]);
  }

  promptDelete(row: any) {
    this.leaveToDelete = row;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.leaveToDelete = null;
    this.isDeleting = false;
  }

  confirmDelete() {
    if (this.leaveToDelete) {
      this.isDeleting = true;
      this.leaveService.deleteLeave(this.leaveToDelete.id).subscribe(res => {
        if (res.success) {
          this.toast.show('Leave request deleted successfully', 'success');
        } else {
          this.toast.show(res.message || 'Failed to delete request', 'error');
        }
        this.closeDeleteModal();
      });
    }
  }
}
