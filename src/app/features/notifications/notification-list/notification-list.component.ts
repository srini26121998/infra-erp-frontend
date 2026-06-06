import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-surface-50/50 p-4 md:p-6 lg:p-8 animate-in fade-in duration-700">
      <div class="max-w-5xl mx-auto space-y-6">

        <!-- Premium Section Header -->
        <header class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 mb-1">
              <span class="px-2 py-0.5 bg-primary-50 text-primary-700 rounded-md text-[10px] font-semibold uppercase tracking-wider border border-primary-100/50 shadow-sm">System Log</span>
              <span class="text-surface-400 text-[10px] font-medium uppercase tracking-wider">Global Dispatch</span>
            </div>
            <h1 class="text-2xl font-semibold text-surface-900 tracking-tight">Notifications <span class="text-primary-600">Hub</span></h1>
            <p class="text-sm text-surface-500 max-w-xl">
              Monitor real-time system alerts, SLA breaches, and project status updates from across the infrastructure.
            </p>
          </div>
          
          <button (click)="markAllAsRead()" class="px-4 py-2 bg-white border border-surface-200 hover:border-surface-300 text-surface-700 rounded-lg hover:bg-surface-50 font-medium text-sm transition-all shadow-sm active:scale-[0.98]">
            Clear Active Signal
          </button>
        </header>

        <!-- Notification Grid -->
        <div class="grid gap-3">
          <div *ngFor="let note of notificationService.notifications()" 
               (click)="markAsRead(note)"
               class="group relative bg-white border border-surface-200 rounded-xl p-4 md:p-5 hover:border-primary-300 hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden flex flex-col md:flex-row gap-4 md:items-center">
            
            <!-- Unread Status Indicator -->
            <div *ngIf="!note.isRead" class="absolute left-0 top-0 bottom-0 w-1 bg-primary-500"></div>
            
            <!-- Iconic Status Token -->
            <div class="size-10 rounded-lg bg-surface-50 flex items-center justify-center shrink-0 group-hover:bg-primary-50 group-hover:scale-105 transition-all border border-surface-100 group-hover:border-primary-100">
               <ng-container [ngSwitch]="note.type">
                 <svg *ngSwitchCase="'escalation'" class="size-5 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 17c-.77 1.333.192 3 1.732 3z" /></svg>
                 <svg *ngSwitchCase="'email'" class="size-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                 <svg *ngSwitchCase="'project'" class="size-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 <svg *ngSwitchDefault class="size-5 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               </ng-container>
            </div>

            <div class="flex-1 space-y-1">
              <div class="flex flex-wrap items-center gap-3">
                <h3 class="text-sm font-semibold text-surface-900 group-hover:text-primary-600 transition-colors">{{note.title}}</h3>
                <span *ngIf="!note.isRead" class="px-2 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-semibold rounded-md uppercase tracking-wider border border-rose-100">Live Alert</span>
              </div>
              <p class="text-sm text-surface-500 leading-snug">{{note.message}}</p>
            </div>

            <div class="text-left md:text-right shrink-0 mt-2 md:mt-0">
               <p class="text-[11px] font-medium text-surface-400 uppercase tracking-wider mb-0.5">Time Log</p>
               <p class="text-xs font-medium text-surface-700">{{note.timestamp | date:'MMM dd, HH:mm'}}</p>
            </div>

          </div>

          <div *ngIf="notificationService.notifications().length === 0" 
               class="py-20 text-center bg-white border border-dashed border-surface-200 rounded-xl">
            <div class="size-12 bg-surface-50 rounded-full flex items-center justify-center mx-auto mb-4 text-surface-400">
               <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </div>
            <h3 class="text-lg font-medium text-surface-900">Signal Sequence Empty</h3>
            <p class="text-sm text-surface-500 mt-1">All system logs have been localized and archived.</p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class NotificationListComponent {
  notificationService = inject(NotificationService);

  markAsRead(note: any) {
    this.notificationService.markAsRead(note.id);
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead();
  }
}



