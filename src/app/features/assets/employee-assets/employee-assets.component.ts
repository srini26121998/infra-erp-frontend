import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { AssetService } from '../../../core/services/asset.service';

@Component({
  selector: 'app-employee-assets',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TableComponent,
    CardComponent,
    ButtonComponent,
    ModalComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-white rounded-xl border border-surface-200 shadow-sm p-5 mb-6">
        <div class="space-y-0.5">
           <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">Employee <span class="text-primary-600">Assets</span></h1>
           <p class="text-[10px] font-medium text-surface-400  tracking-wide">Manage and track assets assigned to personnel</p>
        </div>
        <button (click)="navigateToAdd()" class="w-full sm:w-auto h-11 px-6 bg-emerald-500 text-white font-medium rounded-xl  tracking-wide transition-all shadow-sm hover:bg-emerald-600 active:scale-95 text-[10px] whitespace-nowrap flex items-center justify-center gap-2">
          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M12 4v16m8-8H4" /></svg>
          Assign New Asset
        </button>
      </div>

      <app-card class="bg-white border border-surface-200 overflow-hidden block">
        <div class="overflow-x-auto custom-scrollbar">
          <app-table 
            [data]="assetService.employeeAssets()" 
            [columns]="columns" 
            [actions]="actions"
            [emptyExportMessage]="'No asset records available'"
            (action)="handleAction($event)"
            (rowClick)="handleRowClick($event)"
            class="asset-table text-xs md:text-sm min-w-[800px] lg:min-w-0 block">
          </app-table>
        </div>
      </app-card>

      <!-- Delete Modal -->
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
          <h3 class="text-lg font-medium text-surface-900 mb-1">Delete Asset</h3>
          <p class="text-sm text-surface-500">
            Are you sure you want to delete <span class="text-rose-600 font-medium">{{assetToDelete?.name}}</span>?
          </p>
        </div>
        <div footer class="flex justify-end gap-3 w-full">
          <app-button variant="secondary" (onClick)="closeDeleteModal()">Cancel</app-button>
          <app-button variant="danger" (onClick)="confirmDelete()">Delete</app-button>
        </div>
      </app-modal>
    </div>
  `,
  styles: [`
    :host ::ng-deep .asset-table th {
      font-size: 7.5px !important;
      font-weight: 900 !important;
      text-transform:  !important;
      letter-spacing: 0.15em !important;
      color: #94a3b8 !important;
      padding: 1rem 0.75rem !important;
    }
    :host ::ng-deep .asset-table td {
      font-size: 9px !important;
      font-weight: 700 !important;
      color: #334155 !important;
      padding: 0.85rem 0.75rem !important;
    }
    :host ::ng-deep .asset-table tr {
      cursor: pointer !important;
      transition: all 0.2s ease;
    }
    :host ::ng-deep .asset-table tr:hover td {
      background-color: #f8fafc !important;
      color: #6366f1 !important;
    }
  `]
})
export class EmployeeAssetsComponent implements OnInit {
  public assetService = inject(AssetService);
  private router = inject(Router);
  private toast = inject(ToastService);

  isDeleteModalOpen = false;
  assetToDelete: any = null;

  columns = [
    { key: 'tag', label: 'Asset Tag', type: 'text', flex: '0 0 180px' },
    { key: 'emp_code', label: 'Employee Code', type: 'text', flex: '0 0 150px' },
    { key: 'name', label: 'Asset Name', type: 'text', flex: '2' },
    { key: 'category', label: 'Category', type: 'text', flex: '1' },
    { key: 'employeeName', label: 'Employee Name', type: 'text', flex: '1.5' },
    { key: 'distributedOn', label: 'Assignment Date', type: 'date', flex: '1.5' },
    { key: 'status', label: 'Status', type: 'badge', flex: '0 0 150px' }
  ] as any[];

  actions = [
    { key: 'view', label: 'View', icon: 'view' },
    { key: 'edit', label: 'Edit', icon: 'edit' },
    { key: 'delete', label: 'Delete', icon: 'delete' }
  ];

  ngOnInit() {
    this.assetService.getEmployeeAssets().subscribe({
      error: () => this.toast.show('Failed to load assets', 'error')
    });
  }

  handleRowClick(row: any) {
    this.router.navigate(['/assets/employee', row.id]);
  }

  handleAction(event: any) {
    if (event.key === 'view') {
      this.router.navigate(['/assets/employee', event.row.id]);
    } else if (event.key === 'edit') {
      this.router.navigate(['/assets/employee/edit', event.row.id]);
    } else if (event.key === 'delete') {
      this.promptDelete(event.row);
    }
  }

  navigateToAdd() {
    this.router.navigate(['/assets/employee/new']);
  }

  promptDelete(asset: any) {
    this.assetToDelete = asset;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.assetToDelete = null;
  }

  confirmDelete() {
    if (this.assetToDelete) {
      this.assetService.deleteEmployeeAsset(this.assetToDelete.id).subscribe({
        next: () => {
          this.toast.show('Asset deleted', 'success');
          this.closeDeleteModal();
        },
        error: () => this.toast.show('Failed to delete asset', 'error')
      });
    }
  }
}


