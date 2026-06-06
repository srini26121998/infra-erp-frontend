import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { TableComponent, Column } from '../../../../shared/ui/table/table.component';
import { TicketService } from '../../../../core/services/ticket.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-pending-approvals',
  standalone: true,
  imports: [CommonModule, CardComponent, TableComponent],
  template: `
    <div class="space-y-6 p-6 animate-fade-in">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-medium text-surface-900">Approval Queue</h1>
          <p class="text-sm text-surface-500">Review submissions from the execution team.</p>
        </div>
      </div>

      <app-card>
        <app-table 
          [data]="pending()" 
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
export class PendingApprovalsComponent {
  private ticketService = inject(TicketService);
  private router = inject(Router);

  pending = computed(() => this.ticketService.getPendingApprovals()());

  columns: Column[] = [
    { key: 'id', label: 'ID', type: 'text' },
    { key: 'subject', label: 'Task', type: 'text' },
    { key: 'assignedEmployee', label: 'Submitted By', type: 'text' },
    { key: 'priority', label: 'Priority', type: 'badge' }
  ];

  viewRequest(request: any) {
    this.router.navigate(['/tickets', request.id]);
  }
}
