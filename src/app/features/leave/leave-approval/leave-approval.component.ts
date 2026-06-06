import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { LeaveService } from '../../../core/services/leave.service';

@Component({
  selector: 'app-leave-approval',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    CardComponent,
    ModalComponent,
    ButtonComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-5 font-sans" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- Header Section -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Employee Leave Request</h1>
           <p class="text-[12px] text-surface-400 mt-0.5">Global management of organizational leave parameters</p>
        </div>
        <button (click)="onAddRequest()" class="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-[10px] font-medium  tracking-wide shadow-sm hover:bg-emerald-700 transition-all active:scale-95">
           <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
           Request Leave
        </button>
      </div>

      <!-- Loading Skeleton -->
      <div *ngIf="leaveService.isLoading()" class="space-y-3">
        <div *ngFor="let i of [1,2,3,4]" class="h-12 bg-surface-100 rounded-xl animate-pulse"></div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!leaveService.isLoading() && leaveService.leaves().length === 0" class="mt-6 flex flex-col items-center justify-center text-center gap-3">
        <div class="size-16 bg-surface-100 rounded-xl flex items-center justify-center text-surface-400">
          <svg class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
        </div>
        <p class="text-sm font-medium text-surface-500">No leave requests found</p>
        <button (click)="onAddRequest()" class="mt-2 text-emerald-600 text-xs font-medium hover:underline">Submit the first request</button>
      </div>

      <div *ngIf="!leaveService.isLoading() && leaveService.leaves().length > 0" class="mt-6">
        <app-table
          [data]="leaveService.leaves()"
          [columns]="columns"
          (rowClick)="navigateToReview($event)">
        </app-table>
      </div>
    </div>
  `
})
export class LeaveApprovalComponent implements OnInit {
  leaveService = inject(LeaveService);
  private router = inject(Router);
  private toast = inject(ToastService);

  columns = [
    { key: 'employeeName', label: 'Employee', type: 'text' },
    { key: 'type', label: 'Type', type: 'badge' },
    { key: 'startDate', label: 'Start Date', type: 'date' },
    { key: 'reason', label: 'Reason', type: 'text' },
    { key: 'status', label: 'Status', type: 'badge' }
  ] as any[];

  ngOnInit() {
    this.leaveService.fetchLeaves().subscribe({
      error: () => this.toast.show('Failed to load leave requests', 'error')
    });
  }

  onAddRequest() {
    this.router.navigate(['/leave/approval/new']);
  }

  navigateToReview(row: any) {
    this.router.navigate(['/leave/approval/review', row.id]);
  }
}
