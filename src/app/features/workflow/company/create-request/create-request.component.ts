import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { InputComponent } from '../../../../shared/ui/input/input.component';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';

@Component({
    selector: 'app-create-request',
    standalone: true,
    imports: [CommonModule, CardComponent, InputComponent, ButtonComponent],
    template: `
    <div class="space-y-6 p-4">
      <h1 class="text-2xl font-medium text-surface-900">Create New Request</h1>
      <app-card>
        <div class="space-y-4 max-w-2xl">
          <app-input label="Subject" placeholder="What do you need?"></app-input>
          <app-input label="Description" type="textarea" placeholder="Detailed requirements..."></app-input>
          <app-button>Submit Request</app-button>
        </div>
      </app-card>
    </div>
  `
})
export class CreateRequestComponent { }
