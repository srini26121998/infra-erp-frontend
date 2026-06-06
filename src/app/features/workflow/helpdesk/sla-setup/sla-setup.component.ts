import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/ui/card/card.component';

@Component({
    selector: 'app-sla-setup',
    standalone: true,
    imports: [CommonModule, CardComponent],
    template: `
    <div class="space-y-6 p-4">
      <h1 class="text-2xl font-medium text-surface-900">SLA / Deadline Setup</h1>
      <app-card>
        <p class="text-surface-600">Configure Service Level Agreements and response times.</p>
      </app-card>
    </div>
  `
})
export class SlaSetupComponent { }
