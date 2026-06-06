import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TableComponent, Column } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { RevenueService } from '../../../core/services/revenue.service';

@Component({
  selector: 'app-ra-bill-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

        
        <!-- PAGE HEADER -->
        <div class="mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2 text-surface-400 mb-1">
              <span class="text-[10px] font-medium  tracking-wide">Revenue Operations</span>
              <span class="size-1 rounded-full bg-surface-200"></span>
              <span class="text-[10px] font-medium  tracking-wide">Progressive Billing Ledger</span>
            </div>
            <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Progressive Billing Management</h1>
          </div>

          <button (click)="openAdd()" class="px-5 py-2.5 bg-emerald-500 text-white border-none hover:bg-emerald-600 rounded-xl text-xs font-medium  transition-all flex items-center gap-2 active:scale-95 shadow-sm">
            <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Create Progressive Invoice
          </button>
        </div>

        <div class="bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden flex flex-col">
          <div class="p-4 overflow-x-auto custom-scrollbar">
            <app-table 
              [data]="bills()" 
              [columns]="columns" 
              [actions]="[]"
              (rowClick)="handleRowClick($event)"
              class="block min-w-[800px] lg:min-w-0">
            </app-table>
          </div>
        </div>

        <!-- System Footer -->
        <footer class="flex flex-col items-center gap-2 py-6 border-t border-surface-100 opacity-30">
          <p class="text-[10px] font-medium text-surface-400  tracking-[0.3em]">Operational Ledger &middot; Progressive Client Billing Node</p>
          <p class="text-[9px] font-medium text-surface-400  tracking-[0.1em] text-center max-w-lg">
            Authorized Corporate Activity &middot; Verified &amp; Secured
          </p>
        </footer>

      </div>
    </div>
    </div>
  `
})
export class RaBillListComponent {
  private revenueService = inject(RevenueService);
  private router = inject(Router);

  bills = this.revenueService.getBills();

  columns: Column[] = [
    { key: 'billNumber', label: 'Invoice ID', type: 'text' },
    { key: 'contractName', label: 'Base Contract', type: 'text' },
    { key: 'grossAmount', label: 'Gross Amount', type: 'currency' },
    { key: 'netBillAmount', label: 'Net Payable', type: 'currency' },
    { key: 'status', label: 'Status', type: 'badge' }
  ];

  actions = [
    { key: 'view', label: 'View', icon: 'visibility' },
    { key: 'edit', label: 'Edit', icon: 'edit' }
  ];

  handleRowClick(row: any) {
    this.router.navigate(['/revenue/ra-bills', row.id]);
  }

  handleAction(event: any) {
    if (event.key === 'view') this.router.navigate(['/revenue/ra-bills', event.row.id]);
    else if (event.key === 'edit') this.router.navigate(['/revenue/ra-bills/edit', event.row.id]);
  }

  openAdd() {
    this.router.navigate(['/revenue/ra-bills/new']);
  }
}



