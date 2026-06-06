import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { NavService } from '../../../core/services/nav.service';
import { WorkflowService } from '../../../core/services/workflow.service';
import { UserRole } from '../../../core/models/navigation.model';
import { TicketListComponent } from '../../tickets/ticket-list/ticket-list.component';

@Component({
  selector: 'app-workflow-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    CardComponent,
    ButtonComponent,
    ModalComponent,
    InputComponent,
    ToastComponent,
    TicketListComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen font-sans pb-4" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-6">
        <div class="space-y-5">

          <!-- PAGE HEADER -->
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Process Automation</h1>
              <p class="text-[12px] text-surface-400 mt-0.5">Orchestrate and monitor business logic flows across the enterprise with real-time tracking.</p>
            </div>
            
            <div *ngIf="actualRole === 'super-admin'" class="w-full lg:w-auto">
              <!-- Role Switcher (Simulator) -->
              <div class="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-xl border border-surface-200">
                <button *ngFor="let role of roles" 
                  (click)="setUserRole(role)"
                  [class.bg-surface-50]="userRole === role"
                  [class.text-surface-900]="userRole === role"
                  [class.border-surface-200]="userRole === role"
                  class="flex-1 lg:flex-none px-4 py-2 text-[10px] font-medium rounded-lg transition-all text-surface-500 hover:text-surface-900  tracking-wide border border-transparent whitespace-nowrap">
                  {{ getRoleDisplayName(role) }}
                </button>
              </div>
            </div>
          </div>

      <ng-container [ngSwitch]="userRole">
        <ng-container *ngSwitchCase="'all'">
          <app-ticket-list class="text-xs md:text-sm"
            [isInsideWorkflow]="true" 
            [userRole]="'all'"
            (tabChange)="setUserRole($any($event))">
          </app-ticket-list>
        </ng-container>

        <ng-container *ngSwitchCase="'company'">
          <app-ticket-list class="text-xs md:text-sm"
            [isInsideWorkflow]="true" 
            [userRole]="userRole"
            (tabChange)="setUserRole($any($event))">
          </app-ticket-list>
        </ng-container>

        <ng-container *ngSwitchCase="'helpdesk'">
          <app-ticket-list class="text-xs md:text-sm"
            [isInsideWorkflow]="true" 
            [userRole]="userRole"
            (tabChange)="setUserRole($any($event))">
          </app-ticket-list>
        </ng-container>

        <ng-container *ngSwitchCase="'employee'">
          <app-ticket-list class="text-xs md:text-sm"
            [isInsideWorkflow]="true" 
            [userRole]="userRole"
            (tabChange)="setUserRole($any($event))">
          </app-ticket-list>
        </ng-container>

        <ng-container *ngSwitchCase="'manager'">
          <app-ticket-list class="text-xs md:text-sm"
            [isInsideWorkflow]="true" 
            [userRole]="userRole"
            (tabChange)="setUserRole($any($event))">
          </app-ticket-list>
        </ng-container>
        
        <div *ngSwitchDefault class="bg-white rounded-xl border border-surface-100 shadow-sm overflow-hidden">
          <app-table class="text-xs md:text-sm"
            [data]="workflowService.workflows()"
            [columns]="columns"
            [actions]="actions"
            (action)="handleAction($event)">
          </app-table>
        </div>
      </ng-container>

      <!-- Workflow CRUD Modal -->
      <app-modal
        [isOpen]="isModalOpen"
        [title]="isViewMode ? 'Workflow Details' : (isEditMode ? 'Edit Workflow' : 'Create New Workflow')"
        (closeEvent)="closeModal()">
        
        <!-- View Mode -->
        <div *ngIf="isViewMode" class="space-y-4">
           <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div *ngFor="let col of formColumns">
               <label class="block text-xs font-medium text-surface-400  tracking-wider mb-1">{{col.label}}</label>
               <p class="text-sm text-surface-900 font-medium">{{ currentWorkflow[col.key] || '-' }}</p>
             </div>
           </div>
        </div>

        <!-- Edit/Add Mode -->
        <form *ngIf="!isViewMode" #f="ngForm" class="space-y-4">
          <div *ngFor="let col of formColumns">
             <app-input
               [label]="col.label"
               [placeholder]="'Enter ' + col.label"
               [(ngModel)]="currentWorkflow[col.key]"
               [name]="col.key"
               [required]="true"
               [error]="errors[col.key]"
               (click)="clearError(col.key)">
             </app-input>
          </div>
        </form>

        <div footer class="flex justify-end gap-3 w-full">
          <app-button *ngIf="!isViewMode" variant="secondary" (onClick)="closeModal()">Cancel</app-button>
          <app-button *ngIf="!isViewMode" variant="primary" (onClick)="saveWorkflow()">
            {{isEditMode ? 'Update' : 'Create'}}
          </app-button>
          <app-button *ngIf="isViewMode" variant="secondary" (onClick)="closeModal()">Close</app-button>
        </div>
      </app-modal>

      <!-- Delete Confirmation Modal -->
      <app-modal
        [isOpen]="isDeleteModalOpen"
        title="Confirm Delete"
        (closeEvent)="closeDeleteModal()">
        
        <div class="p-4">
          <p class="text-surface-700">
            Are you sure you want to delete workflow <span class="font-medium">{{workflowToDelete?.name}}</span>?
          </p>
        </div>

        <div footer class="flex justify-end gap-3 w-full">
          <app-button variant="secondary" (onClick)="closeDeleteModal()">Cancel</app-button>
          <app-button variant="danger" (onClick)="confirmDelete()">Delete</app-button>
        </div>
      </app-modal>
        </div>
      </div>
    </div>
  `
})
export class WorkflowListComponent implements OnInit, OnDestroy {
  private navService = inject(NavService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  public workflowService = inject(WorkflowService);
  private sub: Subscription | null = null;

  roles: UserRole[] = ['all', 'helpdesk', 'employee', 'manager'];
  userRole: UserRole = 'all';
  actualRole: UserRole = 'super-admin';

  isModalOpen = false;
  isDeleteModalOpen = false;
  isEditMode = false;
  isViewMode = false;

  // workflows = [
  //   { id: 1, name: 'Leave Approval', module: 'HRM', steps: '3 Steps', status: 'Active' },
  //   { id: 2, name: 'Asset Procurement', module: 'IT', steps: '5 Steps', status: 'Active' },
  //   { id: 3, name: 'Expense Reimbursement', module: 'Finance', steps: '4 Steps', status: 'Active' }
  // ];

  currentWorkflow: any = {};
  errors: any = {};
  workflowToDelete: any = null;

  columns = [
    { key: 'name', label: 'Workflow Name', type: 'text' },
    { key: 'module', label: 'Related Module', type: 'text' },
    { key: 'steps', label: 'Total Steps', type: 'text' },
    { key: 'status', label: 'Status', type: 'badge' }
  ] as any[];

  actions = [
    { key: 'view', label: 'View', icon: 'view' },
    { key: 'edit', label: 'Edit', icon: 'edit' },
    { key: 'delete', label: 'Delete', icon: 'delete' }
  ];

  constructor() { }

  ngOnInit() {
    this.actualRole = this.navService.getActualRole() as UserRole;
    this.workflowService.fetchWorkflows().subscribe();

    this.sub = this.route.queryParams.subscribe(params => {
      const tab = params['tab'];
      if (tab === 'helpdesk' || tab === 'employee' || tab === 'manager') {
        this.setUserRole(tab);
      }
    });
  }

  ngOnDestroy() {
    if (this.sub) this.sub.unsubscribe();
  }

  get formColumns() {
    return this.columns.filter(c => c.key !== 'id');
  }

  setUserRole(role: UserRole | any) {
    this.userRole = role;
    this.toast.show(`Switched to ${role} view`, 'success');
  }

  getRoleDisplayName(role: string): string {
    if (role === 'all') return 'All';
    if (role === 'helpdesk') return 'Reply';
    return role;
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
    this.currentWorkflow = {
      name: '',
      module: '',
      steps: '',
      status: ''
    };
    this.errors = {};
    this.isModalOpen = true;
  }

  openEditModal(row: any) {
    this.isEditMode = true;
    this.isViewMode = false;
    this.currentWorkflow = { ...row };
    this.errors = {};
    this.isModalOpen = true;
  }

  openViewModal(row: any) {
    this.isViewMode = true;
    this.isEditMode = false;
    this.currentWorkflow = { ...row };
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.currentWorkflow = {};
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
      if (!this.currentWorkflow[col.key]) {
        this.errors[col.key] = `${col.label} is required`;
        isValid = false;
      }
    });

    return isValid;
  }

  saveWorkflow() {
    if (!this.validateForm()) {
      this.toast.show('Please fix the errors below', 'error');
      return;
    }

    this.errors = {};
    if (!this.currentWorkflow.name) this.errors.name = 'Name is required';
    if (!this.currentWorkflow.module) this.errors.module = 'Module is required';

    if (Object.keys(this.errors).length > 0) return;

    const action = this.isEditMode ?
      this.workflowService.updateWorkflow(this.currentWorkflow.id, this.currentWorkflow) :
      this.workflowService.createWorkflow(this.currentWorkflow);

    action.subscribe({
      next: () => {
        this.toast.show(`Workflow ${this.isEditMode ? 'updated' : 'created'} successfully`, 'success');
        this.closeModal();
      },
      error: () => this.toast.show('Operation failed', 'error')
    });
  }

  promptDelete(row: any) {
    this.workflowToDelete = row;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.workflowToDelete = null;
  }

  confirmDelete() {
    if (this.workflowToDelete) {
      // this.workflows = this.workflows.filter(w => w.id !== this.workflowToDelete.id);
      this.toast.show('Workflow deleted successfully', 'success');
      this.closeDeleteModal();
    }
  }
}

