import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { TableComponent, Column } from '../../../../shared/ui/table/table.component';
import { TicketService } from '../../../../core/services/ticket.service';

@Component({
  selector: 'app-approval-history',
  standalone: true,
  imports: [CommonModule, CardComponent, TableComponent],
  template: `
    <div class="space-y-6 p-6 animate-fade-in">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-medium text-surface-900">Approval Archive</h1>
          <p class="text-sm text-surface-500">History of reviewed and finalized submissions.</p>
        </div>
      </div>

      <app-card>
        <app-table 
          [data]="history()" 
          [columns]="columns">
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
export class ApprovalHistoryComponent {
  private ticketService = inject(TicketService);

  history = computed(() => this.ticketService.getApprovalHistory()());

  columns: Column[] = [
    { key: 'id', label: 'ID', type: 'text' },
    { key: 'subject', label: 'Task', type: 'text' },
    { key: 'assignedEmployee', label: 'Executed By', type: 'text' },
    { key: 'status', label: 'Decision', type: 'badge' },
    { key: 'managerFeedback', label: 'Feedback', type: 'text' }
  ];
}
