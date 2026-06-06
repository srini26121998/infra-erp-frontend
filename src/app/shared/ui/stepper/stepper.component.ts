import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Step {
  label: string;
  description?: string;
  icon?: string;
  isValid?: boolean;
}

@Component({
  selector: 'app-stepper',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="w-full">
      <!-- Stepper Header -->
      <div class="flex items-center justify-between mb-4 bg-white p-3 sm:p-4 rounded-xl border border-surface-100 shadow-sm overflow-x-auto custom-scrollbar">
        <ng-container *ngFor="let step of steps; let i = index; let last = last">
          <div class="flex flex-col items-center flex-1 min-w-[80px] sm:min-w-[120px] relative group cursor-pointer" 
               (click)="onStepClick(i)"
               [class.opacity-50]="i > activeIndex && !isStepEnabled(i)">
            
            <div class="flex items-center w-full">
              <!-- Line Connector (Left) -->
              <div *ngIf="i > 0" 
                   class="h-1 flex-1 transition-all duration-300"
                   [class.bg-primary-600]="i <= activeIndex"
                   [class.bg-surface-100]="i > activeIndex">
              </div>

              <!-- Step Indicator -->
              <div class="size-8 rounded-lg flex items-center justify-center font-medium text-xs transition-all duration-300 shadow-lg shrink-0"
                   [class.bg-primary-600]="i === activeIndex"
                   [class.text-white]="i <= activeIndex"
                   [class.bg-primary-100]="i < activeIndex"
                   [class.text-primary-700]="i < activeIndex"
                   [class.bg-white]="i > activeIndex"
                   [class.text-surface-400]="i > activeIndex"
                   [class.border-2]="i > activeIndex"
                   [class.border-surface-100]="i > activeIndex">
                <span *ngIf="i < activeIndex; else num">
                  <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <ng-template #num>{{ i + 1 }}</ng-template>
              </div>

              <!-- Line Connector (Right) -->
              <div *ngIf="!last" 
                   class="h-1 flex-1 transition-all duration-300"
                   [class.bg-primary-600]="i < activeIndex"
                   [class.bg-surface-100]="i >= activeIndex">
              </div>
            </div>

            <!-- Step Labels -->
            <div class="mt-2 text-center">
              <span class="block text-[10px] font-medium  tracking-wide leading-tight"
                    [class.text-primary-600]="i === activeIndex"
                    [class.text-surface-900]="i < activeIndex"
                    [class.text-surface-400]="i > activeIndex">
                {{ step.label }}
              </span>
              <span *ngIf="step.description" class="hidden md:block text-[9px] text-surface-400 font-medium mt-0.5 whitespace-nowrap">
                {{ step.description }}
              </span>
            </div>
          </div>
        </ng-container>
      </div>

      <!-- Stepper Content -->
      <div class="bg-white rounded-xl border border-surface-100 overflow-hidden min-h-[250px] flex flex-col">
        <div class="flex-1 p-3 md:p-4 overflow-y-auto custom-scrollbar">
          <ng-content></ng-content>
        </div>

        <!-- Navigation Buttons -->
        <div *ngIf="showButtons" class="p-4 bg-surface-50 border-t border-surface-100 flex items-center justify-between">
          <button (click)="onPrev()" 
                  [disabled]="activeIndex === 0"
                  class="px-6 py-2.5 rounded-xl text-sm font-medium transition-all border border-surface-200 bg-white text-surface-700 hover:bg-surface-100 disabled:opacity-30 disabled:cursor-not-allowed">
            Previous
          </button>
          
          <div class="flex gap-3">
            <button *ngIf="activeIndex < steps.length - 1"
                    (click)="onNext()"
                    [disabled]="!steps[activeIndex].isValid"
                    class="px-8 py-2.5 rounded-xl text-sm font-medium  tracking-wider transition-all duration-300 bg-gradient-primary text-white hover:shadow-lg shadow-md hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 active:scale-95">
              Next Step
              <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <button *ngIf="activeIndex === steps.length - 1"
                    (click)="onComplete()"
                    [disabled]="!steps[activeIndex].isValid"
                    class="px-8 py-2.5 rounded-xl text-sm font-medium  tracking-wider transition-all duration-300 bg-gradient-primary text-white hover:shadow-lg shadow-md hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 active:scale-95">
              Finish & Save
              <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; width: 100%; }
    .custom-scrollbar::-webkit-scrollbar { height: 4px; width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
  `]
})
export class StepperComponent {
  @Input() steps: Step[] = [];
  @Input() activeIndex: number = 0;
  @Input() showButtons: boolean = true;
  @Output() activeIndexChange = new EventEmitter<number>();
  @Output() complete = new EventEmitter<void>();

  onNext() {
    if (this.activeIndex < this.steps.length - 1) {
      this.activeIndex++;
      this.activeIndexChange.emit(this.activeIndex);
    }
  }

  onPrev() {
    if (this.activeIndex > 0) {
      this.activeIndex--;
      this.activeIndexChange.emit(this.activeIndex);
    }
  }

  onStepClick(index: number) {
    if (this.isStepEnabled(index)) {
      this.activeIndex = index;
      this.activeIndexChange.emit(this.activeIndex);
    }
  }

  onComplete() {
    this.complete.emit();
  }

  isStepEnabled(index: number): boolean {
    if (index === 0) return true;
    for (let i = 0; i < index; i++) {
      if (!this.steps[i].isValid) return false;
    }
    return true;
  }
}



