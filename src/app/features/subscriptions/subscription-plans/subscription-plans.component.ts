import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { SubscriptionService } from '../../../core/services/subscription.service';

@Component({
  selector: 'app-subscription-plans',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent, ModalComponent, ToastComponent],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
        
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 class="text-2xl font-semibold text-gray-900 tracking-tight">Service Plans</h1>
            <p class="text-sm text-gray-500 font-medium mt-1">
              {{ plans.length }} plan{{ plans.length !== 1 ? 's' : '' }} available
            </p>
          </div>
          <button (click)="createPlan()" class="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm bg-primary-600 text-white hover:bg-primary-700 active:scale-95 flex items-center gap-2 cursor-pointer">
            <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
            Create Plan
          </button>
        </div>

        <!-- Loading State -->
        <div *ngIf="isLoading" class="flex flex-col items-center justify-center py-20 space-y-4">
          <div class="size-10 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin"></div>
          <p class="text-xs font-medium text-surface-400  tracking-wide">Loading Plans...</p>
        </div>

        <!-- Empty State -->
        <div *ngIf="!isLoading && plans.length === 0" class="bg-white rounded-[24px] border border-dashed border-gray-200 p-12 text-center space-y-4">
          <div class="size-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto text-gray-400">
            <svg class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
          </div>
          <div class="space-y-1">
            <h3 class="text-lg font-semibold text-gray-900">No subscription plans found</h3>
            <p class="text-sm text-gray-500">Create your first service plan to get started.</p>
          </div>
          <button (click)="createPlan()" class="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm bg-primary-600 text-white hover:bg-primary-700 active:scale-95 mt-4">
            Create First Plan
          </button>
        </div>

        <!-- Pricing Grid -->
        <div *ngIf="!isLoading && plans.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div *ngFor="let plan of plans; let i = index" 
               [class]="isPopular(plan) 
                 ? 'relative flex flex-col p-8 bg-white border-2 border-primary-500 rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-500 hover:-translate-y-1 group z-10' 
                 : 'relative flex flex-col p-8 bg-white border border-gray-100 rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-500 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 group'">
            
            <!-- Popular Badge -->
            <div *ngIf="isPopular(plan)" 
                 class="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-primary-600 text-white text-[11px] font-semibold tracking-wide rounded-full shadow-md">
                 Most Popular
            </div>

            <!-- Action Buttons -->
            <div class="absolute top-4 right-4 flex items-center gap-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
              <button (click)="editPlan(plan)" title="Edit Plan"
                class="size-8 rounded-lg bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-500 hover:text-primary-600 hover:bg-primary-50 hover:border-primary-200 transition-all active:scale-95 cursor-pointer">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
              </button>
              <button (click)="deletePlan(plan)" title="Delete Plan"
                class="size-8 rounded-lg bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all active:scale-95 cursor-pointer">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>

            <div class="mb-6">
              <div class="flex items-center justify-between mb-5">
                <div class="text-gray-400">
                  <svg *ngIf="plan.name === 'Silver' || plan.name?.toLowerCase() === 'silver'" class="size-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" /></svg>
                  <svg *ngIf="plan.name === 'Gold' || plan.name?.toLowerCase() === 'gold'" class="size-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  <svg *ngIf="plan.name === 'Platinum' || plan.name?.toLowerCase() === 'platinum'" class="size-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
                  <svg *ngIf="plan.name === 'Enterprise' || plan.name?.toLowerCase() === 'enterprise'" class="size-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                  <svg *ngIf="!['Silver','Gold','Platinum','Enterprise'].includes(plan.name) && !['silver','gold','platinum','enterprise'].includes(plan.name?.toLowerCase())" class="size-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                </div>
                <span class="text-xs font-semibold text-gray-300 tracking-wide">v2.0</span>
              </div>
              <h3 class="text-xl font-semibold text-gray-900 tracking-tight mb-2">{{plan.name}}</h3>
              <p class="text-[13px] text-gray-500 font-medium leading-relaxed min-h-[40px]">
                {{getPlanDescription(plan)}}
              </p>
            </div>

            <div class="mb-8 py-8 px-6 bg-[#fafafa] rounded-[20px] flex flex-col items-center justify-center transition-all border border-gray-50">
              <div class="flex items-start gap-1">
                <span class="text-sm font-medium text-gray-400 mt-2">₹</span>
                <span class="text-[44px] font-semibold text-gray-900 tracking-tight leading-none">{{plan.priceMonthly | number}}</span>
              </div>
              <span class="text-[11px] font-medium text-gray-400 mt-2">per user / month</span>
            </div>

            <div class="flex-1 space-y-5 mb-10">
              <div class="text-[11px] font-semibold text-gray-400 border-b border-gray-100 pb-3">Included Features</div>
              <ul class="space-y-4">
                <li *ngFor="let feature of plan.features" class="flex items-start text-[13px] text-gray-600 font-medium leading-relaxed">
                  <div class="size-5 rounded-full bg-[#ebfbf3] flex items-center justify-center mr-3 mt-0.5 shrink-0 border border-[#d1fae5]">
                    <svg class="size-3 text-[#059669]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                      <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </div>
                  <span>{{feature}}</span>
                </li>
              </ul>
            </div>

            <button 
              (click)="selectPlan(plan)"
              [class]="isPopular(plan) 
                ? 'w-full py-3.5 bg-primary-600 text-white font-medium rounded-xl transition-all shadow-md hover:bg-primary-700 active:scale-95 text-sm' 
                : 'w-full py-3.5 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl transition-all hover:bg-gray-50 active:scale-95 text-sm'">
              Select Package
            </button>
          </div>
        </div>

        <!-- Create/Edit Plan Modal -->
        <app-modal
          [isOpen]="showCreateModal"
          [title]="editingPlan ? 'Edit Plan' : 'Create Plan'"
          (closeEvent)="closeCreateModal()">
          <div class="p-5 space-y-4">
            <div class="space-y-1">
              <label class="text-[10px] font-medium text-surface-400  tracking-wide px-1">Plan Name</label>
              <input type="text" [(ngModel)]="planForm.name" name="planName"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium"
                placeholder="e.g. Silver, Gold, Platinum">
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide px-1">Monthly Price (₹)</label>
                <input type="number" [(ngModel)]="planForm.priceMonthly" name="planPrice"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium font-mono"
                  placeholder="e.g. 999">
              </div>
              <div class="space-y-1">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide px-1">Description</label>
                <input type="text" [(ngModel)]="planForm.description" name="planDescription"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium"
                  placeholder="Brief plan description">
              </div>
            </div>
            <div class="space-y-1">
              <label class="text-[10px] font-medium text-surface-400  tracking-wide px-1">Features (one per line)</label>
              <textarea [(ngModel)]="planForm.featuresText" name="planFeatures" rows="4"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium resize-none"
                placeholder="Enter each feature on a new line"></textarea>
            </div>
          </div>
          <div footer class="flex justify-center gap-3 w-full p-4 bg-gray-50 border-t border-gray-100 rounded-b-2xl">
            <button (click)="closeCreateModal()" class="px-5 py-2.5 bg-white text-gray-700 rounded-xl text-sm font-semibold tracking-wide border border-gray-200 hover:bg-gray-50 transition-all cursor-pointer shadow-sm">Cancel</button>
            <button (click)="savePlan()" class="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm bg-primary-600 text-white hover:bg-primary-700 active:scale-95 cursor-pointer">{{ editingPlan ? 'Update Plan' : 'Create Plan' }}</button>
          </div>
        </app-modal>

        <!-- Delete Confirmation Modal -->
        <app-modal
          [isOpen]="showDeleteModal"
          title="Delete Plan"
          (closeEvent)="closeDeleteModal()">
          <div class="p-5 text-center">
            <div class="size-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-3">
              <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h3 class="text-sm font-medium text-surface-900 mb-1">Confirm Deletion</h3>
            <p class="text-xs text-surface-500">Are you sure you want to delete the plan <span class="font-medium text-surface-900">{{ planToDelete?.name }}</span>? This action cannot be undone.</p>
          </div>
          <div footer class="flex justify-center gap-3 w-full p-4 bg-gray-50 border-t border-gray-100 rounded-b-2xl">
            <button (click)="closeDeleteModal()" class="px-5 py-2.5 bg-white text-gray-700 rounded-xl text-sm font-semibold tracking-wide border border-gray-200 hover:bg-gray-50 transition-all cursor-pointer shadow-sm">Keep Plan</button>
            <button (click)="confirmDelete()" class="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm bg-rose-600 text-white hover:bg-rose-700 active:scale-95 cursor-pointer">Delete Plan</button>
          </div>
        </app-modal>
    </div>
  `,
  styles: [`
    :host { font-family: 'Inter', 'system-ui', sans-serif; }
  `]
})
export class SubscriptionPlansComponent implements OnInit {
  private router = inject(Router);
  private subscriptionService = inject(SubscriptionService);
  private toast = inject(ToastService);

  plans: any[] = [];
  isLoading = true;
  showCreateModal = false;
  showDeleteModal = false;
  planToDelete: any = null;
  editingPlan: any = null;

  planForm: any = {
    name: '',
    priceMonthly: 0,
    description: '',
    featuresText: ''
  };

  async ngOnInit() {
    await this.loadPlans();
  }

  async loadPlans() {
    this.isLoading = true;
    this.plans = await this.subscriptionService.listPlans();
    this.isLoading = false;
  }

  isPopular(plan: any): boolean {
    return plan.name === 'Gold' || plan.isPopular;
  }

  getPlanDescription(plan: any): string {
    if (plan.description) return plan.description;
    const descriptions: Record<string, string> = {
      'Silver': 'Essential infrastructure for emerging nodes and small clusters.',
      'Gold': 'High-velocity resources optimized for scaling enterprise operations.',
      'Platinum': 'Advanced global mesh capabilities with priority resource allocation.',
      'Enterprise': 'Full-stack dedicated infrastructure with custom security protocols.'
    };
    return descriptions[plan.name] || 'Enterprise-grade infrastructure solution.';
  }

  selectPlan(plan: any) {
    this.router.navigate(['/subscriptions/payment'], {
      queryParams: {
        planId: plan.id,
        amount: plan.priceMonthly,
        name: plan.name
      }
    });
  }

  createPlan() {
    this.editingPlan = null;
    this.planForm = { name: '', priceMonthly: 0, description: '', featuresText: '' };
    this.showCreateModal = true;
  }

  editPlan(plan: any) {
    this.editingPlan = plan;
    this.planForm = {
      name: plan.name || '',
      priceMonthly: plan.priceMonthly || 0,
      description: plan.description || '',
      featuresText: (plan.features || []).join('\n')
    };
    this.showCreateModal = true;
  }

  closeCreateModal() {
    this.showCreateModal = false;
    this.editingPlan = null;
  }

  async savePlan() {
    if (!this.planForm.name) {
      this.toast.show('Plan name is required', 'info');
      return;
    }

    const features = this.planForm.featuresText
      .split('\n')
      .map((f: string) => f.trim())
      .filter((f: string) => f.length > 0);

    if (this.editingPlan) {
      const updatedPlan = await this.subscriptionService.updatePlan(this.editingPlan.id, {
        name: this.planForm.name,
        priceMonthly: Number(this.planForm.priceMonthly) || 0,
        description: this.planForm.description,
        features: features
      });
      if (updatedPlan) {
        this.toast.show('Plan updated successfully', 'success');
        await this.loadPlans();
      } else {
        this.toast.show('Failed to update plan', 'error');
      }
    } else {
      const newPlan = await this.subscriptionService.createPlan({
        name: this.planForm.name,
        priceMonthly: Number(this.planForm.priceMonthly) || 0,
        description: this.planForm.description,
        features: features,
        isPopular: false
      });
      if (newPlan) {
        this.toast.show('Plan created successfully', 'success');
        await this.loadPlans();
      } else {
        this.toast.show('Failed to create plan', 'error');
      }
    }

    this.closeCreateModal();
  }

  deletePlan(plan: any) {
    this.planToDelete = plan;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.planToDelete = null;
  }

  async confirmDelete() {
    if (this.planToDelete) {
      const success = await this.subscriptionService.deletePlanAPI(this.planToDelete.id);
      if (success) {
        this.toast.show('Plan deleted successfully', 'success');
        await this.loadPlans();
      } else {
        this.toast.show('Failed to delete plan', 'error');
      }
      this.closeDeleteModal();
    }
  }
}
