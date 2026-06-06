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
import { EmployeeService } from '../../../core/services/employee.service';

@Component({
  selector: 'app-department-list',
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
           <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">Departments</h1>
           <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">Manage organizational structure</p>
        </div>
        <div class="flex flex-wrap items-center gap-3 bg-white p-2 rounded-xl border border-surface-100 shadow-sm">
          <app-button (onClick)="openAddModal()">
            <span class="mr-2">+</span> Add Department
          </app-button>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-surface-100 shadow-sm overflow-hidden">
        <div *ngIf="isLoading" class="p-8 flex justify-center">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
        <app-table
          *ngIf="!isLoading"
          [data]="departments"
          [columns]="columns"
          [actions]="actions"
          (action)="handleAction($event)">
        </app-table>
      </div>

      <!-- Department CRUD Modal -->
      <app-modal
        size="2xl"
        [isOpen]="isModalOpen"
        [title]="isViewMode ? 'Department Details' : (isEditMode ? 'Edit Department' : 'Add Department')"
        (closeEvent)="closeModal()">
        
        <!-- View Mode -->
        <div *ngIf="isViewMode" class="space-y-4">
           <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
             <div *ngFor="let col of formColumns">
               <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">{{col.label}}</label>
               <p class="text-sm font-medium text-surface-900">{{ currentDepartment[col.key] || '-' }}</p>
             </div>
           </div>
        </div>

        <!-- Edit/Add Mode -->
        <form *ngIf="!isViewMode" #f="ngForm">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div *ngFor="let col of formColumns" class="space-y-1">
             <app-input
               [label]="col.label"
               [placeholder]="'Enter ' + col.label"
               [(ngModel)]="currentDepartment[col.key]"
               [name]="col.key"
               [type]="col.type === 'select' ? 'select' : 'text'"
               [options]="col.options || []"
               [required]="true"
               [error]="errors[col.key]"
               (click)="clearError(col.key)">
             </app-input>
          </div>
          </div>
        </form>

        <div footer class="flex justify-end gap-3 w-full">
          <app-button *ngIf="!isViewMode" variant="secondary" (onClick)="closeModal()">Cancel</app-button>
          <app-button *ngIf="!isViewMode" variant="primary" (onClick)="saveDepartment()" [disabled]="isSaving">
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
            Are you sure you want to delete <span class="text-rose-600 font-medium">{{departmentToDelete?.name}}</span>? This action cannot be undone.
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
export class DepartmentListComponent implements OnInit {
  isModalOpen = false;
  isDeleteModalOpen = false;
  isEditMode = false;
  isViewMode = false;
  isLoading = false;
  isSaving = false;

  departments: any[] = [];
  employeeOptions: any[] = [];
  departmentOptions: any[] = [];

  currentDepartment: any = {};
  errors: any = {};
  departmentToDelete: any = null;

  columns = [
    { key: 'name', label: 'Department Name', type: 'text' },
    { key: 'code', label: 'Code', type: 'text' },
    { key: 'head', label: 'Head of Dept', type: 'text' },
    { key: 'parent', label: 'Parent Dept', type: 'text' },
    { key: 'status', label: 'Status', type: 'badge' }
  ] as any[];

  actions = [
    { key: 'view', label: 'View', icon: 'view' },
    { key: 'edit', label: 'Edit', icon: 'edit' },
    { key: 'delete', label: 'Delete', icon: 'delete' }
  ];

  formColumns = [
    { key: 'name', label: 'Department Name', type: 'text' },
    { key: 'code', label: 'Code', type: 'text' },
    { key: 'headEmployeeId', label: 'Head of Dept', type: 'select', options: [] },
    { key: 'parentDepartmentId', label: 'Parent Department', type: 'select', options: [] }
  ] as any[];

  constructor(
    private toast: ToastService,
    private orgService: OrganizationService,
    private employeeService: EmployeeService
  ) { }

  ngOnInit() {
    this.loadDepartments();
    this.loadEmployees();
  }

  loadEmployees() {
    this.employeeService.fetchEmployees(1, 100).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.employeeOptions = res.data.map((e: any) => ({ label: e.name || e.employeeId, value: e.id }));
          const headCol = this.formColumns.find(c => c.key === 'headEmployeeId');
          if (headCol) headCol.options = this.employeeOptions;
        }
      }
    });
  }

  loadDepartments() {
    this.isLoading = true;
    this.orgService.getDepartments().subscribe({
      next: (data) => {
        this.departments = data.map(d => ({
          ...d,
          head: d.head_name || '-',
          parent: d.parent_name || '-'
        }));
        this.departmentOptions = data.map(d => ({ label: d.name, value: d.id }));
        const parentCol = this.formColumns.find(c => c.key === 'parentDepartmentId');
        if (parentCol) parentCol.options = this.departmentOptions;
        this.isLoading = false;
      },
      error: (err) => {
        this.toast.show('Failed to load departments', 'error');
        this.isLoading = false;
      }
    });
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
    this.currentDepartment = {
      name: '',
      code: '',
      headEmployeeId: '',
      parentDepartmentId: '',
      status: 'Active'
    };
    this.errors = {};
    this.isModalOpen = true;
  }

  openEditModal(dept: any) {
    this.isEditMode = true;
    this.isViewMode = false;
    this.currentDepartment = {
      ...dept,
      headEmployeeId: dept.head_employee_id || '',
      parentDepartmentId: dept.parent_department_id || ''
    };
    this.errors = {};
    this.isModalOpen = true;
  }

  openViewModal(dept: any) {
    this.isViewMode = true;
    this.isEditMode = false;
    this.currentDepartment = {
      ...dept,
      headEmployeeId: dept.head_employee_id || '',
      parentDepartmentId: dept.parent_department_id || ''
    };
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.currentDepartment = {};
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
      if (!this.currentDepartment[col.key]) {
        this.errors[col.key] = `${col.label} is required`;
        isValid = false;
      }
    });

    return isValid;
  }

  saveDepartment() {
    if (!this.validateForm()) {
      this.toast.show('Please fix the errors below', 'error');
      return;
    }

    this.isSaving = true;
    if (this.isEditMode) {
      this.orgService.updateDepartment(this.currentDepartment.id, this.currentDepartment).subscribe({
        next: () => {
          this.toast.show('Department updated successfully', 'success');
          this.loadDepartments();
          this.isSaving = false;
          this.closeModal();
        },
        error: (err) => {
          this.toast.show(err.error?.message || 'Update failed', 'error');
          this.isSaving = false;
        }
      });
    } else {
      this.orgService.createDepartment(this.currentDepartment).subscribe({
        next: () => {
          this.toast.show('Department added successfully', 'success');
          this.loadDepartments();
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

  promptDelete(dept: any) {
    this.departmentToDelete = dept;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.departmentToDelete = null;
  }

  confirmDelete() {
    if (this.departmentToDelete) {
      this.isSaving = true;
      this.orgService.deleteDepartment(this.departmentToDelete.id).subscribe({
        next: () => {
          this.toast.show('Department deleted successfully', 'success');
          this.loadDepartments();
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

