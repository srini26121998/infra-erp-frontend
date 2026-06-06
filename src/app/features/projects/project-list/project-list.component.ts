import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ProjectService } from '../../../core/services/project.service';
import { EmployeeService } from '../../../core/services/employee.service';

@Component({
  selector: 'app-project-list',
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
           <h1 class="text-xl font-medium text-surface-900  tracking-wide">Projects</h1>
           <p class="text-[10px] font-medium text-surface-400  tracking-wide">Track ongoing initiatives</p>
        </div>
        <app-button (onClick)="openAddModal()">
          <span class="mr-2">+</span> New Project
        </app-button>
      </div>

      <app-card>
        <app-table 
          [data]="projects" 
          [columns]="columns" 
          [actions]="actions"
          [isLoading]="isLoading"
          [emptyExportMessage]="'No project records available'"
          (action)="handleAction($event)">
        </app-table>
      </app-card>

      <!-- Project CRUD Modal -->
      <app-modal 
        [size]="isViewMode ? '6xl' : '2xl'"
        [isOpen]="isModalOpen" 
        [title]="isViewMode ? 'Project Details' : (isEditMode ? 'Edit Project' : 'Add New Project')"
        (closeEvent)="closeModal()">
        
        <!-- View Mode -->
        <div *ngIf="isViewMode" class="space-y-5">
          
          <!-- Project Identity Card -->
          <div class="bg-white/80 backdrop-blur-xl border border-surface-200 rounded-xl p-5 md:p-6 shadow-sm transition-shadow hover:shadow-md">
            <div class="flex items-center gap-2 mb-4 pb-3 border-b border-surface-100">
              <div class="size-1.5 rounded-full bg-primary-500"></div>
              <h3 class="text-[10px] font-medium text-primary-600  tracking-wide">Project Identity</h3>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              <div>
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Project Name</label>
                <p class="text-sm font-medium text-surface-900">{{ currentProject['name'] || '-' }}</p>
              </div>
              <div>
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Project Code</label>
                <p class="text-sm font-medium text-surface-900">{{ currentProject['code'] || '-' }}</p>
              </div>
              <div>
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Client Name</label>
                <p class="text-sm font-medium text-surface-900">{{ currentProject['client'] || '-' }}</p>
              </div>
              <div>
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Status</label>
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-medium  tracking-wider border"
                      [ngClass]="{
                        'bg-emerald-50 text-emerald-700 border-emerald-200': currentProject['status'] === 'Completed',
                        'bg-blue-50 text-blue-700 border-blue-200': currentProject['status'] === 'In Progress',
                        'bg-amber-50 text-amber-700 border-amber-200': currentProject['status'] === 'Planning',
                        'bg-rose-50 text-rose-700 border-rose-200': currentProject['status'] === 'On Hold',
                        'bg-surface-50 text-surface-500 border-surface-200': !currentProject['status']
                      }">
                  <span class="size-1.5 rounded-full"
                        [ngClass]="{
                          'bg-emerald-500': currentProject['status'] === 'Completed',
                          'bg-blue-500': currentProject['status'] === 'In Progress',
                          'bg-amber-500': currentProject['status'] === 'Planning',
                          'bg-rose-500': currentProject['status'] === 'On Hold'
                        }"></span>
                  {{ currentProject['status'] || 'Not Set' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Timeline & Assignment Card -->
          <div class="bg-white/80 backdrop-blur-xl border border-surface-200 rounded-xl p-5 md:p-6 shadow-sm transition-shadow hover:shadow-md">
            <div class="flex items-center gap-2 mb-4 pb-3 border-b border-surface-100">
              <div class="size-1.5 rounded-full bg-primary-500"></div>
              <h3 class="text-[10px] font-medium text-primary-600  tracking-wide">Timeline &amp; Assignment</h3>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              <div>
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Project Lead</label>
                <p class="text-sm font-medium text-surface-900">{{ currentProject['manager_name'] || '-' }}</p>
              </div>
              <div>
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Budget</label>
                <p class="text-sm font-medium text-surface-900">{{ currentProject['budget'] ? (currentProject['budget'] | currency:'USD':'symbol':'1.0-0') : '-' }}</p>
              </div>
              <div>
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Start Date</label>
                <p class="text-sm font-medium text-surface-900">{{ currentProject['start_date'] || '-' }}</p>
              </div>
              <div>
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">End Date</label>
                <p class="text-sm font-medium text-surface-900">{{ currentProject['end_date'] || '-' }}</p>
              </div>
            </div>
          </div>

          <!-- Description Card -->
          <div class="bg-white/80 backdrop-blur-xl border border-surface-200 rounded-xl p-5 md:p-6 shadow-sm transition-shadow hover:shadow-md">
            <div class="flex items-center gap-2 mb-4 pb-3 border-b border-surface-100">
              <div class="size-1.5 rounded-full bg-primary-500"></div>
              <h3 class="text-[10px] font-medium text-primary-600  tracking-wide">Description</h3>
            </div>
            <div class="bg-surface-50/50 rounded-lg p-4 border border-surface-100">
              <p class="text-sm leading-relaxed text-surface-700" 
                 [class.text-surface-400]="!currentProject['description']">
                {{ currentProject['description'] || 'No description provided for this project.' }}
              </p>
            </div>
          </div>

        </div>

        <!-- Edit/Add Mode -->
        <form *ngIf="!isViewMode" #f="ngForm" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div *ngFor="let field of formFields" [class.col-span-2]="field.type === 'textarea'">
               <app-input 
                 [label]="field.label" 
                 [type]="field.type"
                 [options]="field.options || []"
                 [placeholder]="'Enter ' + field.label"
                 [(ngModel)]="currentProject[field.key]"
                 [name]="field.key"
                 [required]="field.required"
                 [error]="errors[field.key]"
                 (click)="clearError(field.key)">
               </app-input>
            </div>
          </div>
        </form>

        <div footer class="flex justify-end gap-3 w-full">
          <app-button *ngIf="!isViewMode" variant="secondary" (onClick)="closeModal()">Cancel</app-button>
          
          <app-button *ngIf="!isViewMode" variant="primary" (onClick)="saveProject()">
            {{isEditMode ? 'Update' : 'Save'}}
          </app-button>

           <app-button *ngIf="isViewMode" variant="primary" (onClick)="closeModal()">Close</app-button>
        </div>
      </app-modal>

      <!-- Delete Confirmation Modal -->
      <app-modal
        [isOpen]="isDeleteModalOpen"
        title="Confirm Delete"
        (closeEvent)="closeDeleteModal()">
        
        <div class="flex flex-col items-center text-center py-4">
          <div class="size-14 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4 shadow-sm">
            <svg class="size-7" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-surface-900 mb-1">Delete Project</h3>
          <p class="text-sm text-surface-500">
            Are you sure you want to delete <span class="text-rose-600 font-medium">{{projectToDelete?.name}}</span>?
            This action cannot be undone.
          </p>
        </div>

        <div footer class="flex justify-end gap-3 w-full">
          <app-button variant="secondary" (onClick)="closeDeleteModal()">Cancel</app-button>
          <app-button variant="danger" (onClick)="confirmDelete()">Delete</app-button>
        </div>
      </app-modal>
    </div>
  `
})
export class ProjectListComponent implements OnInit {
  private toast = inject(ToastService);
  private projectService = inject(ProjectService);
  private employeeService = inject(EmployeeService);

  isModalOpen = false;
  isDeleteModalOpen = false;
  isEditMode = false;
  isViewMode = false;

  currentProject: any = {};
  projectToDelete: any = null;
  errors: any = {};
  projects: any[] = [];
  employees: any[] = [];
  isLoading = false;

  columns = [
    { key: 'name', label: 'Project Name', type: 'text' },
    { key: 'code', label: 'Code', type: 'text' },
    { key: 'manager_name', label: 'Project Lead', type: 'text' },
    { key: 'end_date', label: 'Deadline', type: 'date' },
    { key: 'status', label: 'Status', type: 'badge' }
  ] as any[];

  actions = [
    { key: 'view', label: 'View', icon: 'view' },
    { key: 'edit', label: 'Edit', icon: 'edit' },
    { key: 'delete', label: 'Delete', icon: 'delete' }
  ];

  formFields: any[] = [
    { key: 'name', label: 'Project Name', type: 'text', required: true },
    { key: 'code', label: 'Project Code', type: 'text', required: true },
    { key: 'client', label: 'Client Name', type: 'text', required: true },
    { key: 'manager_id', label: 'Project Lead', type: 'select', options: [], required: true },
    { key: 'start_date', label: 'Start Date', type: 'date', required: true },
    { key: 'end_date', label: 'End Date', type: 'date', required: true },
    {
      key: 'status', label: 'Status', type: 'select', options: [
        { label: 'Planning', value: 'Planning' },
        { label: 'In Progress', value: 'In Progress' },
        { label: 'On Hold', value: 'On Hold' },
        { label: 'Completed', value: 'Completed' }
      ], required: true
    },
    { key: 'budget', label: 'Budget', type: 'number', required: false },
    { key: 'description', label: 'Description', type: 'textarea', required: false }
  ];

  ngOnInit() {
    this.loadProjects();
    this.loadEmployees();
  }

  loadProjects() {
    this.isLoading = true;
    this.projectService.getProjects().subscribe({
      next: (res) => {
        this.projects = res.data;
        this.isLoading = false;
      },
      error: (err) => {
        this.toast.show('Failed to load projects', 'error');
        this.isLoading = false;
      }
    });
  }

  loadEmployees() {
    this.employeeService.fetchEmployees(1, 100).subscribe({
      next: (res) => {
        this.employees = res.data;
        const managerField = this.formFields.find(f => f.key === 'manager_id');
        if (managerField) {
          managerField.options = this.employees.map(e => ({ label: e.name, value: e.id }));
        }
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
    this.currentProject = {
      name: '',
      code: '',
      client: '',
      manager_id: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      status: 'Planning',
      budget: 0,
      description: ''
    };
    this.errors = {};
    this.isModalOpen = true;
  }

  openEditModal(project: any) {
    this.isEditMode = true;
    this.isViewMode = false;
    this.currentProject = {
      ...project,
      start_date: project.start_date ? new Date(project.start_date).toISOString().split('T')[0] : '',
      end_date: project.end_date ? new Date(project.end_date).toISOString().split('T')[0] : ''
    };
    this.errors = {};
    this.isModalOpen = true;
  }

  openViewModal(project: any) {
    this.isViewMode = true;
    this.isEditMode = false;
    this.currentProject = {
      ...project,
      start_date: project.start_date ? new Date(project.start_date).toISOString().split('T')[0] : '',
      end_date: project.end_date ? new Date(project.end_date).toISOString().split('T')[0] : ''
    };
    this.errors = {};
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.currentProject = {};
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

    this.formFields.forEach(field => {
      if (field.required && !this.currentProject[field.key]) {
        this.errors[field.key] = `${field.label} is required`;
        isValid = false;
      }
    });

    return isValid;
  }

  saveProject() {
    if (!this.validateForm()) {
      this.toast.show('Please fix the errors below', 'error');
      return;
    }

    const obs = this.isEditMode
      ? this.projectService.updateProject(this.currentProject.id, this.currentProject)
      : this.projectService.createProject(this.currentProject);

    obs.subscribe({
      next: () => {
        this.toast.show(`Project ${this.isEditMode ? 'updated' : 'created'} successfully`, 'success');
        this.loadProjects();
        this.closeModal();
      },
      error: (err) => this.toast.show(err.error?.message || 'Operation failed', 'error')
    });
  }

  promptDelete(project: any) {
    this.projectToDelete = project;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.projectToDelete = null;
  }

  confirmDelete() {
    if (this.projectToDelete) {
      this.projectService.deleteProject(this.projectToDelete.id).subscribe({
        next: () => {
          this.toast.show('Project deleted successfully', 'success');
          this.loadProjects();
          this.closeDeleteModal();
        },
        error: (err) => this.toast.show('Failed to delete project', 'error')
      });
    }
  }
}
