import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StepperComponent, Step } from '../../../shared/ui/stepper/stepper.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { AMCService } from '../../../core/services/amc.service';

@Component({
  selector: 'app-service-ticket-form',
  standalone: true,
  imports: [CommonModule, FormsModule, StepperComponent, InputComponent, CardComponent],
  template: `
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- PAGE HEADER -->
          <div class="flex items-center gap-3 mb-5">
            <button (click)="goBack()" class="size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all cursor-pointer shrink-0" title="Go back">
              <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <div>
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">
                {{ isViewMode ? 'Ticket Overview' : (isEditMode ? 'Edit Service Ticket' : 'Log Support Call') }}
              </h1>
              <p class="text-[12px] text-surface-400 mt-0.5">Capture support request details and monitor SLA timelines.</p>
            </div>
          </div>

          <app-stepper [steps]="steps" [(activeIndex)]="activeIndex" (complete)="saveTicket()">
            
            <!-- Step 1: Ticket Source -->
            <div *ngIf="activeIndex === 0" class="space-y-8">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <app-input label="Ticket Number" [(ngModel)]="ticket.ticketNumber" name="ticketNumber" [disabled]="true" icon="tag"></app-input>
                <app-input label="AMC Contract" [(ngModel)]="ticket.amcContractName" name="amcContractName" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="description"></app-input>
                <app-input label="Call Date/Time" type="datetime-local" [(ngModel)]="ticket.callDateTime" name="callDateTime" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()"></app-input>
                <div class="flex flex-col gap-2">
                  <label class="text-xs font-medium text-surface-400  tracking-wide">Call Type</label>
                  <select [(ngModel)]="ticket.callType" name="callType" [disabled]="isViewMode" (change)="validateSteps()"
                          class="w-full h-12 px-4 rounded-xl border-2 border-surface-100 bg-white focus:border-primary-500 transition-all text-sm font-medium outline-none appearance-none">
                    <option value="Breakdown">Breakdown</option>
                    <option value="Preventive">Preventive</option>
                    <option value="Inspection">Inspection</option>
                  </select>
                </div>
                <app-input label="Reported By" [(ngModel)]="ticket.reportedBy" name="reportedBy" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="person"></app-input>
              </div>
            </div>

            <!-- Step 2: Issue Details -->
            <div *ngIf="activeIndex === 1" class="space-y-8">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <app-input label="Equipment/Unit" [(ngModel)]="ticket.equipmentUnit" name="equipmentUnit" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()" icon="settings"></app-input>
                <div class="flex flex-col gap-2">
                  <label class="text-xs font-medium text-surface-400  tracking-wide">Priority</label>
                  <select [(ngModel)]="ticket.priority" name="priority" [disabled]="isViewMode" (change)="validateSteps()"
                          class="w-full h-12 px-4 rounded-xl border-2 border-surface-100 bg-white focus:border-primary-500 transition-all text-sm font-medium outline-none appearance-none">
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div class="col-span-1 md:col-span-2">
                  <label class="text-xs font-medium text-surface-400  tracking-wide">Problem Description</label>
                  <textarea [(ngModel)]="ticket.problemDescription" name="problemDescription" [disabled]="isViewMode" [required]="true" (ngModelChange)="validateSteps()"
                            class="w-full mt-2 p-4 rounded-xl border-2 border-surface-100 bg-white focus:border-primary-500 transition-all text-sm font-medium outline-none min-h-[120px]"></textarea>
                </div>
              </div>
            </div>

            <!-- Step 3: Assignment & SLAs -->
            <div *ngIf="activeIndex === 2" class="space-y-8">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <app-input label="Assigned To" [(ngModel)]="ticket.assignedTo" name="assignedTo" [disabled]="isViewMode" icon="person_add"></app-input>
                <div class="flex flex-col gap-4">
                   <app-input label="Response Due By" type="datetime-local" [(ngModel)]="ticket.responseDueBy" name="responseDueBy" [disabled]="true" icon="timer"></app-input>
                   <app-input label="Resolution Due By" type="datetime-local" [(ngModel)]="ticket.resolutionDueBy" name="resolutionDueBy" [disabled]="true" icon="timer_off"></app-input>
                </div>
              </div>
            </div>

            <!-- Step 4: Final Review -->
            <div *ngIf="activeIndex === 3" class="space-y-8">
              <app-card class="bg-primary-50/30 border-primary-100">
                <div class="space-y-6 p-2">
                  <h3 class="text-lg font-medium text-surface-900">Ticket Review</h3>
                  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                      <span class="text-[10px] font-medium  tracking-wide text-surface-400">Priority</span>
                      <p class="font-medium text-surface-900">{{ ticket.priority }}</p>
                    </div>
                    <div>
                      <span class="text-[10px] font-medium  tracking-wide text-surface-400">Status</span>
                      <p class="font-medium text-surface-900">{{ ticket.status }}</p>
                    </div>
                    <div>
                      <span class="text-[10px] font-medium  tracking-wide text-surface-400">Due By</span>
                      <p class="font-medium text-surface-900">{{ ticket.resolutionDueBy | date:'short' }}</p>
                    </div>
                  </div>
                </div>
              </app-card>
            </div>

          </app-stepper>
        </div>
      </div>
    </div>
  `
})
export class ServiceTicketFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private amcService = inject(AMCService);
  private toast = inject(ToastService);

  activeIndex = 0;
  isEditMode = false;
  isViewMode = false;

  ticket: any = {
    ticketNumber: 'TKT-' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
    amcContractName: '',
    callDateTime: new Date().toISOString().slice(0, 16),
    callType: 'Breakdown',
    equipmentUnit: '',
    reportedBy: '',
    contactNumber: '',
    problemDescription: '',
    priority: 'Medium',
    assignedTo: '',
    responseDueBy: '',
    resolutionDueBy: '',
    status: 'Open'
  };

  steps: Step[] = [
    { label: 'Source', description: 'AMC & Contact', isValid: false },
    { label: 'Issue', description: 'Problem Details', isValid: false },
    { label: 'SLA', description: 'Assignments & Due', isValid: true },
    { label: 'Finalize', description: 'Review & Confirm', isValid: true }
  ];

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    this.isEditMode = this.route.snapshot.url.some(s => s.path === 'edit');
    this.isViewMode = !this.isEditMode && !!id;

    if (id) {
      this.amcService.getTicketById(id).subscribe(existing => {
        if (existing) {
          this.ticket = { ...existing };
          this.validateSteps();
        }
      });
    } else {
      this.updateSLAs();
    }
  }

  updateSLAs() {
    const now = new Date(this.ticket.callDateTime);
    this.ticket.responseDueBy = new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString().slice(0, 16);
    this.ticket.resolutionDueBy = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16);
  }

  validateSteps() {
    this.steps[0].isValid = !!(this.ticket.amcContractName && this.ticket.callDateTime && this.ticket.reportedBy);
    this.steps[1].isValid = !!(this.ticket.equipmentUnit && this.ticket.problemDescription);
    if (this.ticket.callDateTime) this.updateSLAs();
  }

  saveTicket() {
    if (this.isEditMode) {
      this.amcService.updateTicketStatus(this.ticket.id, this.ticket.status).subscribe({
        next: () => {
          this.toast.show('Service ticket updated successfully', 'success');
          this.router.navigate(['/amc/tickets']);
        },
        error: () => this.toast.show('Failed to update service ticket', 'error')
      });
    } else if (!this.isViewMode) {
      this.amcService.addTicket(this.ticket).subscribe({
        next: () => {
          this.toast.show('Service ticket created successfully', 'success');
          this.router.navigate(['/amc/tickets']);
        },
        error: () => this.toast.show('Failed to initiate support protocol', 'error')
      });
    } else {
      this.router.navigate(['/amc/tickets']);
    }
  }

  goBack() {
    this.router.navigate(['/amc/tickets']);
  }
}


