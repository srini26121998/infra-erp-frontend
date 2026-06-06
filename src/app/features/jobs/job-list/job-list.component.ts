import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { JobService } from '../../../core/services/job.service';
import { OnInit } from '@angular/core';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    CardComponent,
    ButtonComponent,
    ModalComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-0.5">
           <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">Job Openings</h1>
           <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">Recruitment Registry Management</p>
        </div>
        <div class="flex flex-wrap items-center gap-3 bg-white p-2 rounded-xl border border-surface-100 shadow-sm">
          <app-button (onClick)="router.navigate(['/jobs/new'])">
            <span class="mr-2">+</span> Post Job
          </app-button>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-surface-100 shadow-sm overflow-hidden">
        <div *ngIf="isLoading" class="p-8 flex justify-center">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
        <app-table
          *ngIf="!isLoading"
          [data]="jobs"
          [columns]="columns"
          [actions]="actions"
          (action)="handleAction($event)">
        </app-table>
      </div>

      <!-- Delete Confirmation Modal -->
      <app-modal
        [isOpen]="isDeleteModalOpen"
        title="Confirm Delete"
        (closeEvent)="closeDeleteModal()">
        
        <div class="p-6 text-center space-y-2">
          <div class="size-12 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto shadow-sm">
            <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </div>
          <h4 class="text-lg font-medium text-surface-900 tracking-tight leading-tight">Confirm Deletion</h4>
          <p class="text-sm text-surface-500 font-medium">
            Are you sure you want to delete <span class="text-rose-600 font-medium">{{jobToDelete?.title}}</span>? This action cannot be undone.
          </p>
        </div>

        <div footer class="flex justify-end gap-3 w-full">
          <app-button variant="secondary" (onClick)="closeDeleteModal()">Cancel</app-button>
          <app-button variant="danger" (onClick)="confirmDelete()" [disabled]="isSaving">
            {{ isSaving ? 'Deleting...' : 'Delete' }}
          </app-button>
        </div>
      </app-modal>
    </div>
  `
})
export class JobListComponent implements OnInit {
  router = inject(Router);
  private jobService = inject(JobService);
  private toast = inject(ToastService);

  isDeleteModalOpen = false;
  isLoading = false;
  isSaving = false;
  jobs: any[] = [];

  jobToDelete: any = null;

  ngOnInit() {
    this.fetchJobs();
  }

  fetchJobs() {
    this.isLoading = true;
    this.jobService.getJobs().subscribe({
      next: (res) => {
        this.jobs = res.data.map((j: any) => ({
          ...j,
          department: j.dept_name,
          type: j.job_type
        }));
        this.isLoading = false;
      },
      error: () => {
        this.toast.show('Failed to fetch job openings', 'error');
        this.isLoading = false;
      }
    });
  }

  columns = [
    { key: 'title', label: 'Job Title', type: 'text' },
    { key: 'department', label: 'Department', type: 'text' },
    { key: 'type', label: 'Type', type: 'text' },
    { key: 'location', label: 'Location', type: 'text' },
    { key: 'status', label: 'Status', type: 'badge' }
  ] as any[];

  actions = [
    { key: 'view', label: 'View Insights', icon: 'visibility' },
    { key: 'edit', label: 'Edit Details', icon: 'edit' },
    { key: 'delete', label: 'Remove', icon: 'delete' }
  ];

  handleAction(event: any) {
    if (event.key === 'view') {
      this.router.navigate(['/jobs', event.row.id]);
    } else if (event.key === 'edit') {
      this.router.navigate(['/jobs/edit', event.row.id]);
    } else if (event.key === 'delete') {
      this.promptDelete(event.row);
    }
  }

  promptDelete(row: any) {
    this.jobToDelete = row;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.jobToDelete = null;
  }

  confirmDelete() {
    if (this.jobToDelete) {
      this.isSaving = true;
      this.jobService.deleteJob(this.jobToDelete.id).subscribe({
        next: () => {
          this.toast.show('Job deleted successfully', 'success');
          this.fetchJobs();
          this.isSaving = false;
          this.closeDeleteModal();
        },
        error: () => {
          this.toast.show('Failed to delete job', 'error');
          this.isSaving = false;
        }
      });
    }
  }
}

