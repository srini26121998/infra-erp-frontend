import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { CompanyService } from '../../../core/services/company.service';

@Component({
  selector: 'app-company-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ToastComponent,
    ButtonComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- PAGE HEADER -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Client Companies</h1>
              <p class="text-[12px] text-surface-400 mt-0.5">Manage partner organizations and billing entities</p>
            </div>
            <app-button (onClick)="openAddModal()">
              + Add Entity
            </app-button>
          </div>

          <!-- Desktop Table View -->
          <div class="hidden lg:block bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden flex flex-col">
            <div class="p-4 overflow-x-auto min-h-[300px]">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-surface-50 border-b border-surface-200">
                    <th class="p-4 text-[10px] font-medium text-surface-400  tracking-wide">Company Name</th>
                    <th class="p-4 text-[10px] font-medium text-surface-400  tracking-wide">Code</th>
                    <th class="p-4 text-[10px] font-medium text-surface-400  tracking-wide">Industry</th>
                    <th class="p-4 text-[10px] font-medium text-surface-400  tracking-wide">Plan</th>
                    <th class="p-4 text-[10px] font-medium text-surface-400  tracking-wide text-right">Total Spent</th>
                    <th class="p-4 text-[10px] font-medium text-surface-400  tracking-wide text-center">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-surface-100">
                  <tr *ngFor="let company of companies()" (click)="navigateToView(company.id)" class="group hover:bg-surface-50 cursor-pointer transition-colors duration-200">
                    <td class="p-4">
                      <div class="flex items-center gap-3">
                        <div class="size-10 rounded-lg bg-white text-surface-900 flex items-center justify-center font-medium text-sm  border border-surface-200">
                          {{ company.name.substring(0, 2) }}
                        </div>
                        <div>
                          <span class="block text-sm font-medium text-surface-900">{{ company.name }}</span>
                          <span class="block text-[10px] font-medium text-surface-400 mt-0.5">{{ company.location }}</span>
                        </div>
                      </div>
                    </td>
                    <td class="p-4">
                      <span class="px-2 py-1 bg-surface-100 border border-surface-200 rounded text-[10px] font-mono font-medium text-surface-600">{{ company.code }}</span>
                    </td>
                    <td class="p-4 text-xs font-medium text-surface-600">{{ company.industry }}</td>
                    <td class="p-4">
                       <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium  tracking-wide bg-white text-surface-900 border border-surface-200">
                          {{ company.subscriptionPlan }}
                       </span>
                    </td>
                    <td class="p-4 text-right">
                      <span class="text-sm font-medium text-surface-900 font-mono">{{ company.totalSpent | currency:'USD':'symbol':'1.0-0' }}</span>
                    </td>
                    <td class="p-4 text-center">
                      <div class="inline-flex items-center justify-center size-6 rounded-full" [ngClass]="{'bg-white text-emerald-600': company.status === 'Active', 'bg-white text-rose-600': company.status === 'Inactive'}">
                          <svg *ngIf="company.status === 'Active'" class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7" /></svg>
                          <svg *ngIf="company.status !== 'Active'" class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M6 18L18 6M6 6l12 12" /></svg>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Mobile Card View -->
          <div class="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div *ngFor="let company of companies()" (click)="navigateToView(company.id)" class="bg-white border border-surface-200 rounded-xl p-4 shadow-sm active:scale-95 transition-transform cursor-pointer relative overflow-hidden">
                <div class="absolute top-0 right-0 p-4 opacity-10">
                    <svg class="size-24 text-surface-900" fill="currentColor" viewBox="0 0 24 24"><path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"/></svg>
                </div>
                <div class="relative z-10 flex flex-col gap-4">
                    <div class="flex justify-between items-start">
                        <div class="flex items-center gap-3">
                            <div class="size-12 rounded-xl bg-white text-surface-900 flex items-center justify-center font-medium text-lg  border border-surface-200">
                                {{ company.name.substring(0, 2) }}
                            </div>
                            <div>
                                <span class="block text-base font-medium text-surface-900">{{ company.name }}</span>
                                <span class="block text-xs font-medium text-surface-500">{{ company.code }}</span>
                            </div>
                        </div>
                         <div class="inline-flex items-center justify-center size-6 rounded-full" [ngClass]="{'bg-white text-emerald-600': company.status === 'Active', 'bg-white text-rose-600': company.status === 'Inactive'}">
                            <svg *ngIf="company.status === 'Active'" class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7" /></svg>
                            <svg *ngIf="company.status !== 'Active'" class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M6 18L18 6M6 6l12 12" /></svg>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4 py-4 border-t border-surface-100 border-dashed">
                        <div>
                            <span class="block text-[10px] font-medium text-surface-400  tracking-wide">Plan</span>
                            <span class="block text-xs font-medium text-surface-700 mt-1">{{ company.subscriptionPlan }}</span>
                        </div>
                        <div class="text-right">
                            <span class="block text-[10px] font-medium text-surface-400  tracking-wide">Total Spent</span>
                            <span class="block text-sm font-medium text-surface-900 font-mono mt-1">{{ company.totalSpent | currency:'USD':'symbol':'1.0-0' }}</span>
                        </div>
                    </div>

                    <div class="flex items-center justify-between text-xs font-medium text-surface-900  tracking-wider">
                        <span>View Details</span>
                        <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                    </div>
                </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  `
})
export class CompanyListComponent implements OnInit {
  private router = inject(Router);
  private companyService = inject(CompanyService);
  private toast = inject(ToastService);

  companies = this.companyService.companies;

  ngOnInit() {
    this.companyService.fetchCompanies().subscribe();
  }

  navigateToView(id: string) {
    this.router.navigate(['/companies', id]);
  }

  openAddModal() {
    this.router.navigate(['/companies/new']);
  }
}




