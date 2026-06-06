import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableComponent, Column } from '../../../../shared/ui/table/table.component';
import { TicketService } from '../../../../core/services/ticket.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, TableComponent],
  template: `
    <div class="min-h-screen bg-surface-50 p-4 md:p-8 lg:p-12 animate-in fade-in duration-700">
      <div class="w-full max-w-[1400px] mx-auto space-y-10">

        
        <!-- Premium Section Header -->
        <header class="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8 bg-white p-6 sm:p-8 rounded-2xl border border-surface-200 shadow-sm relative overflow-hidden">
          <div class="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
             <svg class="size-64" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM17 12l-4-4v3H7v2h6v3z"/></svg>
          </div>
          
          <div class="space-y-4 relative z-10 max-w-2xl">
            <div class="flex flex-wrap items-center gap-3">
              <span class="px-2.5 py-1 bg-primary-50 text-primary-600 rounded-lg text-[10px] font-medium  tracking-[0.2em] border border-primary-100 shadow-sm">Execution Hub</span>
              <div class="h-4 w-px bg-surface-200 hidden sm:block"></div>
              <span class="text-surface-400 text-[10px] font-medium  tracking-[0.2em]">Active Dispatch Protocol</span>
            </div>
            <h1 class="text-3xl sm:text-4xl lg:text-5xl font-medium text-surface-900 tracking-tight leading-none">Work <span class="text-primary-600">Portfolio</span></h1>
            <p class="text-sm sm:text-base text-surface-500 font-medium border-l-4 border-primary-500/20 pl-6 py-2 mt-6 max-w-xl leading-relaxed">
              Monitor and manage your active technical assignments, SLA windows, and completion protocols with high-fidelity tracking.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 bg-surface-50 p-2 rounded-2xl border border-surface-200 shadow-inner w-full xl:w-auto relative z-10">
             <div class="px-8 py-4 bg-white rounded-xl shadow-sm border border-surface-100 flex-1 sm:flex-none">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mb-2">Total Signals</p>
                <p class="text-2xl font-medium text-surface-900 tracking-tight">{{tasks().length}}</p>
             </div>
             <div class="px-8 py-4 bg-white rounded-xl shadow-sm border border-surface-100 flex-1 sm:flex-none">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mb-2">Queue Status</p>
                <span class="inline-flex items-center gap-2 text-emerald-600 text-[11px] font-medium  tracking-tighter">
                   <span class="size-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                   Optimal
                </span>
             </div>
          </div>
        </header>

        <!-- Main Content Area -->
        <div class="bg-white border border-surface-200 rounded-2xl shadow-xl overflow-hidden p-2 sm:p-4 lg:p-6">
          <div class="overflow-x-auto custom-scrollbar">
            <app-table 
              [data]="tasks()" 
              [columns]="columns"
              (rowClick)="viewTask($event)"
              class="block w-full min-w-[600px] lg:min-w-0">
            </app-table>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="tasks().length === 0" class="py-24 sm:py-32 text-center bg-white border-2 border-dashed border-surface-200 rounded-3xl shadow-sm">
           <div class="size-20 bg-surface-50 rounded-2xl flex items-center justify-center mx-auto mb-8 text-surface-300 border border-surface-100 shadow-inner">
             <svg class="size-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
           </div>
           <h3 class="text-2xl font-medium text-surface-900 tracking-tight">No Active Signals</h3>
           <p class="text-surface-500 font-medium mt-3 max-w-xs mx-auto leading-relaxed">Your execution queue is currently clear. Awaiting new technical assignments.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .animate-in { animation: fadeIn 0.7s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class TaskListComponent {
  private ticketService = inject(TicketService);
  private router = inject(Router);

  tasks = computed(() => this.ticketService.getEmployeeTasks('John Doe')());

  columns: Column[] = [
    { key: 'id', label: 'ID', type: 'text' },
    { key: 'subject', label: 'Operational Objective', type: 'text' },
    { key: 'priority', label: 'Priority', type: 'badge' },
    { key: 'deadline', label: 'Deadline Phase', type: 'date' }
  ];

  viewTask(task: any) {
    this.router.navigate(['/workflow/employee/details']);
  }
}



