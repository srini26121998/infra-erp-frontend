import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TableComponent, Column } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { AMCService } from '../../../core/services/amc.service';

@Component({
  selector: 'app-amc-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    CardComponent,
    ButtonComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- PAGE HEADER -->
          <div class="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Service Agreements</h1>
              <p class="text-[12px] text-surface-400 mt-0.5">Lifecycle Management for Active Support & Maintenance Agreements</p>
            </div>
            <app-button (onClick)="openAdd()">
              + New Service Agreement
            </app-button>
          </div>

          <!-- TABLE CARD -->
          <app-card class="overflow-x-auto">
            <app-table class="text-xs md:text-sm"
              [data]="contracts()" 
              [columns]="columns" 
              [actions]="[]"
              (rowClick)="handleRowClick($event)">
            </app-table>
          </app-card>

        </div>
      </div>
    </div>
  `
})
export class AmcListComponent {
  private amcService = inject(AMCService);
  private router = inject(Router);

  contracts = this.amcService.getContracts();

  columns: Column[] = [
    { key: 'amcNumber', label: 'Agreement ID', type: 'text' },
    { key: 'amcName', label: 'Agreement Title', type: 'text' },
    { key: 'customer', label: 'Client Entity', type: 'text' },
    { key: 'totalAmcValue', label: 'Contract Value', type: 'currency' },
    { key: 'status', label: 'Status', type: 'badge' }
  ];

  actions = [
    { key: 'view', label: 'View', icon: 'visibility' },
    { key: 'edit', label: 'Edit', icon: 'edit' }
  ];

  handleRowClick(row: any) {
    this.router.navigate(['/amc', row.id]);
  }

  handleAction(event: any) {
    if (event.key === 'view') this.router.navigate(['/amc', event.row.id]);
    else if (event.key === 'edit') this.router.navigate(['/amc/edit', event.row.id]);
  }

  openAdd() {
    this.router.navigate(['/amc/new']);
  }
}
