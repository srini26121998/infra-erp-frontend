import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SubscriptionService } from '../../../core/services/subscription.service';
import { Subscription, SubscriptionFormData, PaymentType } from '../../../core/models/subscription.model';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';

@Component({
  selector: 'app-subscription-form',
  standalone: true,
  imports: [CommonModule, FormsModule, InputComponent, ToastComponent, ButtonComponent],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen bg-surface-50/30 font-sans text-surface-900 overflow-x-hidden selection:bg-emerald-100">
      <div class="max-w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-4 animate-fade-in">
        
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-1">
          <div class="flex items-center gap-4">
            <button (click)="goBack()" class="size-9 rounded-xl bg-surface-50 border border-surface-200 flex items-center justify-center hover:bg-white hover:border-surface-300 transition-all text-surface-400 hover:text-emerald-600 active:scale-95 shrink-0 cursor-pointer">
              <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <div>
              <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">Subscription Management</p>
              <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">
                {{isEditMode ? 'Edit' : 'New'}} <span class="text-emerald-600">Subscription</span>
              </h1>
            </div>
          </div>

          <!-- Stepper Indicators -->
          <div class="hidden md:flex items-center gap-2">
            <div *ngFor="let step of steps; let i = index" class="flex items-center gap-2">
              <div [class]="i + 1 === currentStep ? 'bg-emerald-600 text-white shadow-md border-emerald-600' : (i + 1 < currentStep ? 'bg-white text-emerald-600 border-emerald-200' : 'bg-white text-surface-300 border-surface-100')" 
                   class="size-7 rounded-lg flex items-center justify-center text-[10px] font-medium transition-all duration-300 border">
                {{ i + 1 < currentStep ? '✓' : '0' + (i + 1) }}
              </div>
              <div *ngIf="i < steps.length - 1" class="w-4 h-px bg-surface-100"></div>
            </div>
          </div>
        </div>

        <!-- Main Form Area -->
        <main class="bg-white border border-surface-200 rounded-xl shadow-sm relative overflow-hidden flex flex-col">
          
          <!-- Progress Indicator -->
          <div class="h-0.5 bg-surface-50 w-full">
             <div class="h-full bg-emerald-500 transition-all duration-500 ease-out" [style.width.%]="(currentStep / steps.length) * 100"></div>
          </div>

          <div class="flex-1 p-6 md:p-8">
            <!-- Step Header -->
            <div class="mb-6 flex items-center gap-3">
              <span class="text-emerald-600 font-medium font-mono text-[10px] tracking-tighter">STEP 0{{currentStep}}</span>
              <h2 class="text-[10px] font-medium  tracking-wide text-surface-900">{{steps[currentStep-1]}}</h2>
              <div class="h-px flex-1 bg-surface-100"></div>
            </div>

            <!-- Content -->
            <div class="animate-fade-in">
              
              <!-- Step 1: Subscription Details -->
              <div *ngIf="currentStep === 1" class="space-y-5">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div class="space-y-1">
                    <app-input label="Subscription Name" [(ngModel)]="formData.name" placeholder="e.g. AWS Production Hub" [required]="true" class="text-xs" (input)="errors.name = ''"></app-input>
                    <p *ngIf="errors.name" class="text-[8px] font-medium text-rose-500  tracking-tighter ml-1 animate-fade-in">{{errors.name}}</p>
                  </div>
                  <div class="space-y-1">
                    <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1.5 ml-1">Billing Cycle</label>
                    <select [(ngModel)]="formData.payment_type" 
                      class="w-full bg-white border border-surface-200 rounded-lg h-10 px-3 text-[11px] font-medium text-surface-700 focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 focus:outline-none transition-all cursor-pointer">
                      <option value="Subscription">Recurring Subscription</option>
                      <option value="Asset Purchase">One-time Purchase</option>
                    </select>
                  </div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div class="space-y-1">
                    <app-input label="Service Provider" [(ngModel)]="formData.provider" placeholder="e.g. AWS / Google Cloud" [required]="true" class="text-xs" (input)="errors.provider = ''"></app-input>
                    <p *ngIf="errors.provider" class="text-[8px] font-medium text-rose-500  tracking-tighter ml-1 animate-fade-in">{{errors.provider}}</p>
                  </div>
                  <div class="space-y-1">
                    <app-input label="Plan / Tier" [(ngModel)]="formData.plan" placeholder="e.g. Enterprise / Platinum" [required]="true" class="text-xs" (input)="errors.plan = ''"></app-input>
                    <p *ngIf="errors.plan" class="text-[8px] font-medium text-rose-500  tracking-tighter ml-1 animate-fade-in">{{errors.plan}}</p>
                  </div>
                </div>
              </div>

              <!-- Step 2: Customer Information -->
              <div *ngIf="currentStep === 2" class="space-y-5">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div class="space-y-1">
                    <app-input label="Organization Name" [(ngModel)]="formData.customer_name" placeholder="Enter organization name" [required]="true" class="text-xs" (input)="errors.customer_name = ''"></app-input>
                    <p *ngIf="errors.customer_name" class="text-[8px] font-medium text-rose-500  tracking-tighter ml-1 animate-fade-in">{{errors.customer_name}}</p>
                  </div>
                  <div class="space-y-1">
                    <app-input label="Contact Email" type="email" [(ngModel)]="formData.customer_email" placeholder="admin@organization.com" [required]="true" class="text-xs" (input)="errors.customer_email = ''"></app-input>
                    <p *ngIf="errors.customer_email" class="text-[8px] font-medium text-rose-500  tracking-tighter ml-1 animate-fade-in">{{errors.customer_email}}</p>
                  </div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <app-input label="Contact Number" [(ngModel)]="formData.customer_phone" placeholder="+91 XXXX-XXXXXX" class="text-xs"></app-input>
                  <div class="bg-surface-50/50 rounded-lg p-4 border border-surface-100 flex items-start gap-3">
                    <svg class="size-4 text-emerald-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" stroke-width="2.5"/></svg>
                    <p class="text-[9px] font-medium text-surface-400 leading-relaxed  tracking-tight">
                      Customer data is securely stored and integrated with the central ERP system.
                    </p>
                  </div>
                </div>
              </div>

              <!-- Step 3: Financial Terms -->
              <div *ngIf="currentStep === 3" class="space-y-5">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div class="space-y-1">
                    <app-input label="Start Date" type="date" [(ngModel)]="formData.start_date" [required]="true" class="text-xs" (input)="errors.start_date = ''"></app-input>
                    <p *ngIf="errors.start_date" class="text-[8px] font-medium text-rose-500  tracking-tighter ml-1 animate-fade-in">{{errors.start_date}}</p>
                  </div>
                  <div class="space-y-1">
                    <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1.5 ml-1">Contract Duration (Years)</label>
                    <select [(ngModel)]="formData.duration_years" 
                      class="w-full bg-white border border-surface-200 rounded-lg h-10 px-3 text-[11px] font-medium text-surface-700 focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 focus:outline-none transition-all cursor-pointer">
                      <option [ngValue]="1">01 Year Term</option>
                      <option [ngValue]="2">02 Year Term</option>
                      <option [ngValue]="3">03 Year Term</option>
                      <option [ngValue]="5">05 Year Term</option>
                    </select>
                  </div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div class="space-y-1">
                    <app-input label="Monthly Cost (₹)" type="number" [(ngModel)]="formData.monthly_cost" [required]="true" placeholder="0.00" class="text-xs" (input)="errors.monthly_cost = ''"></app-input>
                    <p *ngIf="errors.monthly_cost" class="text-[8px] font-medium text-rose-500  tracking-tighter ml-1 animate-fade-in">{{errors.monthly_cost}}</p>
                  </div>
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white px-4 py-2 rounded-lg border border-surface-200">
                    <div>
                      <p class="text-[9px] font-medium text-emerald-600  tracking-wide mb-0.5">Auto-Renewal</p>
                      <p class="text-[8px] text-surface-400 font-medium  tracking-tighter">Automatic Service Continuity</p>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" [(ngModel)]="formData.auto_renew" class="sr-only peer">
                      <div class="w-9 h-5 bg-surface-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500 border border-transparent"></div>
                    </label>
                  </div>
                </div>
              </div>

              <!-- Step 4: Final Review -->
              <div *ngIf="currentStep === 4" class="space-y-5">
                <div class="bg-white border border-surface-200 rounded-xl p-6 space-y-4 shadow-sm relative overflow-hidden group/review">
                  <div class="absolute -right-20 -top-20 size-60 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none group-hover/review:scale-110 transition-all duration-1000"></div>
                  
                  <div class="relative z-10 flex items-center gap-3">
                    <div class="size-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner">
                       <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2.5"/></svg>
                    </div>
                    <div>
                      <h3 class="text-xs font-medium tracking-tight  leading-none text-surface-950">Subscription Summary</h3>
                      <p class="text-[9px] font-medium text-emerald-600  tracking-[0.2em] mt-1">Ready for activation</p>
                    </div>
                  </div>
                  
                  <div class="grid grid-cols-2 gap-6 pt-4 border-t border-surface-100">
                    <div class="space-y-3">
                      <div class="flex flex-col">
                        <span class="text-[8px] font-medium text-surface-400  tracking-wide">Plan Name</span>
                        <span class="text-xs font-medium text-surface-900">{{formData.name}}</span>
                      </div>
                      <div class="flex flex-col">
                        <span class="text-[8px] font-medium text-surface-400  tracking-wide">Service Provider</span>
                        <span class="text-xs font-medium text-surface-900">{{formData.provider}}</span>
                      </div>
                    </div>
                    <div class="space-y-3">
                      <div class="flex flex-col">
                        <span class="text-[8px] font-medium text-surface-400  tracking-wide">Total Investment</span>
                        <span class="text-lg font-medium text-emerald-600 font-mono tracking-tighter">{{ calculateTotal() | currency }}</span>
                      </div>
                      <div class="flex flex-col">
                        <span class="text-[8px] font-medium text-surface-400  tracking-wide">Renewal Policy</span>
                        <span [class]="formData.auto_renew ? 'text-emerald-600' : 'text-rose-600'" class="text-[9px] font-medium  tracking-wide">{{formData.auto_renew ? 'AUTO-RENEW ACTIVE' : 'MANUAL RENEWAL'}}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-2 text-[9px] px-2 font-medium  tracking-tight text-surface-400">
                  <svg class="size-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2.5"/></svg>
                  <span>Verification complete. Proceeding will activate the service subscription.</span>
                </div>
              </div>

            </div>
          </div>

          <!-- Professional Footer -->
          <footer class="px-6 py-4 bg-white border-t border-surface-100 flex justify-between items-center gap-4">
            <button [disabled]="currentStep === 1" (click)="prevStep()" 
                    class="h-9 px-5 rounded-lg bg-white border border-surface-200 text-[9px] font-medium  tracking-wide text-surface-500 hover:text-surface-900 hover:bg-surface-50 transition-all disabled:opacity-0 active:scale-95 cursor-pointer">
              Previous
            </button>
            <div class="flex items-center gap-3">
              <button (click)="goBack()" class="h-9 px-5 rounded-lg text-[9px] font-medium  tracking-wide text-surface-400 hover:text-rose-600 transition-all cursor-pointer">Cancel</button>
              <button *ngIf="currentStep < 4" (click)="nextStep()" 
                      class="h-9 px-6 rounded-lg bg-emerald-600 text-white text-[9px] font-medium  tracking-wide shadow-lg shadow-emerald-500/10 hover:shadow-xl transition-all active:scale-95 cursor-pointer">
                Next Step
              </button>
              <button *ngIf="currentStep === 4" (click)="save()" 
                      class="h-9 px-8 rounded-lg bg-emerald-600 text-white text-[9px] font-medium  tracking-wide shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all active:scale-95 cursor-pointer">
                Submit Subscription
              </button>
            </div>
          </footer>
        </main>
      </div>
    </div>
  `,
  styles: [`
    :host { font-family: 'Inter', 'system-ui', sans-serif; }
    input[type="date"]::-webkit-calendar-picker-indicator {
      filter: invert(0.4);
    }
  `]
})
export class SubscriptionFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private subscriptionService = inject(SubscriptionService);
  private toast = inject(ToastService);

  isEditMode = false;
  currentStep = 1;
  steps = ['Subscription Details', 'Customer Information', 'Financial Terms', 'Final Review'];

  errors: any = {
    name: '',
    provider: '',
    plan: '',
    customer_name: '',
    customer_email: '',
    start_date: '',
    monthly_cost: ''
  };

  formData: any = {
    name: '',
    provider: '',
    plan: '',
    payment_type: 'Subscription' as PaymentType,
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    start_date: new Date().toISOString().split('T')[0],
    duration_years: 1,
    monthly_cost: 0,
    auto_renew: true
  };

  async ngOnInit() {
    this.route.params.subscribe(async params => {
      const idStr = params['id'];
      if (idStr) {
        const id = +idStr;
        this.isEditMode = true;
        const sub = await this.subscriptionService.getSubscriptionById(id);
        if (sub) {
          this.formData = { ...sub };
        } else {
          this.toast.show('Instance Data Corrupt/Missing', 'error');
          this.goBack();
        }
      }
    });
  }

  nextStep() {
    if (this.validateCurrentStep()) {
      if (this.currentStep < 4) this.currentStep++;
    } else {
      this.toast.show('Please complete all required fields', 'error');
    }
  }

  validateCurrentStep(): boolean {
    let isValid = true;
    if (this.currentStep === 1) {
      if (!this.formData.name) { this.errors.name = 'Name is required'; isValid = false; }
      if (!this.formData.provider) { this.errors.provider = 'Provider is required'; isValid = false; }
      if (!this.formData.plan) { this.errors.plan = 'Plan is required'; isValid = false; }
    } else if (this.currentStep === 2) {
      if (!this.formData.customer_name) { this.errors.customer_name = 'Organization name is required'; isValid = false; }
      if (!this.formData.customer_email || !this.formData.customer_email.includes('@')) {
        this.errors.customer_email = 'Valid email is required';
        isValid = false;
      }
    } else if (this.currentStep === 3) {
      if (!this.formData.start_date) { this.errors.start_date = 'Start date is required'; isValid = false; }
      if (this.formData.monthly_cost <= 0) { this.errors.monthly_cost = 'Cost must be greater than 0'; isValid = false; }
    }
    return isValid;
  }

  prevStep() {
    if (this.currentStep > 1) this.currentStep--;
  }

  calculateTotal(): number {
    return (this.formData.monthly_cost || 0) * 12 * (this.formData.duration_years || 1);
  }

  async save() {
    if (!this.validateCurrentStep()) {
      this.toast.show('Please correct form errors', 'error');
      return;
    }

    try {
      if (this.isEditMode) {
        await this.subscriptionService.updateSubscription(this.formData.id, this.formData);
        this.toast.show('Subscription updated successfully', 'success');
      } else {
        await this.subscriptionService.addSubscription(this.formData as SubscriptionFormData);
        this.toast.show('Subscription created successfully', 'success');
      }
      setTimeout(() => this.goBack(), 500);
    } catch (error) {
      this.toast.show('Failed to save subscription details', 'error');
    }
  }

  goBack() {
    this.router.navigate(['/subscriptions']);
  }
}
