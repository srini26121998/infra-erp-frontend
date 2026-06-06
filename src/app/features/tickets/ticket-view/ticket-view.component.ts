import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { TicketService, Ticket, TicketStatus } from '../../../core/services/ticket.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { NavService } from '../../../core/services/nav.service';

@Component({
  selector: 'app-ticket-view',
  standalone: true,
  imports: [CommonModule, ModalComponent, FormsModule, InputComponent, ButtonComponent],
  template: `
    <div class="min-h-screen bg-surface-50/30 p-4 sm:p-6 lg:p-8 font-sans text-surface-900" *ngIf="ticket">
      
      <div class="w-full space-y-5 animate-fade-in">
        
        <!-- Professional Tactical Header -->
        <header class="card flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
          <div class="flex items-center gap-4 w-full md:w-auto">
            <button (click)="goBack()" class="size-8 rounded-xl bg-white border border-surface-200 flex items-center justify-center hover:bg-surface-50 hover:border-surface-300 transition-all text-surface-400 hover:text-primary-600 active:scale-95 shrink-0 cursor-pointer">
              <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>

            <div class="space-y-0.5">
              <div class="flex items-center gap-2">
                <span class="badge badge-green text-[10px]  tracking-wide">
                  Support Request
                </span>
                <p class="text-micro">
                  Ticket ID: #{{ticket.id}}
                </p>
              </div>
              <h1 class="text-lg font-medium tracking-tight text-surface-900 ">
                {{ticket.subject}} Overview
              </h1>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <span [class]="getStatusBadgeClass(ticket.status)" 
                  class="badge px-3 py-1 text-[10px]  tracking-wide border shadow-sm">
              {{ticket.status}} • {{ticket.slaStatus}}
            </span>

            <div class="h-6 w-px bg-surface-100 mx-1 hidden md:block"></div>

            <div class="flex items-center gap-2 w-full sm:w-auto">
              <button *ngIf="ticket.status === 'Pending'" (click)="openAssignModal()" class="btn btn-primary btn-sm flex-1 sm:flex-none h-8 px-4">
                <svg class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M12 4v16m8-8H4" /></svg>
                <span>Assign</span>
              </button>

              <button *ngIf="ticket.status === 'Assigned'" (click)="openSubmitModal()" class="btn btn-primary btn-sm flex-1 sm:flex-none h-8 px-4" style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);">
                <svg class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg>
                <span>Resolve</span>
              </button>

              <button *ngIf="ticket.status === 'Under Review'" (click)="openReviewModal()" class="btn btn-primary btn-sm flex-1 sm:flex-none h-8 px-4" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
                <svg class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                <span>Review</span>
              </button>
            </div>
          </div>
        </header>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          <!-- Main Content -->
          <div class="lg:col-span-8 space-y-4">
            
            <!-- Issue Manifest Card -->
            <div class="card space-y-0">
              <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 pb-6 border-b border-surface-100">
                <div class="space-y-1">
                  <p class="micro-label">Priority</p>
                  <div class="flex items-center gap-2">
                    <div class="size-1.5 rounded-full" [ngClass]="getPriorityColor(ticket.priority)"></div>
                    <p class="text-body-strong ">{{ticket.priority}}</p>
                  </div>
                </div>
                <div class="space-y-1">
                  <p class="micro-label">Created Date</p>
                  <p class="text-body-strong tabular-nums">{{ticket.created | date:'MMM dd, yyyy • HH:mm'}}</p>
                </div>
                <div class="space-y-1">
                  <p class="micro-label">Organization</p>
                  <p class="text-body-strong ">{{ticket.companyName || 'MK WEB TECH'}}</p>
                </div>
                <div class="space-y-1">
                  <p class="micro-label">Technician</p>
                  <p class="text-body-strong  text-primary-600">{{ticket.assigneeName || 'UNASSIGNED'}}</p>
                </div>
              </div>

              <div class="pt-6 space-y-4">
                <div class="flex items-center gap-2">
                  <div class="h-4 w-1 bg-primary-500 rounded-full"></div>
                  <h3 class="micro-label">Problem Description</h3>
                </div>
                <div class="bg-surface-50/50 p-4 rounded-xl border border-surface-100 shadow-inner">
                  <p class="text-body leading-relaxed whitespace-pre-wrap">{{ticket.description}}</p>
                </div>
              </div>
            </div>

            <!-- Resolution Manifest -->
            <div class="bg-white border border-surface-200 rounded-xl p-6 shadow-sm relative overflow-hidden" *ngIf="ticket.submissionText">
              <div class="absolute top-0 right-0 p-3 opacity-10">
                <svg class="size-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="1"/></svg>
              </div>

              <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-4 flex items-center gap-2">
                <div class="size-1.5 rounded-full bg-primary-500 shadow-sm animate-pulse"></div>
                Resolution Details
              </h3>
              
              <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div class="md:col-span-7 space-y-4">
                  <div class="p-5 bg-white rounded-xl border border-surface-200 shadow-sm">
                    <p class="text-xs font-medium text-surface-900 leading-relaxed">"{{ticket.submissionText}}"</p>
                  </div>
                  <div class="flex items-center gap-4 px-1">
                    <div class="size-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center border border-primary-100 shadow-sm">
                      <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <div>
                      <p class="text-[10px] font-medium text-surface-950  tracking-tight">Resolution Complete</p>
                      <p class="text-[9px] text-surface-400 font-medium  tracking-wide">Record ID: {{ticket.id}}-RESOLVED</p>
                    </div>
                  </div>

                  <!-- Hardware & Resource Details -->
                  <div *ngIf="ticket.hardwareModel || ticket.hardwareCharges || ticket.timeElapsed" class="mt-4 p-4 bg-surface-50 rounded-xl border border-surface-100 shadow-inner">
                    <h4 class="text-[10px] font-medium text-surface-500 tracking-wide mb-3 flex items-center gap-2">
                      <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      Hardware & Resource Details
                    </h4>
                    <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <div *ngIf="ticket.hardwareModel">
                        <p class="micro-label mb-1">Model Name</p>
                        <p class="text-[11px] font-medium text-surface-900">{{ticket.hardwareModel}}</p>
                      </div>
                      <div *ngIf="ticket.hardwareCharges">
                        <p class="micro-label mb-1">Charges</p>
                        <p class="text-[11px] font-medium text-surface-900">{{ticket.hardwareCharges}}</p>
                      </div>
                      <div *ngIf="ticket.timeElapsed">
                        <p class="micro-label mb-1">Time Elapsed</p>
                        <p class="text-[11px] font-medium text-surface-900">{{ticket.timeElapsed}}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="md:col-span-5 aspect-[4/3] bg-surface-50 rounded-xl border border-surface-100 flex flex-col items-center justify-center overflow-hidden p-0 text-center relative shadow-inner">
                  <ng-container *ngIf="ticket.submissionScreenshot && !imageError; else noScreenshot">
                    <img [src]="ticket.submissionScreenshot" alt="Resolution Evidence" class="w-full h-full object-cover" (error)="imageError = true">
                  </ng-container>
                  <ng-template #noScreenshot>
                    <div class="size-12 rounded-full bg-white border border-surface-200 flex items-center justify-center shadow-sm mb-3">
                      <svg class="size-6 text-surface-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                    </div>
                    <p class="text-[10px] font-mono font-medium text-surface-400 tracking-tight">evidence_capture.png</p>
                  </ng-template>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="lg:col-span-4 space-y-4">
            
            <!-- SLA Status Card -->
            <div class="bg-white border border-surface-200 rounded-xl p-5 shadow-sm relative overflow-hidden group">
              <div class="absolute -right-10 -top-10 size-40 bg-primary-50 rounded-full blur-3xl transition-transform group-hover:scale-125 duration-1000 opacity-50"></div>
              
              <div class="relative z-10 space-y-4">
                <p class="text-[9px] font-medium text-surface-400  tracking-wide">SLA Status Tracking</p>
                
                <div class="flex items-end justify-between">
                  <h3 class="text-2xl font-medium tracking-tighter text-surface-950 leading-none">{{ticket.slaStatus}}</h3>
                  <span class="px-2 py-0.5 bg-surface-50 rounded border border-surface-100 text-[9px] font-medium text-surface-600  tracking-wide">{{ticket.priority}}</span>
                </div>
 
                <div class="space-y-3">
                  <div class="space-y-1.5">
                    <div class="flex justify-between items-center text-[9px] font-medium text-surface-400  tracking-wide px-0.5">
                      <span>SLA Progress</span>
                      <span class="text-primary-600">{{getSlaPercentage(ticket)}}</span>
                    </div>
                    <div class="h-1.5 w-full bg-surface-100 rounded-full overflow-hidden p-0">
                      <div class="h-full bg-primary-500 rounded-full shadow-sm transition-all duration-1000" [style.width]="getSlaPercentage(ticket)"></div>
                    </div>
                  </div>
 
                  <div class="grid grid-cols-2 gap-2">
                    <div class="bg-surface-50/50 p-2.5 rounded-lg border border-surface-100">
                      <p class="text-[8px] font-medium text-surface-400  tracking-wide mb-1">Response Due</p>
                      <p class="text-[10px] font-mono font-medium text-surface-900">{{getRemainingTime(ticket.responseSlaTime)}}</p>
                    </div>
                    <div class="bg-surface-50/50 p-2.5 rounded-lg border border-surface-100">
                      <p class="text-[8px] font-medium text-surface-400  tracking-wide mb-1">Resolution Due</p>
                      <p class="text-[10px] font-mono font-medium text-surface-900">{{getRemainingTime(ticket.resolutionSlaTime)}}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- History Timeline -->
            <div class="bg-white border border-surface-200 rounded-xl p-6 shadow-sm space-y-6">
              <div class="flex items-center gap-3">
                <div class="size-10 rounded-xl bg-surface-50 text-surface-400 flex items-center justify-center border border-surface-100 shadow-sm">
                  <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
                <div>
                  <h3 class="text-[10px] font-medium text-surface-500  tracking-wide leading-none mb-1.5">Activity Log</h3>
                  <p class="text-[9px] font-medium text-surface-400  tracking-wide leading-none opacity-60">History</p>
                </div>
              </div>

              <div class="space-y-6 relative pl-5 border-l-2 ml-2 transition-colors duration-300" [ngClass]="getTimelineLineClass(ticket.status)">
                <div *ngFor="let event of ticket.timeline" class="relative group/time pb-1">
                  <div class="absolute -left-[27px] top-1.5 size-2.5 rounded-full border-2 transition-all shadow-sm group-hover/time:scale-125" [ngClass]="getEventDotClass(event.event)"></div>
                  <p class="text-xs font-medium text-surface-900 tracking-tight leading-tight mb-1">{{event.event}}</p>
                  <div class="flex items-center gap-2">
                    <span class="text-[10px] font-medium text-surface-500  tracking-tight">{{event.user}}</span>
                    <span class="size-1 rounded-full bg-surface-200"></span>
                    <span class="text-[10px] font-mono font-medium text-surface-400">{{event.timestamp | date:'HH:mm'}}</span>
                  </div>
                </div>
                <div *ngIf="!ticket.timeline?.length" class="text-[10px] text-surface-400 font-medium  tracking-wide italic">No activity available</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <app-modal [isOpen]="isAssignModalOpen" title="Assign Technician" (closeEvent)="closeAssignModal()">
      <div class="space-y-4 pt-2">
        <div class="card-sm bg-surface-50/50">
          <p class="micro-label mb-1">Issue Subject</p>
          <p class="text-body-strong leading-tight">{{ticket?.subject}}</p>
        </div>
        
        <div class="form-group">
          <label class="micro-label">Assignee Type</label>
          <select [(ngModel)]="assignment.assigneeType" name="assigneeType" class="input-field h-9 text-[12px] font-medium">
            <option value="company">Company Member</option>
            <option value="contract">Contract Member</option>
          </select>
        </div>

        <div class="form-group">
          <label class="micro-label">Select Assignee</label>
          <select [(ngModel)]="assignment.employee" name="assignee" class="input-field h-9 text-[12px] font-medium">
            <option value="" disabled selected>Choose an engineer...</option>
            <option *ngFor="let emp of employees" [value]="emp.id">{{emp.name}} • {{emp.designation || emp.role}}</option>
          </select>
        </div>
 
        <div class="form-group">
          <label class="micro-label">Resolution Deadline</label>
          <input type="date" [(ngModel)]="assignment.deadline" name="deadline" class="input-field h-9 text-[12px]" />
        </div>
        
      </div>
      <div footer class="flex justify-end gap-2 w-full pt-4 border-t border-surface-100 mt-2">
        <button (click)="closeAssignModal()" class="btn btn-secondary h-8 px-5">Cancel</button>
        <button (click)="confirmAssignment()" class="btn btn-primary h-8 px-5 shadow-sm">Confirm Assignment</button>
      </div>
    </app-modal>

    <app-modal [isOpen]="isSubmitModalOpen" title="Resolution Work" (closeEvent)="closeSubmitModal()">
      <div class="space-y-4 pt-2">
        <div class="form-group">
          <label class="micro-label">Work Performed</label>
          <textarea rows="3" placeholder="Describe the resolution steps..." [(ngModel)]="submission.text" name="workText" class="input-field text-[12px] p-3 resize-none"></textarea>
        </div>
        <div class="form-group">
          <label class="micro-label">Screenshot Attachment</label>
          
          <div *ngIf="!submission.screenshot" class="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-surface-200 border-dashed rounded-xl hover:bg-surface-50 transition-colors cursor-pointer" (click)="fileInput.click()">
            <div class="space-y-1 text-center">
              <svg class="mx-auto h-8 w-8 text-surface-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <div class="flex text-[11px] text-surface-600 justify-center items-center">
                <span class="relative cursor-pointer bg-transparent rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                  <span>Upload a file</span>
                  <input #fileInput type="file" class="sr-only" accept="image/*" (change)="onFileSelected($event)">
                </span>
                <p class="pl-1 mb-0">or drag and drop</p>
              </div>
              <p class="text-[10px] text-surface-500 mt-1">PNG, JPG, GIF up to 5MB</p>
            </div>
          </div>

          <div *ngIf="submission.screenshot" class="mt-2 relative rounded-xl overflow-hidden border border-surface-200 shadow-sm inline-block group">
            <img [src]="submission.screenshot" alt="Preview" class="h-32 w-auto object-cover" />
            <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button (click)="removeScreenshot()" type="button" class="p-2 bg-white/20 hover:bg-white/30 rounded-full text-white backdrop-blur-sm transition-colors cursor-pointer shadow-sm">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        
        <div class="form-group mt-4 pt-4 border-t border-surface-100">
          <label class="micro-label text-primary-600">Hardware / Part Details (If Applicable, e.g. Changed Keyboard)</label>
          <div class="mt-2 space-y-3">
            <div class="form-group">
              <label class="micro-label">Model Name</label>
              <input type="text" [(ngModel)]="submission.model" name="model" class="input-field h-9 text-[12px]" placeholder="e.g. Logitech MX Keys" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div class="form-group">
                <label class="micro-label">Charges</label>
                <input type="text" [(ngModel)]="submission.charges" name="charges" class="input-field h-9 text-[12px]" placeholder="e.g. $50" />
              </div>
              <div class="form-group">
                <label class="micro-label">Time Elapsed</label>
                <input type="text" [(ngModel)]="submission.time" name="time" class="input-field h-9 text-[12px]" placeholder="e.g. 2 hours" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div footer class="flex justify-end gap-2 w-full pt-4 border-t border-surface-100 mt-2">
        <button (click)="closeSubmitModal()" class="btn btn-secondary h-8 px-5">Discard</button>
        <button (click)="confirmSubmission()" class="btn btn-primary h-8 px-5 shadow-sm" style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);">Submit Review</button>
      </div>
    </app-modal>

    <app-modal [isOpen]="isReviewModalOpen" title="Review & Audit" (closeEvent)="closeReviewModal()">
      <div class="space-y-4 pt-2" *ngIf="ticket">
        <div class="card-sm bg-surface-50/50 border-emerald-100">
          <p class="micro-label mb-1">Technician's Notes</p>
          <p class="text-body italic leading-relaxed">"{{ticket.submissionText}}"</p>
        </div>
        <div class="form-group">
          <label class="micro-label">Reviewer Feedback</label>
          <textarea rows="2" placeholder="Add audit comments..." [(ngModel)]="review.feedback" name="feedback" class="input-field text-[12px] p-3 resize-none"></textarea>
        </div>
      </div>
      <div footer class="flex justify-end gap-2 w-full pt-4 border-t border-surface-100 mt-2">
        <button (click)="confirmReview(false)" class="btn btn-secondary h-8 px-5 text-red-600 border-red-100 hover:bg-red-50">Reject</button>
        <button (click)="confirmReview(true)" class="btn btn-primary h-8 px-5 shadow-sm">Approve & Close</button>
      </div>
    </app-modal>
  `
})
export class TicketViewComponent implements OnInit {
  private ticketService = inject(TicketService);
  private employeeService = inject(EmployeeService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  ticket: Ticket | null = null;
  isAssignModalOpen = false;
  isSubmitModalOpen = false;
  isReviewModalOpen = false;
  imageError = false;

  assignment = { employee: '', deadline: '', assigneeType: 'company' };
  submission = { text: '', screenshot: '', model: '', charges: '', time: '' };
  review = { feedback: '' };

  employees: any[] = [];

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadTicket(id);
    }
    this.loadEmployees();
  }

  loadEmployees() {
    this.employeeService.fetchEmployees(1, 100, 'Active').subscribe(res => {
      if (res.success) {
        this.employees = res.data;
      }
    });
  }

  loadTicket(id: string) {
    this.imageError = false;
    this.ticketService.getTicketById(id).subscribe(res => {
      this.ticket = res.data;
    });
  }

  goBack() {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/tickets';
    this.router.navigate([returnUrl]);
  }

  getStatusBadgeClass(status: string | undefined) {
    switch (status) {
      case 'Approved': return 'text-emerald-700 border-emerald-200 bg-emerald-50';
      case 'Rejected': return 'text-red-700 border-red-200 bg-red-50';
      case 'Assigned': return 'text-blue-700 border-blue-200 bg-blue-50';
      case 'Under Review': return 'text-amber-700 border-amber-200 bg-amber-50';
      default: return 'text-surface-700 border-surface-200 bg-white';
    }
  }

  getPriorityColor(priority: string | undefined) {
    switch (priority) {
      case 'Critical': return 'bg-red-500';
      case 'High': return 'bg-orange-500';
      case 'Medium': return 'bg-blue-500';
      default: return 'bg-gray-400';
    }
  }

  getSlaPulseColor(status: string | undefined) {
    if (status === 'Overdue' || status === 'Escalated') return 'bg-red-500';
    if (status === 'Resolved') return 'bg-emerald-500';
    return 'bg-blue-500';
  }

  getSlaPercentage(ticket: Ticket): string {
    if (ticket.slaStatus === 'Resolved') return '100%';
    if (ticket.slaStatus === 'Overdue' || ticket.slaStatus === 'Escalated') return '100%';
    return '65%'; // Mock
  }

  getRemainingTime(time: string | undefined): string {
    if (!time) return '--:--';
    const diff = new Date(time).getTime() - new Date().getTime();
    if (diff < 0) return 'BREACHED';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    return `${hours}h remaining`;
  }

  getTimelineLineClass(status: string | undefined): string {
    switch (status) {
      case 'Approved': return 'border-emerald-200';
      case 'Rejected': return 'border-red-200';
      case 'Assigned': return 'border-blue-200';
      case 'Under Review': return 'border-amber-200';
      case 'Pending': return 'border-primary-200';
      default: return 'border-surface-100';
    }
  }

  getEventDotClass(eventText: string): string {
    const lower = eventText.toLowerCase();
    if (lower.includes('approved') || lower.includes('resolved')) return 'border-emerald-500 bg-emerald-50';
    if (lower.includes('rejected')) return 'border-red-500 bg-red-50';
    if (lower.includes('assigned')) return 'border-blue-500 bg-blue-50';
    if (lower.includes('review') || lower.includes('submitted')) return 'border-amber-500 bg-amber-50';
    if (lower.includes('created')) return 'border-primary-500 bg-primary-50';
    return 'border-surface-300 bg-white';
  }

  // Modals
  openAssignModal() { this.isAssignModalOpen = true; }
  closeAssignModal() { this.isAssignModalOpen = false; }
  confirmAssignment() {
    if (this.ticket) {
      const payload = {
        employeeId: this.assignment.employee,
        deadline: this.assignment.deadline,
        assigneeType: this.assignment.assigneeType
      };
      
      // Pass the extended payload to the backend
      this.ticketService.assignTicket(this.ticket.id, payload).subscribe(() => {
        this.toast.show('Engineer assigned successfully', 'success');
        this.closeAssignModal();
        this.loadTicket(this.ticket!.id);
      });
    }
  }

  openSubmitModal() { this.isSubmitModalOpen = true; }
  closeSubmitModal() { this.isSubmitModalOpen = false; }
  
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.submission.screenshot = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeScreenshot() {
    this.submission.screenshot = '';
  }

  confirmSubmission() {
    if (this.ticket) {
      this.ticketService.submitWork(this.ticket.id, this.submission).subscribe(() => {
        this.toast.show('Resolution manifest submitted', 'success');
        this.closeSubmitModal();
        this.loadTicket(this.ticket!.id);
      });
    }
  }

  openReviewModal() { this.isReviewModalOpen = true; }
  closeReviewModal() { this.isReviewModalOpen = false; }
  confirmReview(approved: boolean) {
    if (this.ticket) {
      const status: TicketStatus = approved ? 'Approved' : 'Rejected';
      this.ticketService.reviewWork(this.ticket.id, status, this.review.feedback).subscribe(() => {
        this.toast.show(approved ? 'Submission approved' : 'Submission rejected', approved ? 'success' : 'error');
        this.closeReviewModal();
        this.loadTicket(this.ticket!.id);
      });
    }
  }
}
