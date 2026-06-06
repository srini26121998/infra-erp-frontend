import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TableComponent, Column } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ContractService } from '../../../core/services/contract.service';

@Component({
  selector: 'app-contract-list',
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
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6">
        <div>
           <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">Contractual Protocol Registry</h1>
           <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">Infrastructure Operations // Contractual Lifecycle</p>
        </div>
        <div class="flex flex-wrap items-center gap-3 bg-white p-2 rounded-xl border border-surface-100 shadow-sm">
          <button (click)="openAdd()" class="px-4 py-2 bg-primary-600 text-white rounded-xl text-[11px] font-medium  transition-all duration-200 shadow-sm hover:shadow-md hover:brightness-105 active:scale-[0.98]">
            + Register Contract
          </button>
        </div>
      </div>

      <!-- Table Section -->
      <div>
        <app-table class="text-xs md:text-sm"
          [data]="contracts()" 
          [columns]="columns" 
          [actions]="actions"
          (actionEvent)="handleAction($event)"
          (rowClick)="handleRowClick($event)">
        </app-table>
      </div>

      <!-- Delete Confirmation Modal -->
      <app-modal [isOpen]="isDeleteModalOpen" title="DELETION_PROTOCOL" (closeEvent)="closeDeleteModal()" size="sm">
        <div class="p-6 space-y-4">
           <div class="size-12 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500 mx-auto mb-4 border border-rose-100">
              <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" stroke-linecap="round" stroke-linejoin="round"/></svg>
           </div>
           <div class="text-center">
              <p class="text-lg font-medium text-surface-900  tracking-tight">Purge Confirmation Required</p>
              <p class="text-[11px] text-surface-500 mt-1  leading-relaxed">Are you sure you want to terminate registry node <span class="font-medium text-red-600">{{contractToDelete?.contractName}}</span>? This action is irreversible.</p>
           </div>
        </div>
        <div footer class="flex flex-wrap justify-end gap-2 w-full">
          <button (click)="closeDeleteModal()" class="px-4 py-2 text-[10px] font-medium  tracking-wide text-surface-500 hover:text-surface-700 transition-colors">Abort</button>
          <button (click)="confirmDelete()" class="px-6 py-2 bg-red-600 text-white rounded-xl text-[10px] font-medium  tracking-wide shadow-sm hover:bg-red-700 transition-all active:scale-95">Confirm_Purge</button>
        </div>
      </app-modal>
    </div>
  `
})
export class ContractListComponent implements OnInit {
  private contractService = inject(ContractService);
  private toast = inject(ToastService);
  private router = inject(Router);

  contracts = this.contractService.getContracts();
  isDeleteModalOpen = false;
  contractToDelete: any = null;

  columns: Column[] = [
    { key: 'contractNumber', label: 'CONTRACT ID', type: 'text' },
    { key: 'contractName', label: 'CONTRACT NAME', type: 'text' },
    { key: 'client', label: 'CLIENT / AGENCY', type: 'text' },
    { key: 'contractValue', label: 'CONTRACT VALUE', type: 'currency' },
    { key: 'status', label: 'STATUS', type: 'badge' }
  ];

  actions = [
    { key: 'view', label: 'VIEW', icon: 'visibility' },
    { key: 'edit', label: 'EDIT', icon: 'edit' },
    { key: 'delete', label: 'DELETE', icon: 'delete' }
  ];

  ngOnInit() {
    this.contractService.getContractsList().subscribe();
  }

  handleRowClick(row: any) {
    this.router.navigate(['/contracts', row.id]);
  }

  handleAction(event: any) {
    if (event.key === 'edit') this.router.navigate(['/contracts/edit', event.row.id]);
    else if (event.key === 'delete') this.promptDelete(event.row);
    else if (event.key === 'view') this.router.navigate(['/contracts', event.row.id]);
  }

  openAdd() {
    this.router.navigate(['/contracts/new']);
  }

  promptDelete(contract: any) {
    this.contractToDelete = contract;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.contractToDelete = null;
  }

  confirmDelete() {
    if (this.contractToDelete) {
      this.contractService.deleteContract(this.contractToDelete.id).subscribe({
        next: () => {
          this.toast.show('Registry node purged successfully', 'success');
          this.closeDeleteModal();
        },
        error: () => this.toast.show('Failed to purge registry node', 'error')
      });
    }
  }
}

