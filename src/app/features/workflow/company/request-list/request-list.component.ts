import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { TableComponent, Column } from '../../../../shared/ui/table/table.component';
import { TicketService } from '../../../../core/services/ticket.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-request-list',
  standalone: true,
  imports: [CommonModule, CardComponent, TableComponent],
  template: `
    <div class="space-y-6 p-6 animate-fade-in font-sans">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-medium text-surface-900 tracking-tight">My Infrastructure Requests</h1>
          <p class="text-sm text-surface-500">Track and manage your company's raised issues with real-time updates.</p>
        </div>
      </div>

      <app-card>
        <app-table 
          [data]="requests()" 
          [columns]="columns"
          (rowClick)="viewRequest($event)">
        </app-table>
      </app-card>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .animate-fade-in { animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class RequestListComponent {
  private ticketService = inject(TicketService);
  private router = inject(Router);

  requests = computed(() => this.ticketService.getCompanyTickets()());

  columns: Column[] = [
    { key: 'id', label: 'ID', type: 'text' },
    { key: 'subject', label: 'Subject', type: 'text' },
    { key: 'priority', label: 'Priority', type: 'badge' },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'created', label: 'Date', type: 'date' }
  ];

  viewRequest(request: any) {
    this.router.navigate(['/tickets', request.id]);
  }

  goToTicket(id: string) {
    this.router.navigate(['/tickets', id]);
  }

  getStatusClass(status: string) {
    if (status === 'Pending') return 'text-amber-500';
    if (status === 'Assigned') return 'text-indigo-500';
    if (status === 'Approved') return 'text-emerald-500';
    return 'text-surface-400';
  }

  getPriorityClass(priority: string) {
    if (priority === 'Critical') return 'text-rose-600';
    if (priority === 'High') return 'text-amber-500';
    return 'text-surface-900';
  }
}

