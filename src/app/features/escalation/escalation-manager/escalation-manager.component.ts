import { Component, inject, computed, ViewChild, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TableComponent, Column } from '../../../shared/ui/table/table.component';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { TicketService, Ticket } from '../../../core/services/ticket.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';

@Component({
  selector: 'app-escalation-manager',
  standalone: true,
  imports: [CommonModule, TableComponent, ToastComponent],
  template: `
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">
          <app-toast></app-toast>

          <!-- PAGE HEADER -->
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h1 class="text-[22px] font-medium text-surface-900 tracking-wide" style="letter-spacing:-0.01em;">Escalation Control Center</h1>
              <p class="text-[12px] text-surface-400 mt-0.5">Response & Resolution monitoring</p>
            </div>
            <button (click)="refresh()" class="h-8 px-4 bg-white border border-surface-200 hover:bg-surface-50 text-[10px] font-medium  tracking-wide rounded-xl transition-all flex items-center justify-center gap-2">
              <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" stroke-linecap="round" stroke-linejoin="round"/></svg>
              Sync Data
            </button>
          </div>

      <!-- Compact Stats Matrix -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div class="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
          <p class="text-[13px] font-medium text-gray-500 tracking-wide mb-2">Response Breaches</p>
          <p class="text-[26px] font-medium text-gray-900 leading-none">{{stats().responseBreaches}}</p>
        </div>
        <div class="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
          <p class="text-[13px] font-medium text-gray-500 tracking-wide mb-2">Resolution Breaches</p>
          <p class="text-[26px] font-medium text-gray-900 leading-none">{{stats().resolutionBreaches}}</p>
        </div>
        <div class="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
          <p class="text-[13px] font-medium text-gray-500 tracking-wide mb-2">L2 Escalations</p>
          <p class="text-[26px] font-medium text-gray-900 leading-none">{{stats().l2}}</p>
        </div>
        <div class="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
          <p class="text-[13px] font-medium text-gray-500 tracking-wide mb-2">SLA Health Index</p>
          <p class="text-[26px] font-medium text-gray-900 leading-none">{{stats().healthIndex}}%</p>
        </div>
      </div>
      <div class="bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden flex flex-col">
        <div class="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 p-5 border-b border-surface-50">
            <div class="flex flex-col sm:flex-row sm:items-center gap-4 w-full lg:w-auto">
                <h2 class="text-xs font-medium text-surface-400  tracking-wide flex items-center gap-3">
                   <div class="size-1.5 rounded-full bg-surface-400"></div> Workflow Monitoring
                </h2>
                <div class="flex bg-white p-1 rounded-lg border border-surface-200 w-full sm:w-auto">
                    <button 
                        (click)="viewMode.set('breaches')"
                        [class]="viewMode() === 'breaches' ? 'bg-surface-50 text-surface-900 shadow-sm' : 'text-surface-400 hover:text-surface-600'"
                        class="flex-1 sm:flex-none px-4 py-1.5 text-[10px] font-medium  tracking-wide rounded-md transition-all">
                        Active Breaches
                    </button>
                    <button 
                        (click)="viewMode.set('all')"
                        [class]="viewMode() === 'all' ? 'bg-surface-50 text-surface-900 shadow-sm' : 'text-surface-400 hover:text-surface-600'"
                        class="flex-1 sm:flex-none px-4 py-1.5 text-[10px] font-medium  tracking-wide rounded-md transition-all">
                        All Records
                    </button>
                </div>
            </div>
            <div class="flex items-center gap-2 w-full sm:w-auto">
                <button (click)="downloadReport()" class="flex-1 sm:flex-none h-8 px-3 bg-white border border-surface-200 hover:bg-surface-50 text-[10px] font-medium  tracking-wide rounded-lg transition-all">Report</button>
                <button (click)="acknowledgeAll()" class="flex-1 sm:flex-none h-8 px-3 bg-white border border-surface-200 hover:bg-surface-50 text-surface-900 text-[10px] font-medium  tracking-wide rounded-lg transition-all">Acknowledge All</button>
            </div>
        </div>
        <div class="w-full overflow-x-auto custom-scrollbar">
            <app-table 
              [data]="filteredTickets()" 
              [columns]="columns" 
              (rowClick)="onRowClick($event)">
            </app-table>
        </div>
      </div>
        </div>
      </div>
    </div>
  `
})
export class EscalationManagerComponent implements OnInit {
  private ticketService = inject(TicketService);
  private toast = inject(ToastService);
  private router = inject(Router);

