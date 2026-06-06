import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { AssetService } from '../../../core/services/asset.service';

@Component({
  selector: 'app-company-assets',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TableComponent,
    CardComponent,
    ButtonComponent,
    ModalComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6">
        <div>
           <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">Company Assets</h1>
           <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">Manage and track enterprise infrastructure and fixed assets</p>
        </div>
        
        <!-- Controls -->
        <div class="flex flex-wrap items-center gap-3 bg-white p-2 rounded-xl border border-surface-100 shadow-sm">
          <button (click)="navigateToAdd()" class="px-4 py-2 bg-gradient-primary text-white rounded-xl text-[11px] font-medium  transition-all duration-200 shadow-sm hover:shadow-md hover:brightness-105 active:scale-[0.98] flex items-center gap-2">
            <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3.5"><path d="M12 4v16m8-8H4" /></svg>
            Add New Asset
          </button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <!-- Total Assets -->
        <div (click)="setFilter(null)" class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer" [ngClass]="!selectedFilter ? 'bg-primary-50 border-primary-200 ring-2 ring-primary-200' : 'bg-white border-surface-200'">
            <div class="flex justify-between items-start">
              <div class="size-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300" [ngClass]="!selectedFilter ? 'bg-primary-100 text-primary-700' : 'bg-surface-100 text-surface-700'">
                 <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
              </div>
              <span class="text-[10px] font-medium tracking-wider " [ngClass]="!selectedFilter ? 'text-primary-600' : 'text-surface-400'">Inventory Hub</span>
            </div>
            <div class="mt-4">
              <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ assetService.companyAssets().length }}</p>
              <p class="text-xs font-medium text-surface-500  mt-2">Total Managed Assets</p>
            </div>
        </div>

        <!-- Active Assets -->
        <div (click)="setFilter('Active')" class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer" [ngClass]="selectedFilter === 'Active' ? 'bg-emerald-50 border-emerald-200 ring-2 ring-emerald-200' : 'bg-white border-surface-200'">
            <div class="flex justify-between items-start">
              <div class="size-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300" [ngClass]="selectedFilter === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-50 text-emerald-600'">
                 <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <span class="text-[10px] font-medium px-2 py-0.5 rounded-full" [ngClass]="selectedFilter === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-50 text-emerald-600'">Active Services</span>
            </div>
            <div class="mt-4">
              <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ getActiveCount() }}</p>
              <p class="text-xs font-medium text-surface-500  mt-2">Fully Operational</p>
            </div>
        </div>

        <!-- Partner Vendors -->
        <div class="rounded-xl p-5 border bg-white border-surface-200 shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
            <div class="flex justify-between items-start">
              <div class="size-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                 <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
              </div>
              <span class="text-[10px] font-medium text-surface-400  tracking-wider">Vendor Ecosystem</span>
            </div>
            <div class="mt-4">
              <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ getVendorCount() }}</p>
              <p class="text-xs font-medium text-surface-500  mt-2">Service Providers</p>
            </div>
        </div>

        <!-- Total Investment -->
        <div class="rounded-xl p-5 border bg-white border-surface-200 shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
            <div class="flex justify-between items-start">
              <div class="size-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                 <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <span class="text-[10px] font-medium text-surface-400  tracking-wider">Capital Outlay</span>
            </div>
            <div class="mt-4">
              <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ getTotalInvestment() | currency }}</p>
              <p class="text-xs font-medium text-surface-500  mt-2">Total Asset Value</p>
            </div>
        </div>
      </div>

      <!-- Table Section -->
      <div class="mt-1">
        <app-table 
          [data]="filteredAssets" 
          [columns]="columns" 
          [actions]="tableActions"
          [emptyExportMessage]="'No company asset records available'"
          (action)="handleAction($event)"
          (rowClick)="handleRowClick($event)"
          class="text-xs md:text-sm">
        </app-table>
      </div>

      <!-- Delete Modal -->
      <app-modal
        [isOpen]="isDeleteModalOpen"
        title="Confirm Delete"
        (closeEvent)="closeDeleteModal()">
        <div class="p-6 text-center space-y-2">
          <div class="size-12 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto shadow-sm">
            <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </div>
          <h4 class="text-lg font-medium text-surface-900 tracking-tight leading-tight">Confirm Deletion</h4>
          <p class="text-sm text-surface-500 font-medium">
            Are you sure you want to delete <span class="text-rose-600 font-medium">{{assetToDelete?.name}}</span>? This action cannot be undone.
          </p>
        </div>
        <div footer class="flex justify-end gap-3 w-full">
          <app-button variant="secondary" (onClick)="closeDeleteModal()">Cancel</app-button>
          <app-button variant="danger" (onClick)="confirmDelete()" [disabled]="isLoading">
            {{ isLoading ? 'Deleting...' : 'Delete' }}
          </app-button>
        </div>
      </app-modal>
    </div>
  `,
  styles: []
})
export class CompanyAssetsComponent implements OnInit {
  public assetService = inject(AssetService);
  private router = inject(Router);
  private toast = inject(ToastService);

  isDeleteModalOpen = false;
  assetToDelete: any = null;
  selectedFilter: string | null = null;
  isLoading = false;

  columns = [
    { key: 'name', label: 'Asset Name', type: 'text', flex: '1.5' },
    { key: 'companyName', label: 'Vendor Name', type: 'text', flex: '1.5' },
    { key: 'email', label: 'Support Email', type: 'text', flex: '1.5' },
    { key: 'phoneNumber', label: 'Contact Number', type: 'text', flex: '1' },
    { key: 'subscriptionPlan', label: 'Plan', type: 'text', flex: '1' },
    { key: 'totalSpent', label: 'Total Investment', type: 'currency', flex: '1' },
    { key: 'status', label: 'Status', type: 'badge', flex: '0 0 130px' },
    { key: 'companyStatus', label: 'Life Cycle', type: 'badge', flex: '0 0 110px' }
  ] as any[];

  tableActions = [
    { key: 'view', label: 'View Details' },
    { key: 'edit', label: 'Edit Asset' },
    { key: 'delete', label: 'Delete Asset' }
  ];

  ngOnInit() {
    this.loadAssets();
  }

  loadAssets() {
    this.isLoading = true;
    this.assetService.getCompanyAssets().subscribe({
      next: () => this.isLoading = false,
      error: () => {
        this.toast.show('Failed to load assets', 'error');
        this.isLoading = false;
      }
    });
  }

  get filteredAssets() {
    const assets = this.assetService.companyAssets();
    if (!this.selectedFilter) return assets;
    return assets.filter(a => a.status === this.selectedFilter);
  }

  setFilter(status: string | null) {
    this.selectedFilter = this.selectedFilter === status ? null : status;
  }

  getActiveCount(): number {
    return this.assetService.companyAssets().filter(a => a.status === 'Active').length;
  }

  getVendorCount(): number {
    return new Set(this.assetService.companyAssets().map(a => a.companyName)).size;
  }

  getTotalInvestment(): number {
    return this.assetService.companyAssets().reduce((acc, a) => acc + (a.totalSpent || 0), 0);
  }

  handleRowClick(row: any) {
    this.router.navigate(['/assets/company', row.id]);
  }

  handleAction(event: { key: string, row: any }) {
    if (event.key === 'view') {
      this.router.navigate(['/assets/company', event.row.id]);
    } else if (event.key === 'edit') {
      this.router.navigate(['/assets/company/edit', event.row.id]);
    } else if (event.key === 'delete') {
      this.promptDelete(event.row);
    }
  }

  navigateToAdd() {
    this.router.navigate(['/assets/company/new']);
  }

  promptDelete(asset: any) {
    this.assetToDelete = asset;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.assetToDelete = null;
  }

  confirmDelete() {
    if (this.assetToDelete) {
      this.assetService.deleteCompanyAsset(this.assetToDelete.id).subscribe({
        next: () => {
          this.toast.show('Asset deleted successfully', 'success');
          this.closeDeleteModal();
        },
        error: () => this.toast.show('Failed to delete asset', 'error')
      });
    }
  }
}

