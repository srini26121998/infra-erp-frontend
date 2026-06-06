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
  selector: 'app-service-ticket-list',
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
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Service Tickets</h1>
              <p class="text-[12px] text-surface-400 mt-0.5">Track and manage AMC service requests and SLAs</p>
            </div>
            <app-button (onClick)="openAdd()">
              <span class="mr-2">+</span> Log Support Call
            </app-button>
          </div>

          <!-- TABLE CARD -->
          <app-card class="overflow-x-auto">
            <app-table class="text-xs md:text-sm"
              [data]="tickets()" 
              [columns]="columns" 
              [actions]="actions"
              (action)="handleAction($event)">
            </app-table>
          </app-card>

        </div>
      </div>
    </div>
  `
})
export class ServiceTicketListComponent {
  private amcService = inject(AMCService);
  private router = inject(Router);

  tickets = this.amcService.getTickets();

  columns: Column[] = [
    { key: 'ticketNumber', label: 'Ticket ID', type: 'text' },
    { key: 'amcContractName', label: 'AMC Contract', type: 'text' },
    { key: 'callDateTime', label: 'Call Date', type: 'text' },
    { key: 'priority', label: 'Priority', type: 'badge' },
    { key: 'status', label: 'Status', type: 'badge' }
  ];

  actions = [
    { key: 'view', label: 'View', icon: 'visibility' },
    { key: 'edit', label: 'Edit', icon: 'edit' }
  ];

  handleAction(event: any) {
    if (event.key === 'view') this.router.navigate(['/amc/tickets', event.row.id]);
    else if (event.key === 'edit') this.router.navigate(['/amc/tickets/edit', event.row.id]);
  }

  openAdd() {
    this.router.navigate(['/amc/tickets/new']);
  }
}
