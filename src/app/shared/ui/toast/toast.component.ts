import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 sm:top-8 sm:right-8 z-[10000] flex flex-col gap-3 sm:gap-4 w-[calc(100%-2rem)] sm:max-w-md sm:w-full">
      <div *ngFor="let toast of toastService.toasts()" 
        class="group p-4 rounded-xl shadow-2xl border border-surface-200/50 backdrop-blur-xl transition-all duration-500 animate-in slide-in-from-right-full"
        [ngClass]="{
          'bg-white/90 border-l-4 border-l-green-500': toast.type === 'success',
          'bg-white/90 border-l-4 border-l-red-500': toast.type === 'error',
          'bg-white/90 border-l-4 border-l-blue-500': toast.type === 'info'
        }">
        <div class="flex items-center gap-4">
          <div [ngSwitch]="toast.type" class="shrink-0 size-10 rounded-xl flex items-center justify-center shadow-sm"
               [ngClass]="{
                 'bg-green-100 text-green-600': toast.type === 'success',
                 'bg-red-100 text-red-600': toast.type === 'error',
                 'bg-white text-blue-600': toast.type === 'info'
               }">
            <svg *ngSwitchCase="'success'" class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
            <svg *ngSwitchCase="'error'" class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
            <svg *ngSwitchCase="'info'" class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <div class="flex-1">
            <p class="font-medium text-surface-900 text-sm capitalize">{{toast.type}}</p>
            <p class="text-surface-600 text-xs mt-0.5 leading-relaxed">{{toast.message}}</p>
          </div>
          <button (click)="toastService.remove(toast.id)" class="p-1 rounded-lg hover:bg-surface-100 text-surface-400 hover:text-surface-900 transition-colors">
            <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  `
})
export class ToastComponent {
  constructor(public toastService: ToastService) { }
}


