import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { TicketService, Ticket } from '../../../core/services/ticket.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';

@Component({
    selector: 'app-ticket-form',
    standalone: true,
    imports: [CommonModule, FormsModule, ButtonComponent, InputComponent, CardComponent],
    styles: [`
      ::ng-deep .remove-uppercase label {
        text-transform: none !important;
      }
    `],
    template: `
    <div class="min-h-screen bg-surface-50/30 p-4 sm:p-6 lg:p-8 font-sans text-surface-900">
      
      <div class="w-full space-y-6 animate-in fade-in duration-500">
        
        <!-- Professional Header -->
        <header class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white border border-surface-200 p-5 rounded-xl shadow-sm relative overflow-hidden">
          <div class="space-y-1 relative z-10">
            <div class="flex items-center gap-2 mb-1">
              <span class="px-2 py-0.5 bg-primary-50 text-primary-700 text-[10px] font-medium  tracking-wide rounded-xl border border-primary-100">
                Support Center
              </span>
              <span class="text-surface-300">•</span>
              <span class="text-[10px] text-surface-400 font-medium  tracking-wide">
                New Ticket Process
              </span>
            </div>
            <h1 class="text-md font-medium tracking-wide text-surface-900 ">
              Create Support Ticket
            </h1>
          </div>
          <app-button variant="secondary" (onClick)="cancel()">Cancel</app-button>
        </header>

        <div class="bg-white border border-surface-200 rounded-xl shadow-sm overflow-hidden">
          <!-- Stepper Progress -->
          <div class="flex items-center justify-between px-6 py-6 bg-surface-50/50 border-b border-surface-100">
              <div *ngFor="let step of [1,2,3]; let i = index" class="flex items-center flex-1 last:flex-none">
                  <div class="flex flex-col items-center relative z-10">
                    <div [class]="currentStep >= step ? 'bg-primary-600 text-white shadow-sm' : 'bg-white text-surface-400 border-surface-200'"
                            class="size-8 rounded-xl flex items-center justify-center text-[11px] font-medium transition-all duration-500 border-2">
                        {{step}}
                    </div>
                    <span class="text-[9px] font-medium  tracking-wide mt-3 absolute -bottom-5 whitespace-nowrap"
                            [class.text-primary-600]="currentStep === step"
                            [class.text-surface-400]="currentStep !== step">
                        {{step === 1 ? 'Basic Info' : step === 2 ? 'Requester' : 'Description'}}
                    </span>
                  </div>
                  <div *ngIf="step < 3" class="h-0.5 flex-1 mx-4 rounded-full bg-surface-200">
                      <div class="h-full bg-primary-600 transition-all duration-700 ease-out" [style.width]="currentStep > step ? '100%' : '0%'"></div>
                  </div>
              </div>
          </div>

          <div class="p-6 pt-10">
            <div class="bg-surface-50/30 rounded-2xl p-6 border border-surface-100 shadow-inner min-h-[300px]">
                <!-- Step 1: Issue Info -->
                <div *ngIf="currentStep === 1" class="space-y-6 animate-in fade-in duration-500 remove-uppercase">
                    <app-input label="Ticket Subject" placeholder="Briefly describe the issue..." [(ngModel)]="currentTicket.subject" name="subject" [required]="true"></app-input>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="space-y-1">
                            <label class="text-[10px] font-medium text-surface-400  tracking-wide ml-1 remove-uppercase">Priority Level</label>
                            <select [(ngModel)]="currentTicket.priority" name="priority" class="w-full bg-white border border-surface-200 rounded-xl h-10 px-4 text-xs font-medium  tracking-wide focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:outline-none transition-all cursor-pointer">
                                <option value="Low">Low Priority</option>
                                <option value="Medium">Medium Priority</option>
                                <option value="High">High Priority</option>
                                <option value="Critical">Critical Priority</option>
                            </select>
                        </div>
                        <app-input label="Organization Name" placeholder="Company or Department Name" [(ngModel)]="currentTicket.companyName" name="companyName" [required]="true"></app-input>
                    </div>
                </div>

                <!-- Step 2: Contact Details -->
                <div *ngIf="currentStep === 2" class="space-y-6 animate-in fade-in duration-500 remove-uppercase">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <app-input label="Requester Name" placeholder="Enter your full name" [(ngModel)]="currentTicket.requester" name="requester" [required]="true"></app-input>
                        <app-input label="Contact Number" placeholder="+91 XXXX XXXX" [(ngModel)]="currentTicket.mobileNumber" name="mobileNumber" [required]="true"></app-input>
                    </div>
                    <app-input label="Email Address" placeholder="example@domain.com" [(ngModel)]="currentTicket.emailId" name="emailId" [required]="true"></app-input>
                </div>

                <!-- Step 3: Detailed Description -->
                <div *ngIf="currentStep === 3" class="space-y-6 animate-in fade-in duration-500 remove-uppercase">
                    <app-input label="Detailed Description" type="textarea" placeholder="Provide complete details about your request..." [(ngModel)]="currentTicket.description" name="description" [required]="true"></app-input>
                </div>
            </div>

            <div class="flex justify-between items-center w-full mt-8 px-2">
                <app-button variant="secondary" (onClick)="cancel()">Cancel Request</app-button>
                <div class="flex gap-3">
                    <app-button *ngIf="currentStep > 1" variant="secondary" (onClick)="prevStep()">Back</app-button>
                    <app-button *ngIf="currentStep < 3" (onClick)="nextStep()">Next Step</app-button>
                    <button *ngIf="currentStep === 3" (click)="saveTicket()" [disabled]="isSaving" class="h-10 px-8 bg-primary-600 text-white rounded-xl font-medium text-[10px]  tracking-wide shadow-sm hover:bg-primary-700 transition-all active:scale-95 cursor-pointer inline-flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">
                      <svg *ngIf="isSaving" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Create Ticket
                    </button>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    `
})
export class TicketFormComponent {
    private ticketService = inject(TicketService);
    private router = inject(Router);
    private toast = inject(ToastService);

