import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { SubscriptionService } from '../../../core/services/subscription.service';
import { Subscription } from '../../../core/models/subscription.model';

@Component({
  selector: 'app-subscription-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    ButtonComponent,
    ModalComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
           <h1 class="text-2xl font-semibold text-gray-900 tracking-tight">Service Subscriptions</h1>
           <p class="text-sm text-gray-500 font-medium mt-1">Manage and monitor all enterprise service subscriptions</p>
        </div>
        <div class="flex items-center gap-3">
          <button (click)="goToPlans()" class="px-5 py-2.5 bg-white text-gray-700 rounded-xl border border-gray-200 hover:bg-gray-50 transition-all text-sm font-semibold tracking-wide shadow-sm cursor-pointer">
            Service Plans
          </button>
          <button (click)="openAddModal()" class="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm bg-primary-600 text-white hover:bg-primary-700 active:scale-95 flex items-center gap-2 cursor-pointer">
            <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
            New Subscription
          </button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div *ngFor="let stat of [
          { label: 'Active Subscriptions', value: subscriptionService.activeSubscriptions().length, color: 'emerald', icon: 'check-circle', filter: 'ACTIVE' },
          { label: 'Expiring Soon', value: subscriptionService.expiringSubscriptions().length, color: 'amber', icon: 'clock', filter: 'EXPIRING_SOON' },
          { label: 'Expired Records', value: subscriptionService.expiredSubscriptions().length, color: 'rose', icon: 'x-circle', filter: 'EXPIRED' },
          { label: 'Total Managed', value: subscriptions().length, color: 'primary', icon: 'database', filter: 'all' }
        ]" class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer"
             [ngClass]="activeFilter() === stat.filter ? 'bg-' + stat.color + '-50 border-' + stat.color + '-200 ring-2 ring-' + stat.color + '-200' : 'bg-white border-surface-200'"
             (click)="setFilter(stat.filter)">
          <div class="flex justify-between items-start">
            <div class="size-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300" 
                 [ngClass]="activeFilter() === stat.filter ? 'bg-' + stat.color + '-100 text-' + stat.color + '-700' : 'bg-' + stat.color + '-50 text-' + stat.color + '-600'">
              <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <ng-container [ngSwitch]="stat.icon">
                  <ng-container *ngSwitchCase="'check-circle'"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></ng-container>
                  <ng-container *ngSwitchCase="'clock'"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></ng-container>
                  <ng-container *ngSwitchCase="'x-circle'"><path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></ng-container>
                  <ng-container *ngSwitchCase="'database'"><path stroke-linecap="round" stroke-linejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"/></ng-container>
                </ng-container>
              </svg>
            </div>
            <span class="text-[10px] font-medium px-2 py-0.5 rounded-full" 
                  [ngClass]="activeFilter() === stat.filter ? 'bg-' + stat.color + '-100 text-' + stat.color + '-800' : 'bg-' + stat.color + '-50 text-' + stat.color + '-600'">{{stat.label}}</span>
          </div>
          <div class="mt-4">
            <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{stat.value}}</p>
            <p class="text-xs font-medium text-surface-500  mt-2">{{stat.filter === 'all' ? 'Total Subscriptions' : stat.filter === 'ACTIVE' ? 'Active Services' : stat.filter === 'EXPIRING_SOON' ? 'Requires Attention' : 'Cancelled'}}</p>
          </div>
        </div>
      </div>

      <!-- High-Density Data Grid -->
      <div class="bg-white border border-surface-200 rounded-xl shadow-sm overflow-x-auto">
        <app-table 
          class="text-[11px]"
          [data]="filteredSubscriptions()" 
          [columns]="columns" 
          [actions]="actions"
          [rowDensity]="'compact'"
          (actionEvent)="handleAction($event)"
          (rowClick)="handleRowClick($event)">
        </app-table>
      </div>

      <!-- Delete Confirmation Modal -->
      <app-modal
        [isOpen]="isDeleteModalOpen"
        title="Cancel Subscription"
        (closeEvent)="closeDeleteModal()">
        <div class="p-5 text-center">
          <div class="size-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-3">
             <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <h3 class="text-sm font-medium text-surface-900 mb-1">Confirm Cancellation</h3>
          <p class="text-xs text-surface-500">Are you sure you want to cancel the subscription for <span class="font-medium text-surface-900">{{ itemToDelete?.name }}</span>? This action cannot be undone.</p>
        </div>
        <div footer class="flex justify-center gap-3 w-full p-4 bg-gray-50 border-t border-gray-100 rounded-b-2xl">
          <button (click)="closeDeleteModal()" class="px-5 py-2.5 bg-white text-gray-700 rounded-xl text-sm font-semibold tracking-wide border border-gray-200 hover:bg-gray-50 transition-all cursor-pointer shadow-sm">Keep Subscription</button>
          <button (click)="confirmDelete()" class="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm bg-rose-600 text-white hover:bg-rose-700 active:scale-95 cursor-pointer">Cancel Subscription</button>
        </div>
      </app-modal>
    </div>
  `,
  styles: [`
    :host { font-family: 'Inter', 'system-ui', sans-serif; }
  `]
})
export class SubscriptionListComponent implements OnInit {
  subscriptionService = inject(SubscriptionService);
  private toast = inject(ToastService);
  private router = inject(Router);

  isDeleteModalOpen = false;
  itemToDelete: any = null;

  activeFilter = signal<string>('all');
  subscriptions = this.subscriptionService.subscriptions;

  filteredSubscriptions = computed(() => {
    const subs = this.subscriptions();
    const filter = this.activeFilter();

    if (filter === 'all') return subs;
    if (filter === 'Subscription' || filter === 'Asset Purchase') {
      return subs.filter(s => s.payment_type === filter);
    }
    return subs.filter(s => s.status === filter);
  });

  filterOptions = [
    { label: 'All Subscriptions', value: 'all' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Expiring', value: 'EXPIRING_SOON' },
    { label: 'Expired', value: 'EXPIRED' },
    { label: 'Recurring Subscriptions', value: 'Subscription' },
    { label: 'One-time Purchases', value: 'Asset Purchase' }
  ];

  columns = [
    { key: 'name', label: 'Subscription Name', type: 'text', flex: '2' },
    { key: 'payment_type', label: 'Billing Cycle', type: 'badge', flex: '1' },
    { key: 'customer_name', label: 'Customer', type: 'text', flex: '1.5' },
    { key: 'plan', label: 'Plan / Tier', type: 'text', flex: '1' },
    { key: 'start_date', label: 'Start Date', type: 'date', flex: '1' },
    { key: 'end_date', label: 'End Date', type: 'date', flex: '1' },
    { key: 'monthly_cost', label: 'Monthly Cost', type: 'currency', flex: '1' },
    { key: 'status', label: 'Status', type: 'badge', flex: '0 0 130px' }
  ] as any[];

  actions = [
    { key: 'view', label: 'VIEW', icon: 'visibility' },
    { key: 'edit', label: 'EDIT', icon: 'edit' },
    { key: 'delete', label: 'DELETE', icon: 'delete' }
  ];

  ngOnInit() {
    this.subscriptionService.loadSubscriptions();
  }

  handleAction(event: any) {
    if (event.key === 'view') this.router.navigate(['/subscriptions', event.row.id]);
    else if (event.key === 'edit') this.router.navigate(['/subscriptions/edit', event.row.id]);
    else if (event.key === 'delete') this.promptDelete(event.row);
  }

  setFilter(filterValue: string) {
    this.activeFilter.set(filterValue);
  }

  goToPlans() {
    this.router.navigate(['/subscriptions/plans']);
  }

  handleRowClick(row: any) {
    this.router.navigate(['/subscriptions', row.id]);
  }

  openAddModal() {
    this.router.navigate(['/subscriptions/new']);
  }

  promptDelete(item: any) {
    this.itemToDelete = item;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.itemToDelete = null;
  }

  async confirmDelete() {
    if (this.itemToDelete) {
      const success = await this.subscriptionService.deleteSubscription(this.itemToDelete.id);
      if (success) {
        this.toast.show('Subscription cancelled successfully', 'success');
        this.closeDeleteModal();
      } else {
        this.toast.show('Cancellation failed', 'error');
      }
    }
  }
}




