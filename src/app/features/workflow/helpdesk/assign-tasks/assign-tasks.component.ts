import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { TableComponent } from '../../../../shared/ui/table/table.component';

@Component({
    selector: 'app-assign-tasks',
    standalone: true,
    imports: [CommonModule, CardComponent, TableComponent],
    template: `
    <div class="space-y-6 p-4">
      <h1 class="text-2xl font-medium text-surface-900">Assign Tasks</h1>
      <app-card>
        <app-table [data]="[]" [columns]="columns"></app-table>
      </app-card>
    </div>
  `
})
export class AssignTasksComponent {
    columns = [
        { key: 'id', label: 'ID' },
        { key: 'subject', label: 'Task' },
        { key: 'assignee', label: 'Assign To' }
    ];
}
