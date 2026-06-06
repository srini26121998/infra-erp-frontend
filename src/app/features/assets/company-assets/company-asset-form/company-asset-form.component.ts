import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AssetService, CompanyAsset } from '../../../../core/services/asset.service';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { InputComponent } from '../../../../shared/ui/input/input.component';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../../shared/ui/toast/toast.component';
import { StepperComponent, Step } from '../../../../shared/ui/stepper/stepper.component';
import { ModalComponent } from '../../../../shared/ui/modal/modal.component';

@Component({
  selector: 'app-company-asset-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ButtonComponent,
    InputComponent,
    ToastComponent,
    StepperComponent,
    ModalComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-4">
          <button (click)="goBack()" class="size-10 rounded-xl bg-white border border-surface-200 flex items-center justify-center hover:bg-surface-50 transition-all active:scale-95 group shadow-sm">
            <svg class="size-5 group-hover:-translate-x-1 transition-transform text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div class="space-y-0.5">
            <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">
              {{ isViewMode ? 'Asset Details' : (isEditMode ? 'Edit Asset' : 'Add New Asset') }}
            </h1>
            <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">
              {{ isViewMode ? 'Detailed information about the enterprise asset' : 'Configure asset specifications and vendor protocols' }}
            </p>
          </div>
        </div>
        <div *ngIf="isViewMode" class="flex flex-wrap items-center gap-3 bg-white p-2 rounded-xl border border-surface-100 shadow-sm">
            <app-button variant="secondary" (onClick)="startModification()">
               Modify Asset
            </app-button>
            <app-button variant="danger" (onClick)="promptDelete(asset)">
               Delete Asset
            </app-button>
        </div>
      </div>

      <!-- View Mode -->
     <div *ngIf="isViewMode" class="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
        <div class="bg-white rounded-xl border border-surface-100 shadow-sm p-6 lg:p-8">
          <div class="flex items-center gap-6 border-b border-surface-100 pb-6 mb-8">
            <div class="size-14 rounded-xl bg-surface-50 flex items-center justify-center text-primary-600 border border-surface-200 shadow-sm">
              <svg class="size-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
              </svg>
            </div>
            <div class="space-y-1">
              <h3 class="text-xl font-medium text-surface-900 leading-none tracking-tight">{{asset.name}}</h3>
              <div class="flex items-center gap-2">
                <span class="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg text-[10px] font-medium  tracking-wide border border-emerald-100">{{asset.companyName}}</span>
                <span class="text-[10px] font-medium text-surface-400  tracking-wide">ID: {{asset.id}}</span>
              </div>
            </div>
            <div class="ml-auto text-right">
              <div class="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-xl border border-emerald-100 shadow-sm">
                <div class="size-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span class="text-[10px] font-medium  tracking-wide">{{asset.status}}</span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Total Investment</label>
              <p class="text-lg font-medium text-surface-900 tracking-tight">{{asset.totalSpent | currency:'INR'}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Monthly Cost</label>
              <p class="text-lg font-medium text-surface-900 tracking-tight">{{asset.monthlyCost | currency:'INR'}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Quantity</label>
              <p class="text-lg font-medium text-emerald-600 tracking-tight">{{asset.quantity}} Units</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Support Email</label>
              <p class="text-sm font-medium text-surface-900 tracking-tight">{{asset.email || 'N/A'}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Support Contact</label>
              <p class="text-sm font-medium text-surface-900 tracking-tight">{{asset.phoneNumber || 'N/A'}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Category</label>
              <p class="text-sm font-medium text-surface-900 tracking-tight">{{asset.category}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Life Cycle</label>
              <p class="text-sm font-medium text-surface-900 tracking-tight">{{asset.companyStatus}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Activation Date</label>
              <p class="text-sm font-medium text-surface-900 tracking-tight">{{asset.activationDate | date}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Warranty Expiry</label>
              <p class="text-sm font-medium text-rose-600 tracking-tight">{{asset.warrantyExpiry | date}}</p>
            </div>
          </div>

          <div class="mt-8 pt-8 border-t border-surface-100">
            <div class="space-y-2">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Service Location</label>
              <p class="text-sm text-surface-600 leading-relaxed font-medium">{{asset.address || 'N/A'}}</p>
            </div>
          </div>
        </div>
     </div>

      <!-- Edit/Add Mode: Stepper -->
     <app-stepper 
        *ngIf="!isViewMode"
        [steps]="steps"
        [(activeIndex)]="activeStepIndex"
        (complete)="save()">

        <form #f="ngForm" class="space-y-6 py-2">
          <!-- STEP 1: Provider Details -->
          <div *ngIf="activeStepIndex === 0" class="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div class="bg-white rounded-xl border border-surface-100 shadow-sm p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <app-input
                label="Vendor Name"
                [(ngModel)]="asset.companyName"
                name="companyName"
                [required]="true"
                [error]="errors['companyName']"
                placeholder="e.g. Dell Technologies"
                (ngModelChange)="validateStep(0)">
              </app-input>

              <app-input
                label="Support Email"
                [(ngModel)]="asset.email"
                name="email"
                [required]="true"
                [error]="errors['email']"
                placeholder="support@vendor.com"
                (ngModelChange)="validateStep(0)">
              </app-input>

              <app-input
                label="Support Contact"
                [(ngModel)]="asset.phoneNumber"
                name="phoneNumber"
                [required]="true"
                [error]="errors['phoneNumber']"
                placeholder="10-digit primary contact"
                (ngModelChange)="validateStep(0)">
              </app-input>

              <app-input
                label="Vendor Address"
                [(ngModel)]="asset.address"
                name="address"
                [required]="true"
                [error]="errors['address']"
                placeholder="Full regional headquarters address"
                (ngModelChange)="validateStep(0)">
              </app-input>
            </div>
          </div>

          <!-- STEP 2: Asset Details -->
          <div *ngIf="activeStepIndex === 1" class="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white p-6 rounded-xl border border-surface-100 shadow-sm">
              <app-input
                label="Asset Name"
                [(ngModel)]="asset.name"
                name="assetName"
                [required]="true"
                [error]="errors['name']"
                placeholder="e.g. XPS 15 Pro Laptop"
                (ngModelChange)="validateStep(1)">
              </app-input>

              <app-input
                label="Category"
                [(ngModel)]="asset.category"
                name="category"
                [required]="true"
                [error]="errors['category']"
                placeholder="e.g. Laptop / Monitor"
                (ngModelChange)="validateStep(1)">
              </app-input>

              <app-input
                label="Quantity"
                type="number"
                [(ngModel)]="asset.quantity"
                name="quantity"
                [required]="true"
                [error]="errors['quantity']"
                (ngModelChange)="validateStep(1)">
              </app-input>
            </div>
          </div>

          <!-- STEP 3: Financials -->
          <div *ngIf="activeStepIndex === 2" class="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white p-6 rounded-xl border border-surface-100 shadow-sm">
              <app-input
                label="Monthly Cost"
                type="number"
                [(ngModel)]="asset.monthlyCost"
                name="monthlyCost"
                (ngModelChange)="validateStep(2)">
              </app-input>

              <app-input
                label="Subscription Plan"
                [(ngModel)]="asset.subscriptionPlan"
                name="subscriptionPlan"
                placeholder="e.g. Enterprise Gold"
                (ngModelChange)="validateStep(2)">
              </app-input>

              <div class="space-y-1">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide block mb-1">
                  Billing Frequency
                </label>
                <select
                  [(ngModel)]="asset.billingCycle"
                  name="billingCycle"
                  (change)="validateStep(2)"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl h-11 px-3 text-xs font-medium text-surface-900 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all">
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Annually">Annually</option>
                </select>
              </div>
            </div>
          </div>

          <!-- STEP 4: Dates & Status -->
          <div *ngIf="activeStepIndex === 3" class="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div class="bg-white rounded-xl border border-surface-100 shadow-sm p-6 grid grid-cols-1 md:grid-cols-5 gap-6">
              <app-input
                label="Purchase Date"
                type="date"
                [(ngModel)]="asset.purchaseDate"
                name="purchaseDate"
                [required]="true"
                (ngModelChange)="validateStep(3)"
                size="sm"
                [noMargin]="true">
              </app-input>

              <app-input
                label="Warranty Expiry"
                type="date"
                [(ngModel)]="asset.warrantyExpiry"
                name="warrantyExpiry"
                [required]="true"
                (ngModelChange)="validateStep(3)"
                size="sm"
                [noMargin]="true">
              </app-input>

              <app-input
                label="Activation Date"
                type="date"
                [(ngModel)]="asset.activationDate"
                name="activationDate"
                size="sm"
                [noMargin]="true">
              </app-input>

              <app-input
                label="Renewal Date"
                type="date"
                [(ngModel)]="asset.renewalDate"
                name="renewalDate"
                size="sm"
                [noMargin]="true">
              </app-input>

              <div class="space-y-1">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide block mb-1">
                  Asset Status
                </label>
                <select
                  [(ngModel)]="asset.status"
                  name="status"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl h-10 px-3 text-xs font-medium text-surface-900 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all">
                  <option value="Active">Active</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Decommissioned">Decommissioned</option>
                </select>
              </div>
            </div>
          </div>
        </form>
      </app-stepper>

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
  styles: [`
    :host { display: block; min-height: 100vh; }
  `]
})
export class CompanyAssetFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private assetService = inject(AssetService);
  private toast = inject(ToastService);

  isEditMode = false;
  isViewMode = false;
  activeStepIndex = 0;
  isLoading = false;

  steps: Step[] = [
    { label: 'Vendor', icon: 'business' },
    { label: 'Specifications', icon: 'devices' },
    { label: 'Financials', icon: 'payments', isValid: true },
    { label: 'Deployment', icon: 'auto_awesome', isValid: true }
  ];

  asset: any = {
    id: 0,
    companyName: '',
    email: '',
    phoneNumber: '',
    name: '',
    category: '',
    quantity: 0,
    purchaseDate: '',
    warrantyExpiry: '',
    address: '',
    status: 'Active',
    companyStatus: 'Active',
    monthlyCost: 0,
    annualCost: 0,
    totalSpent: 0,
    subscriptionPlan: '',
    billingCycle: 'Monthly',
    activationDate: '',
    renewalDate: ''
  };
  errors: any = {};
  isDeleteModalOpen = false;
  assetToDelete: any = null;

  startModification() {
    this.isViewMode = false;
    this.isEditMode = true;
    // Pre-validate all steps since data is loaded
    this.steps.forEach((_, i) => this.validateStep(i));
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.assetService.getCompanyAssetById(id).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            const d = res.data;
            this.asset = {
              id: d.id,
              name: d.name,
              category: d.category,
              quantity: d.quantity,
              purchaseDate: d.purchase_date ? new Date(d.purchase_date).toISOString().split('T')[0] : '',
              warrantyExpiry: d.warranty_expiry ? new Date(d.warranty_expiry).toISOString().split('T')[0] : '',
              status: d.status,
              subscriptionPlan: d.subscription_plan,
              billingCycle: d.billing_cycle,
              monthlyCost: d.monthly_cost,
              annualCost: d.annual_cost,
              totalSpent: d.total_spent,
              activationDate: d.activation_date ? new Date(d.activation_date).toISOString().split('T')[0] : '',
              renewalDate: d.renewal_date ? new Date(d.renewal_date).toISOString().split('T')[0] : '',
              companyName: d.company_name,
              email: d.email,
              phoneNumber: d.phone_number,
              address: d.address,
              companyStatus: d.company_status || d.status
            };
            if (this.router.url.includes('/edit/')) {
              this.isEditMode = true;
              this.steps.forEach(s => s.isValid = true);
            } else {
              this.isViewMode = true;
            }
          } else {
            this.toast.show('Asset not found', 'error');
            this.goBack();
          }
        },
        error: () => {
          this.toast.show('Failed to fetch asset details', 'error');
          this.goBack();
        }
      });
    }
  }

  validateStep(index: number): boolean {
    this.errors = {};
    let isValid = true;
    if (index === 0) {
      if (!this.asset.companyName) { this.errors.companyName = 'Required'; isValid = false; }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!this.asset.email) {
        this.errors.email = 'Required'; isValid = false;
      } else if (!emailRegex.test(this.asset.email)) {
        this.errors.email = 'Invalid email format'; isValid = false;
      }

      const phoneRegex = /^\d{10}$/;
      if (!this.asset.phoneNumber) {
        this.errors.phoneNumber = 'Required'; isValid = false;
      } else if (!phoneRegex.test(this.asset.phoneNumber)) {
        this.errors.phoneNumber = 'Invalid 10-digit number'; isValid = false;
      }

      if (!this.asset.address) { this.errors.address = 'Required'; isValid = false; }
      this.steps[0].isValid = isValid;
    } else if (index === 1) {
      if (!this.asset.name) { this.errors.name = 'Required'; isValid = false; }
      if (!this.asset.category) { this.errors.category = 'Required'; isValid = false; }
      this.steps[1].isValid = isValid;
    } else {
      if (this.steps[index]) this.steps[index].isValid = true;
    }
    return isValid;
  }

  goBack() {
    this.router.navigate(['/assets/company']);
  }

  deactivateService() {
    if (confirm(`Are you sure you want to stop full service for ${this.asset.companyName}?`)) {
      this.assetService.deactivateCompanyService(this.asset.id).subscribe({
        next: (res) => {
          if (res.success) {
            this.asset.companyStatus = 'Inactive';
            this.toast.show('Service stopped', 'success');
          }
        },
        error: () => this.toast.show('Failed to deactivate service', 'error')
      });
    }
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
      this.isLoading = true;
      this.assetService.deleteCompanyAsset(this.assetToDelete.id).subscribe({
        next: (res) => {
          if (res.success) {
            this.toast.show('Asset purged successfully', 'success');
            this.isDeleteModalOpen = false;
            this.isLoading = false;
            setTimeout(() => this.goBack(), 1000);
          } else {
            this.isLoading = false;
          }
        },
        error: () => {
          this.toast.show('Failed to delete asset', 'error');
          this.isLoading = false;
        }
      });
    }
  }

  save() {
    if (this.validateStep(0) && this.validateStep(1)) {
      // Service (saveCompanyAsset) owns payload shaping & numeric coercion
      this.assetService.saveCompanyAsset(this.asset).subscribe({
        next: (res) => {
          if (res.success) {
            this.toast.show(this.isEditMode ? 'Asset updated' : 'Asset added', 'success');
            setTimeout(() => this.goBack(), 1500);
          } else {
            this.toast.show(res.message || 'Failed to save asset', 'error');
          }
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to save asset';
          this.toast.show(msg, 'error');
        }
      });
    } else {
      this.toast.show('Please complete required steps', 'error');
    }
  }
}
