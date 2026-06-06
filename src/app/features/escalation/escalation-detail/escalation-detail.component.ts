import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TicketService, Ticket } from '../../../core/services/ticket.service';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';

@Component({
  selector: 'app-escalation-detail',
  standalone: true,
  imports: [CommonModule, ToastComponent],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;" *ngIf="ticket">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- PAGE HEADER -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-4">
              <button (click)="goBack()" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all active:scale-95 shrink-0">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 bg-white text-surface-700 text-[10px] font-medium  tracking-wider rounded-md border border-surface-200">Escalation Protocol</span>
                  <span class="text-xs text-surface-400 font-medium  tracking-wide">ID: {{ticket.id}}</span>
                </div>
                <h1 class="text-[22px] font-medium text-surface-900 mt-0.5" style="">Investigation</h1>
              </div>
            </div>

            <div *ngIf="ticket" class="flex items-center gap-3">
              <button (click)="goBack()" class="px-4 py-2 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  tracking-wide text-surface-900 hover:bg-surface-50 transition-all">
                Registry
              </button>
              <button
                *ngIf="!ticket.acknowledgedAt"
                (click)="acknowledgeTicket()"
                class="px-4 py-2 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  tracking-wide text-surface-900 hover:bg-surface-50 transition-all flex items-center gap-2">
                <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Acknowledge
              </button>
              <div *ngIf="ticket.acknowledgedAt" class="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white border border-surface-200">
                <div class="size-6 rounded-lg bg-white text-surface-900 border border-surface-200 flex items-center justify-center shadow-sm shrink-0">
                  <svg class="size-3.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" /></svg>
                </div>
                <div class="flex flex-col">
                  <span class="text-[9px] font-medium  tracking-wide text-surface-600">Verified</span>
                  <span class="text-[10px] font-medium text-surface-900 leading-none">{{ticket.acknowledgedAt | date:'short'}}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Alert Banner -->
          <div class="bg-white rounded-xl p-5 sm:p-6 border border-surface-200 shadow-sm">
            <div class="flex flex-col md:flex-row items-start md:items-center gap-4 sm:gap-6">
              <div class="size-10 sm:size-12 rounded-xl bg-white border border-surface-200 flex items-center justify-center shadow-sm shrink-0">
                <svg class="size-5 sm:size-6 text-surface-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div class="flex-1 space-y-1">
                <h2 class="text-xs font-medium  tracking-wide text-surface-400">SLA Breach Criticality</h2>
                <p class="text-[12px] font-medium leading-relaxed text-surface-600">
                  This protocol node has escalated to <span class="text-surface-900 font-medium">{{getEscalationLevelText(ticket.escalationLevel)}}</span> requiring immediate administrative intervention.
                </p>
              </div>
              <div class="w-full md:w-auto text-center md:text-right p-3 sm:p-4 bg-white rounded-xl border border-surface-200">
                <div class="text-[9px] font-medium text-surface-400  tracking-wide mb-1 leading-none">Security Level</div>
                <div class="text-2xl sm:text-3xl font-medium tracking-tighter text-surface-900 tabular-nums">L0{{ticket.escalationLevel}}</div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <!-- Main Context Hub -->
            <div class="lg:col-span-8 space-y-6">
              <div class="bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden">
                <div class="bg-surface-50 px-5 sm:px-6 py-4 flex items-center justify-between border-b border-surface-100">
                  <h3 class="text-xs font-medium text-surface-400  tracking-wide flex items-center gap-3">
                     <div class="size-1.5 rounded-full bg-surface-400"></div> Case Manifest Payload
                  </h3>
                  <div class="px-3 py-1 rounded-lg font-medium text-[9px]  tracking-wide border border-surface-200 bg-white text-surface-900">
                     {{ticket.priority}}
                  </div>
                </div>

                <div class="p-5 sm:p-6 space-y-6">
                  <div class="space-y-1 bg-surface-50 p-4 rounded-xl border border-surface-200">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide">UID: {{ticket.id}}</span>
                    <h2 class="text-lg sm:text-xl font-medium text-surface-900 tracking-tight  leading-none">{{ticket.subject}}</h2>
                  </div>

                  <div class="space-y-3">
                    <div class="text-[10px] font-medium text-surface-400  tracking-wide flex items-center gap-2">
                       <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M4 6h16M4 12h16M4 18h7" /></svg>
                       Technical Description Trace
                    </div>
                    <div class="bg-surface-50 rounded-xl p-4 sm:p-5 border border-surface-200">
                      <p class="text-[12px] font-medium leading-relaxed italic opacity-80 break-words">"{{ticket.description}}"</p>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-surface-100">
                    <div class="space-y-4">
                      <div class="space-y-1">
                        <p class="text-[10px] font-medium text-surface-400  tracking-wide">Network Division</p>
                        <p class="text-sm font-medium text-surface-900 tracking-tight">{{ticket.companyName}}</p>
                      </div>
                      <div class="space-y-1">
                        <p class="text-[10px] font-medium text-surface-400  tracking-wide">Digital Handle</p>
                        <p class="text-sm font-medium text-surface-600 tracking-tight font-mono break-all">{{ticket.emailId}}</p>
                      </div>
                    </div>
                    <div class="space-y-4">
                      <div class="space-y-1">
                        <p class="text-[10px] font-medium text-surface-400  tracking-wide">Authorized Personnel</p>
                        <p class="text-sm font-medium text-surface-900 tracking-tight">{{ticket.requester}}</p>
                      </div>
                      <div class="space-y-1">
                        <p class="text-[10px] font-medium text-surface-400  tracking-wide">Telcom Protocol</p>
                        <p class="text-sm font-medium text-surface-900 tracking-tight">{{ticket.mobileNumber}}</p>
                      </div>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-surface-100">
                    <div class="space-y-3">                        <p class="text-[10px] font-medium text-surface-400  tracking-wide">System Admin Node</p>
                      <div class="flex items-center gap-3">
                        <div class="size-8 rounded-lg bg-white border border-surface-200 flex items-center justify-center text-[11px] font-medium text-surface-900 shadow-sm shrink-0">{{getInitials(ticket.assigneeName)}}</div>
                        <span class="text-xs font-medium text-surface-900  tracking-tight truncate">{{ticket.assigneeName}}</span>
                      </div>
                    </div>
                    <div class="space-y-3">                        <p class="text-[10px] font-medium text-surface-400  tracking-wide">Field Personnel Node</p>
                      <div class="flex items-center gap-3">
                        <div class="size-8 rounded-lg bg-white border border-surface-200 flex items-center justify-center text-[11px] font-medium text-surface-900 shadow-sm shrink-0">{{getInitials(ticket.employee)}}</div>
                        <span class="text-xs font-medium text-surface-900  tracking-tight truncate">{{ticket.employee || 'UNASSIGNED'}}</span>
                      </div>
                    </div>
                  </div>

                  <div class="pt-6 border-t border-surface-100 flex flex-wrap items-center justify-between gap-4">
                    <div class="space-y-2">
                      <p class="text-[10px] font-medium text-surface-400  tracking-wide">Live Protocol State</p>
                      <div class="inline-flex px-4 py-1.5 rounded-full text-[10px] font-medium  tracking-wide border" [class]="getStatusClass(ticket.status)">
                        {{ticket.status}}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Activity Ledger Flow -->
              <div class="bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden mt-6">
                <div class="bg-white px-5 sm:px-6 py-4 flex items-center justify-between border-b border-surface-100">
                  <h3 class="text-xs font-medium text-surface-400  tracking-wide flex items-center gap-3">
                     <div class="size-1.5 rounded-full bg-surface-300"></div> Temporal History Ledger
                  </h3>
                </div>
                <div class="p-5 sm:p-6 overflow-hidden">
                  <div class="space-y-8 relative ml-3 sm:ml-6 pl-6 border-l-2 border-surface-100 py-2">
                    <div *ngFor="let event of ticket.timeline; let last = last" class="relative group/event">
                      <div class="absolute -left-[33px] top-1 size-3.5 sm:size-4 rounded-full border-2 border-white shadow-sm" 
                           [class.bg-white]="last"
                           [class.bg-surface-200]="!last"></div>
                      <div class="flex flex-col space-y-1">
                        <span class="text-xs font-medium text-surface-900  tracking-tight group-hover:text-surface-600 transition-colors leading-none break-words">{{event.event}}</span>
                        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] font-medium text-surface-400  tracking-wide">
                          <span class="text-surface-500">{{event.timestamp | date:'shortTime'}}</span>
                          <span>{{event.timestamp | date:'longDate'}}</span>
                          <span class="text-surface-400">{{event.user}}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Dynamic Delta Column -->
            <div class="lg:col-span-4 space-y-6">
              <!-- SLA Delta Card -->
              <div class="bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden">
                <div class="bg-surface-50 px-5 sm:px-6 py-4 border-b border-surface-100">
                  <h3 class="text-xs font-medium text-surface-400  tracking-wide">Time Limit Dynamics</h3>
                </div>
                <div class="p-5 sm:p-6 space-y-4">
                  <!-- Response Delta -->
                  <div class="bg-white rounded-xl p-4 border border-surface-200">
                    <div class="text-[10px] font-medium text-surface-400  tracking-wide mb-3 flex justify-between items-center">
                       Resp Due Limit
                       <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div class="text-xl font-medium tracking-tight mb-2 tabular-nums" [class.text-rose-600]="isOverdue(ticket.responseSlaTime)">
                      {{ticket.responseSlaTime | date:'shortTime'}}
                    </div>
                    <div class="text-[10px] font-medium  tracking-wide px-2 py-0.5 bg-white border border-surface-200 rounded text-surface-600 inline-block">
                      {{getRemainingTime(ticket.responseSlaTime)}}
                    </div>
                  </div>

                  <!-- Resolution Delta -->
                  <div class="bg-white rounded-xl p-4 border border-surface-200">
                    <div class="text-[10px] font-medium text-surface-400  tracking-wide mb-3 flex justify-between items-center">
                       Resol Due Limit
                       <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div class="text-xl font-medium tracking-tight mb-2 tabular-nums" [class.text-orange-600]="isOverdue(ticket.resolutionSlaTime)">
                      {{ticket.resolutionSlaTime | date:'shortTime'}}
                    </div>
                    <div class="text-[10px] font-medium  tracking-wide px-2 py-0.5 bg-white border border-surface-200 rounded text-surface-600 inline-block">
                      {{getRemainingTime(ticket.resolutionSlaTime)}}
                    </div>
                  </div>

                  <!-- Protocol Vector Status -->
                  <div class="pt-4 border-t border-surface-100">
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-3">Protocol Status Vector</p>
                    <div class="w-full py-2 rounded-lg font-medium text-[10px]  tracking-[0.1em] flex items-center justify-center border bg-white border-surface-200 text-surface-900">
                      {{ticket.slaStatus}}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Statistical Overview -->
              <div class="bg-white rounded-xl border border-surface-200 p-5 sm:p-6 shadow-sm space-y-6">
                <h3 class="text-xs font-medium text-surface-400  tracking-wide flex items-center gap-2">
                  <div class="size-1.5 rounded-full bg-surface-400"></div> Quick Metrics
                </h3>
                <div class="space-y-4">
                  <div class="flex items-center justify-between group/qitem gap-4">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide shrink-0">Birth Date</span>
                    <span class="text-[10px] font-medium text-surface-900  tracking-tight text-right">{{ticket.created | date:'mediumDate'}}</span>
                  </div>
                  <div class="flex items-center justify-between group/qitem gap-4">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide shrink-0">Heat Level</span>
                    <span class="text-[10px] font-medium text-surface-900  tracking-tight px-2 py-0.5 bg-white rounded-lg border border-surface-200 text-right" [class.text-rose-500]="ticket.priority === 'Critical'">{{ticket.priority}}</span>
                  </div>
                  <div class="flex items-center justify-between group/qitem gap-4">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide shrink-0">Phase State</span>
                    <span class="text-[10px] font-medium text-surface-900 tracking-tight  text-right">L{{ticket.escalationLevel}} REACHED</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Signal Hub -->
    <div *ngIf="!ticket" class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="flex flex-col items-center justify-center min-h-[70vh]">
          <div class="size-16 rounded-full border-4 border-surface-100 border-t-surface-900 animate-spin"></div>
          <p class="mt-6 text-surface-400 font-medium text-sm  tracking-wide">Initializing Trace...</p>
        </div>
      </div>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class EscalationDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private ticketService = inject(TicketService);
  private toast = inject(ToastService);

  ticket: Ticket | null = null;

  ngOnInit() {
    const ticketId = this.route.snapshot.paramMap.get('id');
    if (ticketId) {
      this.loadTicket(ticketId);
    }
  }

  loadTicket(id: string) {
    const tickets = this.ticketService.tickets();
    this.ticket = tickets.find(t => t.id === id) || null;

    if (!this.ticket) {
      this.toast.show('Ticket not found', 'error');
      this.goBack();
    }
  }

  acknowledgeTicket() {
    const ticket = this.ticket;
    if (ticket) {
      this.ticketService.acknowledgeTicket(ticket.id).subscribe(() => {
        this.toast.show(`Breach ${ticket.id} acknowledged successfully. Redirecting to workflow...`, 'success');
        setTimeout(() => {
          this.router.navigate(['/tickets'], { queryParams: { tab: 'escalated' } });
        }, 1000);
      });
    }
  }

  goBack() {
    this.router.navigate(['/escalations']);
  }

  getEscalationLevelText(level?: number): string {
    if (level === 2) return 'Level 2 (Resolution Breach)';
    if (level === 1) return 'Level 1 (Response Breach)';
    return 'No Escalation';
  }

  getInitials(name?: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  getPriorityClass(priority?: string): string {
    switch (priority) {
      case 'Critical': return 'bg-white text-white';
      case 'High': return 'bg-white text-white';
      case 'Medium': return 'bg-white text-white';
      case 'Low': return 'bg-white text-white';
      default: return 'bg-surface-200 text-surface-700';
    }
  }

  getStatusClass(status?: string): string {
    switch (status) {
      case 'Pending': return 'bg-white text-amber-700 border border-surface-200';
      case 'Assigned': return 'bg-white text-blue-700 border border-surface-200';
      case 'Under Review': return 'bg-white text-purple-700 border border-surface-200';
      case 'Approved': return 'bg-white text-emerald-700 border border-surface-200';
      case 'Rejected': return 'bg-white text-rose-700 border border-surface-200';
      default: return 'bg-surface-100 text-surface-600 border border-surface-200';
    }
  }

  getSlaStatusClass(status?: string): string {
    switch (status) {
      case 'On Time': return 'bg-white text-white';
      case 'Near Due': return 'bg-white text-white';
      case 'Overdue': return 'bg-white text-white';
      case 'Escalated': return 'bg-surface-900 text-white';
      case 'Monitoring': return 'bg-sky-500 text-white';
      case 'Acknowledged': return 'bg-white text-white';
      case 'Resolved': return 'bg-white text-white';
      default: return 'bg-surface-200 text-surface-700';
    }
  }

  isOverdue(time: any): boolean {
    if (!time) return false;
    return new Date(time).getTime() < new Date().getTime();
  }

  getRemainingTime(time: any): string {
    if (!time) return '-';
    const due = new Date(time).getTime();
    const now = new Date().getTime();
    const diff = due - now;
    if (diff < 0) return 'BREACHED';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m left`;
  }
}
