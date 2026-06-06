import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { TicketService } from '../../../../core/services/ticket.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule, CardComponent, RouterLink],
  template: `
    <div class="space-y-8 p-4 sm:p-6 lg:p-8 animate-fade-in max-w-[1400px] mx-auto">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-2xl border border-surface-200 shadow-sm">
        <div class="space-y-1">
          <h1 class="text-2xl sm:text-3xl font-medium text-surface-900 tracking-tight">Review <span class="text-primary-600">Center</span></h1>
          <p class="text-sm sm:text-base text-surface-500 mt-1 font-medium">Audit team submissions and uphold organizational quality standards.</p>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <app-card class="bg-gradient-to-br from-indigo-600 to-indigo-700 border-none shadow-xl relative overflow-hidden group">
          <div class="absolute -right-8 -bottom-8 size-24 bg-white/10 rounded-full group-hover:scale-150 transition-transform"></div>
          <div class="p-2 relative z-10">
            <p class="text-indigo-100 text-[10px] font-medium  tracking-wide opacity-80">Pending Review</p>
            <h2 class="text-4xl font-medium text-white mt-1">{{pendingCount()}}</h2>
          </div>
        </app-card>

        <app-card class="bg-white border-none shadow-xl border-l-4 border-surface-200">
          <div class="p-2">
            <p class="text-surface-400 text-[10px] font-medium  tracking-wide">Approved This Week</p>
            <h2 class="text-4xl font-medium text-surface-900 mt-1">124</h2>
          </div>
        </app-card>

        <app-card class="bg-white border-none shadow-xl border-l-4 border-red-500 sm:col-span-2 lg:col-span-1">
          <div class="p-2">
            <p class="text-surface-400 text-[10px] font-medium  tracking-wide">Rejected / Rework</p>
            <h2 class="text-4xl font-medium text-surface-900 mt-1">8</h2>
          </div>
        </app-card>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Review Queue -->
        <app-card class="lg:col-span-2 shadow-sm border border-surface-200 rounded-2xl">
          <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-surface-100'>
            <div class="flex items-center gap-2">
              <div class="size-2 rounded-full bg-primary-500"></div>
              <h3 class="text-lg font-medium text-surface-900 leading-none">Active Review Queue</h3>
            </div>
            <a routerLink="../pending" class="text-[10px] font-medium text-primary-600  hover:bg-primary-50 px-3 py-1.5 rounded-lg border border-transparent hover:border-primary-100 transition-all tracking-wide w-fit">Go to Queue</a>
          </div>
          
          <div class="space-y-3">
            <div *ngFor="let item of pendingItems()" class="group flex items-center justify-between p-4 bg-surface-50 hover:bg-white hover:shadow-lg hover:ring-1 ring-surface-200 rounded-xl transition-all border border-transparent min-w-0 gap-4">
              <div class="flex items-center gap-4 min-w-0">
                 <div class="size-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-primary-600 font-medium border border-surface-100 shrink-0">
                    {{item.id.slice(-2)}}
                 </div>
                 <div class="min-w-0">
                   <h4 class="text-sm font-medium text-surface-900 truncate">{{item.subject}}</h4>
                   <p class="text-[10px] text-surface-400 font-medium  mt-0.5 truncate">Submitted by: <span class="text-surface-600">{{item.assignedEmployee}}</span></p>
                 </div>
              </div>
              <div class="flex items-center gap-3 shrink-0">
                 <button routerLink="../pending" class="size-9 rounded-lg bg-white border border-surface-200 text-surface-500 hover:text-primary-600 hover:border-primary-200 flex items-center justify-center transition-all shadow-sm active:scale-95">
                    <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                 </button>
              </div>
            </div>
            
            <div *ngIf="pendingCount() === 0" class="py-20 text-center bg-surface-50 rounded-2xl border-2 border-dashed border-surface-200">
               <div class="size-16 bg-white text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-emerald-100">
                 <svg class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7" /></svg>
               </div>
               <h3 class="text-xl font-medium text-surface-900">Review Queue Clear</h3>
               <p class="text-sm text-surface-500 mt-2 font-medium">Excellent work! All pending submissions have been reviewed.</p>
            </div>
          </div>
        </app-card>

        <!-- Insights -->
        <app-card class="bg-surface-50 border-dashed border-2 border-surface-200 shadow-none rounded-2xl">
           <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-8 px-1">Service Health Metrics</h3>
           <div class="space-y-8">
              <div class="flex items-center gap-4">
                 <div class="size-2 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]"></div>
                 <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-center text-[10px] font-medium  tracking-wide mb-2">
                      <span class="text-surface-700">Approval Velocity</span>
                      <span class="text-primary-600">+14% INC</span>
                    </div>
                    <div class="h-1.5 bg-surface-200 rounded-full overflow-hidden"><div class="h-full bg-primary-500 rounded-full" style="width: 78%"></div></div>
                 </div>
              </div>

              <div class="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch gap-4">
                 <div class="flex-1 p-4 bg-white rounded-xl shadow-sm border border-surface-100">
                    <p class="text-[9px] font-medium text-surface-400  tracking-wide leading-none mb-2">First Pass Rate</p>
                    <p class="text-2xl font-medium text-surface-900">92%</p>
                 </div>
                 <div class="flex-1 p-4 bg-white rounded-xl shadow-sm border border-surface-100">
                    <p class="text-[9px] font-medium text-surface-400  tracking-wide leading-none mb-2">Team Load</p>
                    <p class="text-2xl font-medium text-amber-500">Normal</p>
                 </div>
              </div>
              
              <div class="p-6 bg-surface-900 rounded-2xl text-white relative overflow-hidden group shadow-xl">
                 <div class="relative z-10">
                   <p class="text-[10px] text-primary-400 font-medium mb-4  tracking-wide">Protocol Tip</p>
                   <p class="text-sm leading-relaxed font-medium text-surface-300">Use the <span class="text-white font-medium underline decoration-primary-500 underline-offset-4 cursor-pointer">Bulk Review</span> feature to approve routine technical logs 40% faster.</p>
                 </div>
                 <div class="absolute -right-4 -bottom-4 size-24 bg-white/5 rotate-12 transition-transform group-hover:scale-150 group-hover:rotate-45">
                    <svg class="size-full opacity-20" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 11-2 0 1 1 0 012 0zM8 16v-1a1 1 0 10-2 0v1a1 1 0 102 0zm6.657-1.414a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM16 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1z" /></svg>
                 </div>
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
export class ManagerDashboardComponent {
  private ticketService = inject(TicketService);

  pendingItems = computed(() => this.ticketService.getPendingApprovals()());
  pendingCount = computed(() => this.pendingItems().length);
}



