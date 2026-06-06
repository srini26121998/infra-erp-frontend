import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { TicketService } from '../../../../core/services/ticket.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-helpdesk-dashboard',
  standalone: true,
  imports: [CommonModule, CardComponent, RouterLink],
  template: `
    <div class="space-y-8 p-4 sm:p-6 lg:p-8 animate-fade-in max-w-[1400px] mx-auto">
      <div class="bg-white p-6 rounded-2xl border border-surface-200 shadow-sm">
        <h1 class="text-2xl sm:text-3xl font-medium text-surface-900 tracking-tight">Helpdesk <span class="text-primary-600">Command Center</span></h1>
        <p class="text-sm sm:text-base text-surface-500 mt-1 font-medium">Manage incoming infrastructure requests and optimize team workload distribution.</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <app-card class="bg-white border-none shadow-xl border-l-4 border-amber-500">
          <div class="flex items-center gap-4">
            <div class="size-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 border border-amber-100">
               <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2"/></svg>
            </div>
            <div>
              <p class="text-surface-400 text-[10px] font-medium  tracking-wide">Unassigned</p>
              <h2 class="text-2xl font-medium text-surface-900">{{unassignedCount()}}</h2>
            </div>
          </div>
        </app-card>

        <app-card class="bg-white border-none shadow-xl border-l-4 border-blue-500">
          <div class="flex items-center gap-4">
            <div class="size-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 border border-blue-100">
               <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" stroke-width="2"/></svg>
            </div>
            <div>
              <p class="text-surface-400 text-[10px] font-medium  tracking-wide">Active Tasks</p>
              <h2 class="text-2xl font-medium text-surface-900">{{activeCount()}}</h2>
            </div>
          </div>
        </app-card>

        <app-card class="bg-white border-none shadow-xl border-l-4 border-emerald-500 sm:col-span-2 lg:col-span-1">
          <div class="flex items-center gap-4">
            <div class="size-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 border border-emerald-100">
               <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2"/></svg>
            </div>
            <div>
              <p class="text-surface-400 text-[10px] font-medium  tracking-wide">SLA Success Rate</p>
              <h2 class="text-2xl font-medium text-surface-900">98.4%</h2>
            </div>
          </div>
        </app-card>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Critical Unassigned -->
        <app-card class="shadow-sm border border-surface-200">
          <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-surface-100'>
            <div class="flex items-center gap-2">
              <div class="size-2 rounded-full bg-red-500 animate-pulse"></div>
              <h3 class="text-lg font-medium text-surface-900 leading-none">High Priority Queue</h3>
            </div>
            <a routerLink="../incoming" class="text-[10px] font-medium text-amber-600  hover:bg-amber-50 transition-colors tracking-wide px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-100 w-fit">Assign Now</a>
          </div>
          <div class="space-y-4">
            <div *ngFor="let ticket of criticalQueue()" class="p-4 bg-surface-50 rounded-xl border border-surface-100 flex items-center justify-between group hover:border-surface-200 transition-all hover:bg-white min-w-0 gap-4">
              <div class="min-w-0">
                <h4 class="text-sm font-medium text-surface-900 truncate">{{ticket.subject}}</h4>
                <p class="text-[10px] text-surface-400 font-medium  tracking-tight mt-0.5">From: <span class="text-surface-600">{{ticket.requester || 'ACME Corp'}}</span></p>
              </div>
              <span class="px-2 py-1 bg-red-100 text-red-700 text-[9px] font-medium  rounded-md border border-red-200 whitespace-nowrap tracking-tighter shrink-0">{{ticket.priority}}</span>
            </div>
            <div *ngIf="criticalQueue().length === 0" class="py-16 text-center text-surface-400 bg-surface-50 rounded-2xl border-2 border-dashed border-surface-200">
              <p class="text-sm font-medium">Priority queue is currently clear.</p>
            </div>
          </div>
        </app-card>

        <!-- Team Workflow -->
        <app-card class="shadow-sm border border-surface-200">
          <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-surface-100'>
             <div class="flex items-center gap-2">
              <div class="size-2 rounded-full bg-primary-500"></div>
              <h3 class="text-lg font-medium text-surface-900 leading-none">Team Efficiency</h3>
            </div>
          </div>
          <div class="space-y-6">
             <div class="space-y-2">
               <div class="flex justify-between items-center text-[10px] font-medium  tracking-wide">
                 <span class="text-surface-500">Avg. Response Time</span>
                 <span class="text-emerald-600">12m AVG</span>
               </div>
               <div class="h-2 bg-surface-100 rounded-full overflow-hidden">
                 <div class="h-full bg-emerald-500 rounded-full" style="width: 85%"></div>
               </div>
             </div>
             
             <div class="space-y-2">
               <div class="flex justify-between items-center text-[10px] font-medium  tracking-wide">
                 <span class="text-surface-500">Resolution Quality</span>
                 <span class="text-primary-600">4.9/5.0</span>
               </div>
               <div class="h-2 bg-surface-100 rounded-full overflow-hidden">
                 <div class="h-full bg-primary-500 rounded-full" style="width: 95%"></div>
               </div>
             </div>

             <div class="p-4 bg-primary-50 rounded-xl mt-4 border border-primary-100">
                <p class="text-xs text-primary-800 font-medium leading-relaxed italic">
                  "Process automation rules have significantly reduced manual routing delays by 40%."
                </p>
             </div>
          </div>
        </app-card>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .animate-fade-in { animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class HelpdeskDashboardComponent {
  private ticketService = inject(TicketService);

  unassignedCount = computed(() => this.ticketService.tickets().filter(t => t.status === 'Pending').length);
  activeCount = computed(() => this.ticketService.tickets().filter(t => t.status === 'Assigned' || t.status === 'Under Review').length);

  criticalQueue = computed(() =>
    this.ticketService.tickets().filter(t => t.status === 'Pending' && (t.priority === 'High' || t.priority === 'Critical')).slice(0, 4)
  );
}



