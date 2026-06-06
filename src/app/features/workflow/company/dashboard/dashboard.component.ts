import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { TicketService } from '../../../../core/services/ticket.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-company-dashboard',
  standalone: true,
  imports: [CommonModule, CardComponent, RouterLink],
  template: `
    <div class="space-y-8 p-4 sm:p-6 lg:p-8 animate-fade-in max-w-[1400px] mx-auto">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-2xl border border-surface-200 shadow-sm">
        <div class="space-y-1">
          <h1 class="text-2xl sm:text-3xl font-medium text-surface-900 tracking-tight">Enterprise <span class="text-emerald-600">Overview</span></h1>
          <p class="text-sm sm:text-base text-surface-500 font-medium">Real-time infrastructure request monitoring and status tracking.</p>
        </div>
        <a routerLink="../create" class="inline-flex items-center justify-center px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-lg hover:shadow-emerald-500/20 text-white font-medium rounded-xl transition-all shadow-md hover:-translate-y-1 active:scale-95  tracking-wide text-[11px] group w-full md:w-auto">
          <svg class="size-5 mr-2 group-hover:rotate-90 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M12 4v16m8-8H4" /></svg>
          Raise New Request
        </a>
      </div>

      <!-- Metrics Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <app-card class="bg-gradient-to-br from-blue-500 to-blue-600 border-none shadow-xl">
          <div class="p-1">
            <p class="text-blue-100 text-[10px] font-medium  tracking-wide text-opacity-80">Total Requests</p>
            <h2 class="text-3xl font-medium text-white mt-1">{{totalCount()}}</h2>
          </div>
        </app-card>
        
        <app-card class="bg-gradient-to-br from-amber-400 to-orange-500 border-none shadow-xl">
          <div class="p-1">
            <p class="text-amber-50 text-[10px] font-medium  tracking-wide text-opacity-80">Pending Helpdesk</p>
            <h2 class="text-3xl font-medium text-white mt-1">{{pendingCount()}}</h2>
          </div>
        </app-card>

        <app-card class="bg-gradient-to-br from-indigo-500 to-purple-600 border-none shadow-xl">
          <div class="p-1">
            <p class="text-indigo-50 text-[10px] font-medium  tracking-wide text-opacity-80">Under Execution</p>
            <h2 class="text-3xl font-medium text-white mt-1">{{assignedCount()}}</h2>
          </div>
        </app-card>

        <app-card class="bg-gradient-to-br from-emerald-500 to-teal-600 border-none shadow-xl">
          <div class="p-1">
            <p class="text-emerald-50 text-[10px] font-medium  tracking-wide text-opacity-80">Resolved</p>
            <h2 class="text-3xl font-medium text-white mt-1">{{resolvedCount()}}</h2>
          </div>
        </app-card>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Recent Status Timeline -->
        <app-card class="lg:col-span-2 shadow-sm border border-surface-200">
          <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-surface-100'>
            <div class="flex items-center gap-2">
              <div class="size-2 rounded-full bg-emerald-500"></div>
              <h3 class="text-lg font-medium text-surface-900 leading-none">Recent Activity</h3>
            </div>
            <a routerLink="../requests" class="text-[10px] font-medium text-emerald-600  hover:bg-emerald-100 transition-colors tracking-wide px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-100 w-fit">View All</a>
          </div>
          <div class="space-y-6">
            <div *ngFor="let ticket of recentTickets()" class="flex gap-4 group">
              <div class="relative flex flex-col items-center">
                 <div class="size-3 rounded-full bg-emerald-500 ring-4 ring-emerald-50 z-10 transition-transform group-hover:scale-125"></div>
                 <div class="h-full w-px bg-surface-100 absolute top-3"></div>
              </div>
              <div class="flex-1 pb-6 border-b border-surface-50 last:border-0 last:pb-0 min-w-0">
                <div class="flex flex-col sm:flex-row justify-between items-start gap-2">
                  <div class="min-w-0">
                    <h4 class="text-sm font-medium text-surface-900 transition-colors group-hover:text-emerald-600 truncate">{{ticket.subject}}</h4>
                    <p class="text-xs text-surface-500 mt-1">Status changed to <span class="font-medium text-emerald-600  tracking-tighter">{{ticket.status}}</span></p>
                  </div>
                  <span class="text-[9px] font-medium text-surface-400  bg-surface-50 px-2 py-1 rounded-md border border-surface-100 whitespace-nowrap">{{ticket.created}}</span>
                </div>
              </div>
            </div>
          </div>
        </app-card>

        <!-- Support Info -->
        <app-card class="bg-surface-900 border-none text-white shadow-2xl overflow-hidden relative group/btn">
          <div class="absolute -right-4 -top-4 size-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
          <div class="p-2 relative z-10">
            <div class="size-12 bg-white/10 rounded-xl flex items-center justify-center mb-6 group-hover/btn:rotate-12 transition-transform border border-white/10">
              <svg class="size-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" stroke-width="2"/></svg>
            </div>
            <h3 class="text-xl font-medium mb-2">IT Concierge</h3>
            <p class="text-surface-400 text-sm leading-relaxed mb-6">Need urgent assistance? Our dedicated infrastructure team is available for critical failures.</p>
            <button class="w-full py-4 bg-white text-surface-900 font-medium rounded-xl hover:bg-surface-50 transition-all shadow-lg hover:-translate-y-0.5  tracking-wide text-[11px] active:scale-95">
              Call IT Support
            </button>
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
export class CompanyDashboardComponent {
  private ticketService = inject(TicketService);

  totalCount = computed(() => this.ticketService.tickets().length);
  pendingCount = computed(() => this.ticketService.tickets().filter(t => t.status === 'Pending').length);
  assignedCount = computed(() => this.ticketService.tickets().filter(t => t.status === 'Assigned' || t.status === 'Under Review').length);
  resolvedCount = computed(() => this.ticketService.tickets().filter(t => t.status === 'Approved').length);

  recentTickets = computed(() => this.ticketService.tickets().slice(0, 5));
}