    currentStep = 1;
    isSaving = false;
    currentTicket: any = {
        subject: '',
        priority: 'Medium',
        description: '',
        requester: '',
        companyName: '',
        mobileNumber: '',
        emailId: ''
    };

    nextStep() {
        if (this.validateStep(this.currentStep)) {
            this.currentStep++;
        }
    }

    prevStep() {
        this.currentStep--;
    }

    validateStep(step: number): boolean {
        if (step === 1) {
            if (!this.currentTicket.subject || !this.currentTicket.companyName) {
                this.toast.show('Core details required', 'error');
                return false;
            }
        } else if (step === 2) {
            if (!this.currentTicket.requester || !this.currentTicket.mobileNumber || !this.currentTicket.emailId) {
                this.toast.show('Contact node verification required', 'error');
                return false;
            }
        }
        return true;
    }

    saveTicket() {
        if (!this.currentTicket.description) {
            this.toast.show('Detailed description required', 'error');
            return;
        }

        // Map camelCase form fields to snake_case for API compatibility
        const payload = {
            subject: this.currentTicket.subject,
            priority: this.currentTicket.priority,
            description: this.currentTicket.description,
            requester: this.currentTicket.requester,
            company_name: this.currentTicket.companyName,
            mobile_number: this.currentTicket.mobileNumber,
            email_id: this.currentTicket.emailId
        };

        this.isSaving = true;
        this.ticketService.addTicket(payload).subscribe({
            next: () => {
                this.isSaving = false;
                this.toast.show('Support Protocol initiated successfully', 'success');
                setTimeout(() => this.router.navigate(['/tickets']), 1000);
            },
            error: () => {
                this.isSaving = false;
                this.toast.show('Failed to initiate support protocol', 'error');
            }
        });
    }

    cancel() {
        this.router.navigate(['/tickets']);
    }
}
