import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { OrganizationService } from '../../../core/services/organization.service';

@Component({
  selector: 'app-designation-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    CardComponent,
    ButtonComponent,
    ModalComponent,
    InputComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-0.5">
           <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">Designations</h1>
           <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">Manage job titles and grades</p>
        </div>
        <div class="flex flex-wrap items-center gap-3 bg-white p-2 rounded-xl border border-surface-100 shadow-sm">
          <app-button (onClick)="openAddModal()">
            <span class="mr-2">+</span> Add Designation
          </app-button>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-surface-100 shadow-sm overflow-hidden">
        <div *ngIf="isLoading" class="p-8 flex justify-center">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
        <app-table
          *ngIf="!isLoading"
          [data]="designations"
          [columns]="columns"
          [actions]="actions"
          (action)="handleAction($event)">
        </app-table>
      </div>

      <!-- Designation CRUD Modal -->
      <app-modal
        size="2xl"
        [isOpen]="isModalOpen"
        [title]="isViewMode ? 'Designation Details' : (isEditMode ? 'Edit Designation' : 'Add Designation')"
        (closeEvent)="closeModal()">
        
        <!-- View Mode -->
        <div *ngIf="isViewMode" class="space-y-4">
           <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
             <div *ngFor="let col of formColumns">
               <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">{{col.label}}</label>
               <p class="text-sm font-medium text-surface-900">{{ currentDesignation[col.key] || '-' }}</p>
             </div>
           </div>
        </div>

        <!-- Edit/Add Mode -->
        <form *ngIf="!isViewMode" #f="ngForm">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div *ngFor="let col of formColumns" class="space-y-1">
             <app-input
               [label]="col.label"
               [placeholder]="col.key === 'grade' ? 'Select Grade' : 'Enter ' + col.label"
               [(ngModel)]="currentDesignation[col.key]"
               [name]="col.key"
               [type]="col.key === 'grade' ? 'select' : 'text'"
               [options]="col.key === 'grade' ? gradeOptions : []"
               [required]="true"
               [error]="errors[col.key]"
               (click)="clearError(col.key)">
             </app-input>
          </div>
          </div>
        </form>

        <div footer class="flex justify-end gap-3 w-full">
          <app-button *ngIf="!isViewMode" variant="secondary" (onClick)="closeModal()">Cancel</app-button>
          <app-button *ngIf="!isViewMode" variant="primary" (onClick)="saveDesignation()" [disabled]="isSaving">
            {{ isSaving ? 'Saving...' : (isEditMode ? 'Update' : 'Save') }}
          </app-button>
          <app-button *ngIf="isViewMode" variant="secondary" (onClick)="closeModal()">Close</app-button>
        </div>
      </app-modal>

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
            Are you sure you want to delete <span class="text-rose-600 font-medium">{{designationToDelete?.title}}</span>? This action cannot be undone.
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
export class DesignationListComponent implements OnInit {
  isModalOpen = false;
  isDeleteModalOpen = false;
  isEditMode = false;
  isViewMode = false;
  isLoading = false;
  isSaving = false;

  designations: any[] = [];

  gradeOptions = [
    { label: 'Grade A', value: 'A' },
    { label: 'Grade B', value: 'B' },
    { label: 'Grade C', value: 'C' },
    { label: 'Grade D', value: 'D' },
    { label: 'Grade I', value: 'Grade I' },
    { label: 'Grade II', value: 'Grade II' },
    { label: 'Grade III', value: 'Grade III' },
    { label: 'Level 1', value: 'Level 1' },
    { label: 'Level 2', value: 'Level 2' },
    { label: 'Level 3', value: 'Level 3' },
    { label: 'Level 4', value: 'Level 4' },
    { label: 'Level 5', value: 'Level 5' }
  ];

  currentDesignation: any = {};
  errors: any = {};
  designationToDelete: any = null;

  columns = [
    { key: 'title', label: 'Job Title', type: 'text' },
    { key: 'grade', label: 'Grade', type: 'text' },
    { key: 'status', label: 'Status', type: 'badge' }
  ] as any[];

  actions = [
    { key: 'view', label: 'View', icon: 'view' },
    { key: 'edit', label: 'Edit', icon: 'edit' },
    { key: 'delete', label: 'Delete', icon: 'delete' }
  ];

  constructor(
    private toast: ToastService,
    private orgService: OrganizationService
  ) { }

  ngOnInit() {
    this.loadDesignations();
  }

  loadDesignations() {
    this.isLoading = true;
    this.orgService.getDesignations().subscribe({
      next: (data) => {
        this.designations = data.map(d => ({
          ...d,
          title: d.name
        }));
        this.isLoading = false;
      },
      error: (err) => {
        this.toast.show('Failed to load designations', 'error');
        this.isLoading = false;
      }
    });
  }

  get formColumns() {
    return this.columns.filter(c => c.key !== 'id' && c.key !== 'status');
  }

  handleAction(event: any) {
    if (event.key === 'edit') {
      this.openEditModal(event.row);
    } else if (event.key === 'delete') {
      this.promptDelete(event.row);
    } else if (event.key === 'view') {
      this.openViewModal(event.row);
    }
  }

  openAddModal() {
    this.isEditMode = false;
    this.isViewMode = false;
    this.currentDesignation = {
      title: '',
      grade: '',
      status: 'Active'
    };
    this.errors = {};
    this.isModalOpen = true;
  }

  openEditModal(row: any) {
    this.isEditMode = true;
    this.isViewMode = false;
    this.currentDesignation = { ...row };
    this.errors = {};
    this.isModalOpen = true;
  }

  openViewModal(row: any) {
    this.isViewMode = true;
    this.isEditMode = false;
    this.currentDesignation = { ...row };
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.currentDesignation = {};
    this.errors = {};
  }

  clearError(key: string) {
    if (this.errors[key]) {
      this.errors[key] = null;
    }
  }

  validateForm(): boolean {
    let isValid = true;
    this.errors = {};

    this.formColumns.forEach(col => {
      if (!this.currentDesignation[col.key]) {
        this.errors[col.key] = `${col.label} is required`;
        isValid = false;
      }
    });

    return isValid;
  }

  saveDesignation() {
    if (!this.validateForm()) {
      this.toast.show('Please fix the errors below', 'error');
      return;
    }

    this.isSaving = true;
    if (this.isEditMode) {
      this.orgService.updateDesignation(this.currentDesignation.id, this.currentDesignation).subscribe({
        next: () => {
          this.toast.show('Designation updated successfully', 'success');
          this.loadDesignations();
          this.isSaving = false;
          this.closeModal();
        },
        error: (err) => {
          this.toast.show(err.error?.message || 'Update failed', 'error');
          this.isSaving = false;
        }
      });
    } else {
      this.orgService.createDesignation(this.currentDesignation).subscribe({
        next: () => {
          this.toast.show('Designation added successfully', 'success');
          this.loadDesignations();
          this.isSaving = false;
          this.closeModal();
        },
        error: (err) => {
          this.toast.show(err.error?.message || 'Creation failed', 'error');
          this.isSaving = false;
        }
      });
    }
  }

  promptDelete(row: any) {
    this.designationToDelete = row;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.designationToDelete = null;
  }

  confirmDelete() {
    if (this.designationToDelete) {
      this.isSaving = true;
      this.orgService.deleteDesignation(this.designationToDelete.id).subscribe({
        next: () => {
          this.toast.show('Designation deleted successfully', 'success');
          this.loadDesignations();
          this.isSaving = false;
          this.closeDeleteModal();
        },
        error: (err) => {
          this.toast.show(err.error?.message || 'Delete failed', 'error');
          this.isSaving = false;
        }
      });
    }
  }
}