  @ViewChild(TableComponent) table!: TableComponent;

  viewMode = signal<'breaches' | 'all'>('breaches');

  ngOnInit() {
    this.ticketService.fetchTickets().subscribe();
    this.ticketService.fetchStats().subscribe();
  }

  columns: Column[] = [
    { key: 'id', label: 'ID', type: 'text', flex: '0 0 80px' },
    { key: 'subject', label: 'Issue', type: 'text', flex: '2' },
    { key: 'assigneeName', label: 'Owner', type: 'text', flex: '1.2' },
    { key: 'employee', label: 'Employee', type: 'text', flex: '1.2' },
    { key: 'priority', label: 'Priority', type: 'badge', flex: '0 0 100px' },
    { key: 'slaStatus', label: 'Alert Type', type: 'badge', flex: '0 0 150px' },
    { key: 'remediation', label: 'Remediation', type: 'badge', flex: '0 0 130px' },
    { key: 'deadline', label: 'Resolution Due', type: 'date', flex: '0 0 120px' },
    { key: 'escalationLevel', label: 'Level', type: 'badge', flex: '0 0 100px' }
  ];

  filteredTickets = computed(() => {
    const mode = this.viewMode();
    const tickets = this.ticketService.tickets();

    const baseFiltered = mode === 'breaches'
      ? tickets.filter(t => (t.escalationLevel && t.escalationLevel > 0) || t.slaStatus === 'Overdue' || t.slaStatus === 'Escalated' || t.slaStatus === 'Monitoring')
      : tickets;


    return baseFiltered.map(t => ({
      ...t,
      priority: t.priority,
      escalationLevel: t.escalationLevel === 1 ? 'L1 BREACH' : t.escalationLevel === 2 ? 'L2 BREACH' : 'NONE',
      remediation: (t.status === 'Approved' || t.status === 'Rejected') ? 'RESOLVED' : (t.acknowledgedAt ? 'ACKNOWLEDGED' : 'PENDING')
    }));
  });

  stats = computed(() => {
    const tickets = this.ticketService.tickets();
    const total = tickets.length;
    const responseBreaches = tickets.filter(t => t.escalationLevel === 1).length;
    const resolutionBreaches = tickets.filter(t => t.escalationLevel === 2).length;
    const l2 = tickets.filter(t => t.escalationLevel === 2).length;


    return {
      responseBreaches,
      resolutionBreaches,
      l2,
      healthIndex: total ? Math.round(((total - (responseBreaches + resolutionBreaches)) / total) * 100) : 100
    };
  });

  onRowClick(row: any) {
    this.router.navigate(['/escalations', row.id]);
  }

  downloadReport() {
    if (this.table) {
      this.table.exportToPDF();
      this.toast.show('Escalation report generated successfully', 'success');
    }
  }



  acknowledgeAll() {
    this.ticketService.acknowledgeAll().subscribe({
      next: () => {
        this.toast.show('All active breaches have been acknowledged', 'success');
      },
      error: () => this.toast.show('Failed to acknowledge breaches', 'error')
    });
  }

  refresh() {
    this.ticketService.fetchTickets().subscribe({
      next: () => this.toast.show('SLA data synchronized with server', 'success'),
      error: () => this.toast.show('Sync failed', 'error')
    });
  }
}



