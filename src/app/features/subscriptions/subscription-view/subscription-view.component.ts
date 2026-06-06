import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SubscriptionService } from '../../../core/services/subscription.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { Subscription } from '../../../core/models/subscription.model';

@Component({
  selector: 'app-subscription-view',
  standalone: true,
  imports: [CommonModule, ToastComponent],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-1">
          <div class="flex items-center gap-4">
            <button (click)="goBack()" class="size-9 rounded-xl bg-surface-50 border border-surface-200 flex items-center justify-center hover:bg-white hover:border-surface-300 transition-all text-surface-400 hover:text-emerald-600 active:scale-95 shrink-0 cursor-pointer">
              <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>

            <div>
              <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">Service Details · ID: #{{subscription?.id}}</p>
              <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">
                {{subscription?.name}} <span class="text-emerald-600">Overview</span>
              </h1>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <span [class]="getStatusClass(subscription?.status)" 
                  class="px-3 py-1 rounded-lg text-[10px] font-medium  tracking-wide border shadow-sm">
              {{subscription?.status?.replace('_', ' ')}}
            </span>

            <button (click)="edit()" class="px-4 py-2 bg-surface-50 text-surface-600 rounded-xl border border-surface-200 hover:bg-white hover:border-primary-500 hover:text-primary-600 transition-all text-[11px] font-medium  tracking-tight shadow-sm flex items-center gap-1.5 cursor-pointer">
              <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
              Edit
            </button>

            <button (click)="sendReminder()" *ngIf="subscription?.status === 'EXPIRING_SOON'" class="px-4 py-2 bg-surface-50 text-surface-600 rounded-xl border border-surface-200 hover:bg-white hover:border-amber-500 hover:text-amber-600 transition-all text-[11px] font-medium  tracking-tight shadow-sm flex items-center gap-1.5 cursor-pointer">
              <svg class="size-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Remind
            </button>

            <button (click)="confirmDelete()" class="px-4 py-2 bg-surface-50 text-surface-600 rounded-xl border border-surface-200 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 transition-all text-[11px] font-medium  tracking-tight shadow-sm flex items-center gap-1.5 cursor-pointer">
              <svg class="size-3.5 text-surface-400 group-hover:text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              Cancel
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          <!-- Left Column: Core Data -->
          <div class="lg:col-span-8 space-y-4">

            <!-- Service Details Card -->
            <div class="bg-white border border-surface-200 rounded-xl p-6 shadow-sm group/card transition-all duration-300">
              <div class="flex flex-col md:flex-row gap-6">
                <div class="size-16 rounded-xl bg-surface-50 border border-surface-100 flex items-center justify-center text-xl font-medium text-emerald-600 shadow-inner shrink-0">
                  {{(subscription?.name || 'S')[0].toUpperCase()}}
                </div>

                <div class="flex-1 space-y-4">
                  <div>
                    <h2 class="text-xl font-medium tracking-tight text-surface-950  mb-2">
                      {{subscription?.name}}
                    </h2>
                    <div class="flex flex-wrap gap-2 items-center">
                      <span class="px-2.5 py-1 bg-surface-50 text-surface-600 font-medium text-[9px]  tracking-wide rounded border border-surface-100">
                        {{subscription?.provider}}
                      </span>
                      <span class="px-2.5 py-1 bg-white text-emerald-500 font-medium text-[9px]  tracking-wide rounded border border-emerald-100">
                        {{subscription?.plan}}
                      </span>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                    <div class="space-y-1">
                      <p class="text-[9px] font-medium text-surface-400  tracking-wide">Customer Entity</p>
                      <p class="text-xs font-medium text-surface-900">{{subscription?.customer_name}}</p>
                      <p class="text-[10px] text-surface-400 font-medium">{{subscription?.customer_email}}</p>
                    </div>
                    <div class="space-y-1">
                      <p class="text-[9px] font-medium text-surface-400  tracking-wide">Billing Method</p>
                      <p class="text-xs font-medium text-emerald-600 ">{{subscription?.payment_type}}</p>
                      <p class="text-[10px] text-surface-400 font-medium">{{subscription?.auto_renew ? 'Automatic Renewal' : 'Manual Renewal Only'}}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Performance Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="bg-white border border-surface-200 rounded-xl p-5 shadow-sm">
                <h3 class="text-[9px] font-medium text-surface-400  tracking-wide mb-4">System Availability</h3>
                <div class="flex items-end justify-between">
                   <div class="space-y-1">
                      <p class="text-2xl font-medium text-surface-950 leading-none tabular-nums font-mono">99.98%</p>
                      <p class="text-[9px] font-medium text-emerald-500  tracking-tight">Active Uptime Score</p>
                   </div>
                   <div class="flex gap-0.5 h-8">
                      <div *ngFor="let i of [1,2,3,4,5,6,7,8,9,10]" class="w-1.5 bg-emerald-100 rounded-sm self-end" [style.height.%]="20 + (i * 8)"></div>
                   </div>
                </div>
              </div>
              <div class="bg-white border border-surface-200 rounded-xl p-5 shadow-sm">
                <h3 class="text-[9px] font-medium text-surface-400  tracking-wide mb-4">Security Compliance</h3>
                <div class="flex items-center gap-4">
                   <div class="size-10 rounded-full border-4 border-emerald-500 border-t-emerald-100 flex items-center justify-center">
                      <span class="text-[9px] font-medium text-emerald-600">A+</span>
                   </div>
                   <div class="space-y-0.5">
                      <p class="text-xs font-medium text-surface-900  tracking-tight">SOC2 Type II</p>
                      <p class="text-[9px] font-medium text-surface-400 ">Verified Infrastructure</p>
                   </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column: Fiscal & Temporal -->
          <div class="lg:col-span-4 space-y-4">
            
            <!-- Fiscal Card -->
            <div class="bg-white border border-surface-200 rounded-xl p-5 shadow-sm relative overflow-hidden group/fiscal">
              <div class="absolute -right-10 -top-10 size-40 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none group-hover/fiscal:scale-125 transition-all duration-1000"></div>
              
              <div class="relative z-10 space-y-5">
                <div class="space-y-1">
                  <p class="text-[9px] font-medium text-surface-400  tracking-wide">Recurring Plan Cost</p>
                  <h3 class="text-3xl font-medium tabular-nums text-surface-950 flex items-baseline tracking-tighter">
                    <span class="text-sm text-emerald-600 mr-1.5 font-medium">₹</span>
                    {{subscription?.monthly_cost | number}}
                    <span class="text-[10px] text-surface-400 font-medium ml-2  tracking-wide">/ Month</span>
                  </h3>
                </div>
<div class="space-y-2">
                  <div class="p-3 bg-surface-50 rounded-lg border border-surface-100 flex justify-between items-center">
                    <p class="text-[8px] font-medium text-surface-400  tracking-wide">Total Investment</p>
                    <p class="text-xs font-medium text-surface-900 font-mono">{{subscription?.total_cost | currency}}</p>
                  </div>
                  
                  <div class="p-3 bg-emerald-50 rounded-lg border border-emerald-100 flex items-center justify-between">
                    <p class="text-[8px] font-medium text-emerald-600  tracking-wide">Service Status</p>
                    <p class="text-[9px] font-medium text-emerald-600  tracking-wide">ACTIVE</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Temporal Matrix -->
            <div class="bg-white border border-surface-200 rounded-xl p-5 shadow-sm space-y-4">
              <h3 class="text-[9px] font-medium tracking-wide text-surface-400 ">Subscription Timeline</h3>

              <div class="space-y-4 relative pl-4 border-l-2 border-surface-50 ml-2">
                <div class="relative">
                  <div class="absolute -left-[21px] top-1.5 size-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/20"></div>
                  <p class="text-[8px] font-medium text-surface-400  tracking-wide mb-0.5">Activation</p>
                  <p class="text-xs font-medium text-surface-900 font-mono">{{subscription?.start_date | date:'MMM dd, yyyy'}}</p>
                </div>

                <div class="relative">
                  <div class="absolute -left-[21px] top-1.5 size-2 rounded-full bg-surface-200"></div>
                  <p class="text-[8px] font-medium text-surface-400  tracking-wide mb-0.5">Termination</p>
                  <p class="text-xs font-medium text-surface-900 font-mono">{{subscription?.end_date | date:'MMM dd, yyyy'}}</p>
                </div>
              </div>

              <div class="pt-2">
                <div class="flex items-center gap-3 bg-surface-50 p-3 rounded-lg border border-surface-100">
                  <div [class]="subscription?.auto_renew ? 'bg-emerald-500' : 'bg-surface-300'" class="size-1.5 rounded-full shadow-sm"></div>
                  <div class="space-y-0.5">
                    <span class="block text-[8px] font-medium  tracking-wide text-surface-400">Renewal Protocol</span>
                    <span class="text-[10px] font-medium tracking-wide text-surface-900 ">
                      {{subscription?.auto_renew ? 'Auto Renewal' : 'Manual Payment'}}
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
  `,
  styles: [`
    :host { font-family: 'Inter', 'system-ui', sans-serif; }
    .status-active { background: #f0fdf4; color: #166534; border-color: #bbf7d0; }
    .status-expiring { background: #fffbeb; color: #92400e; border-color: #fef3c7; }
    .status-expired { background: #fef2f2; color: #991b1b; border-color: #fee2e2; }
    .status-default { background: #f8fafc; color: #334155; border-color: #e2e8f0; }
  `]
})
export class SubscriptionViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private subscriptionService = inject(SubscriptionService);
  private toast = inject(ToastService);

  subscription: Subscription | null = null;

  async ngOnInit() {
    this.route.params.subscribe(async params => {
      const idStr = params['id'];
      if (idStr) {
        const id = +idStr;
        this.subscription = await this.subscriptionService.getSubscriptionById(id);
        if (!this.subscription) {
          this.toast.show('Subscription Not Found', 'error');
          this.goBack();
        }
      }
    });
  }

  goBack() {
    this.router.navigate(['/subscriptions']);
  }

  edit() {
    if (this.subscription) {
      this.router.navigate(['/subscriptions/edit', this.subscription.id]);
    }
  }

  async sendReminder() {
    if (this.subscription) {
      const success = await this.subscriptionService.sendReminder(this.subscription.id);
      if (success) {
        this.toast.show('Service renewal reminder sent', 'success');
      } else {
        this.toast.show('Failed to send reminder', 'error');
      }
    }
  }

  async confirmDelete() {
    if (this.subscription && confirm('Are you sure you want to cancel this subscription? This action cannot be undone.')) {
      const success = await this.subscriptionService.deleteSubscription(this.subscription.id);
      if (success) {
        this.toast.show('Subscription cancelled successfully', 'success');
        this.goBack();
      } else {
        this.toast.show('Cancellation failed', 'error');
      }
    }
  }

  getStatusClass(status?: string): string {
    switch (status) {
      case 'ACTIVE': return 'status-active';
      case 'EXPIRING_SOON': return 'status-expiring';
      case 'EXPIRED': return 'status-expired';
      default: return 'status-default';
    }
  }
}
