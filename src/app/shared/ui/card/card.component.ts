import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  host: { class: 'block' },
  template: `
    <div [ngClass]="{
      'p-8': size !== 'sm',
      'p-4': size === 'sm'
    }" class="bg-white rounded-xl shadow-card border border-surface-100 h-full transition-all duration-300 hover:shadow-soft text-surface-900">
      <div *ngIf="title" class="mb-4 border-b border-surface-100 pb-2">
        <h3 [class.text-lg]="size === 'sm'" [class.text-xl]="size !== 'sm'" class="font-medium text-surface-900 font-sans  tracking-tight">{{title}}</h3>
        <p *ngIf="subtitle" class="text-sm text-surface-500 mt-1">{{subtitle}}</p>
      </div>
      <div class="relative text-base">
        <ng-content></ng-content>
      </div>
    </div>
  `
})
export class CardComponent {
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() size?: 'sm' | 'md' | 'lg' = 'md';
}

