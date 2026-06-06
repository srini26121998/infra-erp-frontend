import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="isOpen" class="fixed inset-0 z-[9999] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      
      <!-- Backdrop -->
      <div 
        class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"
        (click)="close()">
      </div>

      <div class="flex min-h-full items-center justify-center p-2 sm:p-4 text-center">
        <!-- Panel -->
        <div class="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl transition-all w-full sm:w-auto"
             [ngClass]="getSizeClass()">
          
          <!-- Header -->
          <div class="bg-white border-b border-surface-100">
            <div class="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
              <h3 class="text-base sm:text-xl font-medium text-surface-900  tracking-tight truncate pr-2" id="modal-title">{{title}}</h3>
              <button (click)="close()" class="text-surface-400 hover:text-surface-600 transition-colors">
                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Body -->
          <div class="px-4 sm:px-6 py-4 sm:py-6 max-h-[70vh] sm:max-h-[75vh] overflow-y-auto custom-scrollbar text-base">
            <ng-content></ng-content>
          </div>

          <!-- Footer -->
          <div *ngIf="showFooter" class="bg-gray-50 px-3 py-3 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:flex-row-reverse gap-2 sm:gap-3">
            <ng-content select="[footer]"></ng-content>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ModalComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full' = 'lg';
  @Input() showFooter = true;
  @Output() closeEvent = new EventEmitter<void>();

  getSizeClass() {
    switch (this.size) {
      case 'sm': return 'sm:max-w-sm';
      case 'md': return 'sm:max-w-md';
      case 'lg': return 'sm:max-w-lg';
      case 'xl': return 'sm:max-w-xl';
      case '2xl': return 'sm:max-w-2xl';
      case '3xl': return 'sm:max-w-3xl';
      case '4xl': return 'sm:max-w-4xl';
      case '5xl': return 'sm:max-w-5xl';
      case '6xl': return 'sm:max-w-6xl';
      case '7xl': return 'sm:max-w-7xl';
      case 'full': return 'sm:max-w-full';
      default: return 'sm:max-w-lg';
    }
  }

  close() {
    this.closeEvent.emit();
  }
}

