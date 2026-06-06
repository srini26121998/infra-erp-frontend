import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button 
      [type]="type" 
      [disabled]="disabled || loading" 
      [ngClass]="classes"
      (click)="onClick.emit($event)">
      
      <svg *ngIf="loading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      
      <ng-content></ng-content>
    </button>
  `
})
export class ButtonComponent {
  @Input() variant: 'primary' | 'secondary' | 'danger' | 'ghost' = 'primary';
  @Input() size: 'xs' | 'sm' | 'md' | 'lg' = 'md';
  @Input() type: 'button' | 'submit' = 'button';
  @Input() disabled = false;
  @Input() loading = false;
  @Input() fullWidth = false;
  @Output() onClick = new EventEmitter<Event>();

  get classes(): string {
    const base = 'inline-flex items-center justify-center rounded-xl font-medium font-display transition-all duration-200 focus:outline-none active:scale-95 cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap  tracking-wide';

    const variants = {
      primary: 'bg-gradient-to-r from-emerald-400 to-emerald-500 text-white shadow-lg shadow-emerald-400/20 hover:shadow-xl hover:-translate-y-0.5',
      secondary: 'bg-white text-surface-700 border border-surface-200 hover:bg-surface-50 hover:border-surface-300 hover:-translate-y-0.5 shadow-sm',
      danger: 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/20 hover:shadow-xl hover:-translate-y-0.5',
      ghost: 'bg-transparent text-surface-600 hover:bg-surface-100 hover:text-surface-900 border border-transparent'
    };

    const sizes = {
      xs: 'px-2.5 py-1.5 text-[9px]',
      sm: 'px-4 py-2 text-[11px]',
      md: 'px-6 py-2.5 text-[12px]',
      lg: 'px-8 py-3.5 text-[13px]'
    };

    const width = this.fullWidth ? 'w-full' : '';

    return `${base} ${variants[this.variant]} ${sizes[this.size]} ${width}`;
  }
}

