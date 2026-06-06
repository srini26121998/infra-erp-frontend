import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CompanyService, Company } from '../../../core/services/company.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';

@Component({
  selector: 'app-company-view',
  standalone: true,
  imports: [CommonModule, ToastComponent],
  template: `
    <app-toast></app-toast>
    <div *ngIf="company" class="min-h-screen font-sans pb-10" style="font-family: 'Inter', sans-serif;">
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- Header Section -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

            <div>
              <h1 class="text-[22px] font-medium text-surface-900">
                {{company.name}}
              </h1>
              <div class="flex items-center gap-2 mt-0.5">
                <span class="text-[12px] text-surface-400">{{company.code}}</span>
                <span class="text-[12px] text-surface-300">·</span>
                <span class="text-[12px] text-surface-400">{{company.industry}}</span>
                <span [ngClass]="getStatusBadgeClass(company.status)"
                      class="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide border whitespace-nowrap">
                  {{company.status}}
                </span>
              </div>
            </div>

            <div class="flex flex-wrap gap-1.5">
              <button (click)="editCompany()"
                      class="px-5 py-2.5 bg-white border border-surface-200 rounded-xl text-xs font-medium  text-surface-900 tracking-wider transition-all hover:bg-surface-50 active:scale-95 flex items-center gap-2">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Edit
              </button>
              <button (click)="promptDelete()"
                      class="px-5 py-2.5 bg-white border border-surface-200 rounded-xl text-xs font-medium  text-surface-900 tracking-wider transition-all hover:bg-surface-50 active:scale-95">
                Delete
              </button>
              <button (click)="goBack()"
                      class="px-5 py-2.5 bg-white border border-surface-200 rounded-xl text-xs font-medium  text-surface-900 tracking-wider transition-all hover:bg-surface-50 active:scale-95">
                Back
              </button>
            </div>
          </div>

          <!-- Main Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <!-- Left Column -->
            <div class="lg:col-span-2 space-y-6">

              <!-- Quick Stats -->
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                <div class="bg-white border border-surface-200 rounded-xl p-4 shadow-sm">
                  <p class="text-[13px] font-medium text-surface-500 tracking-wide mb-1">Monthly Cost</p>
                  <p class="text-[26px] font-medium text-surface-900 leading-none">
                    {{company.monthlyCost | currency:'USD':'symbol':'1.0-0'}}
                  </p>
                </div>

                <div class="bg-white border border-surface-200 rounded-xl p-4 shadow-sm">
                  <p class="text-[13px] font-medium text-surface-500 tracking-wide mb-1">Annual Cost</p>
                  <p class="text-[26px] font-medium text-surface-900 leading-none">
                    {{company.annualCost | currency:'USD':'symbol':'1.0-0'}}
                  </p>
                </div>

                <div class="bg-white border border-surface-200 rounded-xl p-4 shadow-sm">
                  <p class="text-[13px] font-medium text-surface-500 tracking-wide mb-1">Total Spent</p>
                  <p class="text-[26px] font-medium text-surface-900 leading-none">
                    {{company.totalSpent | currency:'USD':'symbol':'1.0-0'}}
                  </p>
                </div>

              </div>

              <!-- Company Profile -->
              <div class="bg-white border border-surface-200 rounded-xl p-8 shadow-sm">

                <h2 class="text-sm font-medium text-surface-900 tracking-wide mb-6 flex items-center gap-2">
                  <span class="flex items-center justify-center size-8 rounded-lg bg-white text-surface-900 border border-surface-200">&#x1F3E2;</span>
                  Company Profile
                </h2>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">

                  <div>
                    <label class="block text-xs font-medium text-surface-400 tracking-wide mb-1">
                      CEO / Head
                    </label>
                    <p class="text-surface-900 font-medium text-[12px]">
                      {{company.head || '-'}}
                    </p>
                  </div>

                  <div>
                    <label class="block text-xs font-medium text-surface-400 tracking-wide mb-1">
                      Email Address
                    </label>
                    <p class="text-surface-900 font-medium text-[12px] hover:text-surface-600 hover:underline cursor-pointer transition-colors">
                      {{company.email}}
                    </p>
                  </div>

                  <div>
                    <label class="block text-xs font-medium text-surface-400 tracking-wide mb-1">
                      Phone Number
                    </label>
                    <p class="text-surface-900 font-medium text-[12px]">
                      {{company.phone}}
                    </p>
                  </div>

                  <div>
                    <label class="block text-xs font-medium text-surface-400 tracking-wide mb-1">
                      Location
                    </label>
                    <p class="text-surface-900 font-medium text-[12px]">
                      {{company.location}}
                    </p>
                  </div>

                </div>
              </div>

            </div>

            <!-- Right Column -->
            <div class="space-y-6">

              <div class="bg-white rounded-xl p-6 border border-surface-200 shadow-sm">

                <h2 class="text-sm font-medium text-surface-900 tracking-wide mb-6">
                  Subscription Plan
                </h2>

                <div class="space-y-4">

                  <div class="flex items-center justify-between p-3 bg-white rounded-xl border border-surface-200">
                    <span class="text-[12px] font-medium text-surface-500 tracking-wide">
                      Current Plan
                    </span>
                    <span class="text-[12px] font-medium text-surface-900">
                      {{company.subscriptionPlan || 'Standard'}}
                    </span>
                  </div>

                  <div class="flex items-center justify-between p-3 bg-white rounded-xl border border-surface-200">
                    <span class="text-[12px] font-medium text-surface-500 tracking-wide">
                      Billing Cycle
                    </span>
                    <span class="text-[12px] font-medium text-surface-900">
                      {{company.billingCycle || 'Monthly'}}
                    </span>
                  </div>

                </div>

              </div>

            </div>

          </div>

          <!-- Delete Modal -->
          <div *ngIf="isDeleteModalOpen"
               class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-50/50">

            <div class="bg-white rounded-xl border border-surface-200 shadow-sm max-w-sm w-full p-6 space-y-4">

              <h3 class="text-base font-medium text-surface-900">
                Confirm Deletion
              </h3>

              <p class="text-xs text-surface-500">
                Are you sure you want to delete
                <span class="font-medium text-surface-900">
                  {{company.name}}
                </span>?
                This action cannot be undone.
              </p>

              <div class="flex flex-wrap gap-2 justify-end pt-2">

                <button (click)="cancelDelete()"
                        class="px-4 py-2 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  text-surface-400 tracking-wider transition-all hover:text-surface-900 hover:bg-surface-50">
                  Cancel
                </button>

                <button (click)="confirmDelete()"
                        class="px-4 py-2 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  text-surface-400 tracking-wider transition-all hover:text-surface-900 hover:bg-surface-50">
                  Delete
                </button>

              </div>

            </div>

          </div>

        </div>
      </div>
    </div>
  `
})
export class CompanyViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private companyService = inject(CompanyService);
  private toast = inject(ToastService);

  company: Company | undefined;
  isDeleteModalOpen = false;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.companyService.getCompanyById(id).subscribe(company => {
        this.company = company;
      });
    }
  }

  editCompany() {
    if (this.company) {
      this.router.navigate(['/companies', this.company.id, 'edit']);
    }
  }

  goBack() {
    this.router.navigate(['/companies']);
  }

  promptDelete() {
    this.isDeleteModalOpen = true;
  }

  cancelDelete() {
    this.isDeleteModalOpen = false;
  }

  confirmDelete() {
    if (this.company) {
      this.companyService.deleteCompany(this.company.id).subscribe(() => {
        this.toast.show('Company deleted successfully', 'success');
        this.router.navigate(['/companies']);
      });
    }
  }

  getStatusBadgeClass(status: string) {
    switch (status) {
      case 'Active': return 'bg-white text-emerald-600 border-surface-200';
      case 'Inactive': return 'bg-white text-rose-600 border-surface-200';
      case 'Pending': return 'bg-white text-amber-600 border-surface-200';
      default: return 'bg-surface-50 text-surface-600 border-surface-100';
    }
  }
}
