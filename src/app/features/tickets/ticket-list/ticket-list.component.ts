import { Component, inject, computed, Input, OnInit, signal, Output, EventEmitter } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { NavService } from '../../../core/services/nav.service';
import { TicketService, Ticket } from '../../../core/services/ticket.service';
import { UserRole } from '../../../core/models/navigation.model';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
        
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-1">
          <div>
             <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight" style="letter-spacing:-0.02em;">Support Requests</h1>
             <p class="text-[0.9em] text-surface-500 font-medium tracking-tight" style="letter-spacing:-0.02em;">Service Management</p>
          </div>
          
          <div class="flex flex-wrap items-center gap-3 bg-white p-2 rounded-xl border border-surface-100 shadow-sm">
            <!-- Search -->
            <div class="relative min-w-[180px]">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400">
                <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </span>
              <input type="text" placeholder="SEARCH TICKETS..." [(ngModel)]="searchQuery" (input)="onSearch()" class="w-full h-9 bg-surface-50/50 border border-surface-200 rounded-xl pl-9 pr-4 text-[10px] font-medium  tracking-wide focus:ring-2 focus:ring-primary-500/20 focus:bg-white focus:outline-none transition-all placeholder:text-surface-400" />
            </div>

            <button (click)="exportData()" class="px-3 py-2 bg-surface-50 text-surface-600 rounded-xl border border-surface-200 hover:bg-white hover:border-primary-500 hover:text-primary-600 transition-all text-[10px] font-medium  tracking-tight shadow-sm flex items-center gap-1.5">
              <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              Export
            </button>

            <button (click)="openAddModal()" class="px-4 py-2 bg-primary-600 text-white rounded-xl text-[10px] font-medium  transition-all duration-200 shadow-sm hover:shadow-md hover:brightness-105 active:scale-[0.98] flex items-center gap-1.5">
              <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M12 4v16m8-8H4" /></svg>
              Create Ticket
            </button>
          </div>
        </div>

        <!-- Quick Filters -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          <button *ngFor="let filter of quickFilters" 
            (click)="activeFilter.set(filter.id); loadData()"
            [class]="activeFilter() === filter.id 
              ? 'px-3 py-1.5 bg-primary-600 text-white font-medium rounded-xl text-[10px]  tracking-wider shadow-sm hover:bg-primary-700 transition-all cursor-pointer flex items-center gap-1' 
              : 'px-3 py-1.5 bg-white border border-surface-200 text-surface-500 font-medium rounded-xl text-[10px]  tracking-wider hover:text-surface-900 hover:bg-surface-50 hover:border-surface-300 transition-all cursor-pointer flex items-center gap-1'">
            <span>{{filter.label}}</span>
            <span [class]="activeFilter() === filter.id ? 'bg-white/20' : 'bg-surface-100'" class="px-1.5 py-0.5 rounded text-[9px] tabular-nums ml-1">{{filter.count()}}</span>
          </button>
        </div>

        <!-- Table Section -->
        <div>
          <app-table 
            [data]="tickets()" 
            [columns]="columns" 
            [actions]="[]"
            [rowDensity]="'compact'"
            (rowClick)="handleRowClick($event)">
          </app-table>
          
          <!-- Empty State -->
          <div *ngIf="!tickets().length" class="p-20 flex flex-col items-center justify-center text-center space-y-4">
            <div class="size-16 rounded-xl bg-surface-50 flex items-center justify-center text-surface-300">
              <svg class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <div class="space-y-1">
              <h3 class="text-sm font-medium text-surface-900  tracking-tight">No active requests found</h3>
              <p class="text-xs text-surface-500 max-w-[280px]">Refine your search parameters or create a new support ticket to begin.</p>
            </div>
          </div>
        </div>
    </div>
  `
})
export class TicketListComponent implements OnInit {
  private ticketService = inject(TicketService);
  private navService = inject(NavService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  @Input() isInsideWorkflow = false;
  @Input() userRole: UserRole = 'company';
  @Output() tabChange = new EventEmitter<UserRole>();

  searchQuery = '';
  activeFilter = signal<string>('all');

  // Stats integration
  stats = this.ticketService.stats;

  quickFilters = [
    {
      id: 'all', label: 'All Tickets', count: computed(() => {
        const s = this.stats();
        if (!s) return 0;
        return Number(s.pending) + Number(s.assigned) + Number(s.under_review) + Number(s.resolved);
      })
    },
    { id: 'Pending', label: 'Pending', count: computed(() => this.stats()?.pending || 0) },
    { id: 'Assigned', label: 'Assigned', count: computed(() => this.stats()?.assigned || 0) },
    { id: 'Under Review', label: 'In Review', count: computed(() => this.stats()?.under_review || 0) }
  ];

  columns: any[] = [
    { key: 'id', label: 'Ticket ID', type: 'text', flex: '0 0 90px', class: 'font-mono text-[10px]' },
    { key: 'subject', label: 'Issue Subject', type: 'text', flex: '2', class: 'text-xs font-medium text-[12px]' },
    { key: 'priority', label: 'Priority', type: 'badge', flex: '0 0 100px' },
    { key: 'slaStatus', label: 'SLA Status', type: 'badge', flex: '0 0 120px' },
    { key: 'status', label: 'Ticket Status', type: 'badge', flex: '0 0 130px' },
    { key: 'assigneeName', label: 'Technician', type: 'text', flex: '1', class: 'text-[10px]' },
    { key: 'deadline', label: 'Deadline', type: 'date', flex: '0 0 130px', class: 'text-[10px]' }
  ];

  // Data fetching with Angular Signals
  tickets = computed(() => {
    return this.ticketService.tickets();
  });

  ngOnInit() {
    this.loadData();
    this.route.queryParams.subscribe(params => {
      if (params['tab']) {
        this.activeFilter.set(params['tab']);
        this.loadData();
      }
    });
  }

  loadData() {
    this.ticketService.fetchTickets({
      status: this.activeFilter() === 'all' ? undefined : this.activeFilter(),
      search: this.searchQuery,
      page: 1,
      limit: 50
    }).subscribe();
    this.ticketService.fetchStats().subscribe();
  }

  onSearch() {
    this.loadData();
  }

  exportData() {
    // Check for empty data before exporting
    const currentTickets = this.tickets();
    if (!currentTickets || currentTickets.length === 0) {
      this.toast.show('No ticket records available', 'info');
      return;
    }

    // Generate CSV from local ticket data
    const headers = ['Ticket ID', 'Subject', 'Priority', 'Status', 'SLA Status', 'Technician', 'Created'];
    const rows = currentTickets.map(t => [
      t.id, t.subject, t.priority, t.status, t.slaStatus || '', t.assigneeName || '', t.created
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tickets-export-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    this.toast.show('Support report generated successfully', 'success');
  }

  handleRowClick(row: Ticket) {
    const queryParams = this.isInsideWorkflow ? { returnUrl: '/workflow/dashboard' } : {};
    this.router.navigate(['/tickets', row.id], { queryParams });
  }

  openAddModal() {
    this.router.navigate(['/tickets/new']);
  }
}
