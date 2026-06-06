import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { ReportService } from '../../../core/services/report.service';

import { Router } from '@angular/router';

type ReportType = 'Company' | 'Salary' | 'Attendance' | 'Employee' | 'EmployeeAssets' | 'CompanyAssets' | 'Subscription' | 'Contract Master' | 'RA Billing' | 'AMC Contract' | 'Revenue';

@Component({
  selector: 'app-report-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    CardComponent,
    ButtonComponent,
    InputComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h1 class="text-[22px] font-medium text-surface-900 tracking-wide" style="letter-spacing:-0.01em;">System Reports</h1>
            <p class="text-[12px] text-surface-400 mt-0.5">Cross-Entity Performance Audits and Data Extracts</p>
          </div>
        </div>

      <div class="space-y-5">
      <!-- Controls Card -->
      <div class="bg-white border border-surface-200 rounded-xl p-4 md:p-6 shadow-sm space-y-6">
         
         <!-- Tabs -->
         <div>
            <div class="flex flex-row items-center justify-between gap-4 mb-4">
                <h3 class="text-xs font-medium text-surface-400  tracking-wide flex items-center gap-2">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 6h16M4 10h16M4 14h16M4 18h16" stroke-width="2"/></svg>
                    Report Domain
                </h3>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                <div *ngFor="let tab of tabs" 
                    (click)="setActiveTab(tab)"
                    class="relative cursor-pointer select-none rounded-xl border-2 p-3 transition-all duration-200 hover:shadow-md active:scale-[0.97]"
                    [ngClass]="activeTab === tab 
                      ? 'bg-primary-50 border-primary-400 shadow-sm shadow-primary-100/50' 
                      : 'bg-white border-surface-200 hover:border-surface-300 hover:bg-surface-50'">
                  <div class="flex items-center gap-2.5">
                    <div class="size-8 rounded-lg flex items-center justify-center text-xs font-medium shrink-0"
                         [ngClass]="activeTab === tab ? 'bg-primary-100 text-primary-700' : 'bg-surface-100 text-surface-500'">
                      {{getTabInitials(tab)}}
                    </div>
                    <div class="min-w-0"> 
                      <p class="text-[12px] font-medium leading-tight truncate tracking-wide"
                         [ngClass]="activeTab === tab ? 'text-primary-800' : 'text-surface-700'">
                        {{getTabDisplayName(tab)}}
                      </p>
                      <p class="text-[10px] font-medium  tracking-wide mt-0.5"
                         [ngClass]="activeTab === tab ? 'text-primary-500' : 'text-surface-400'">
                        {{tab}}
                      </p>
                    </div>
                  </div>
                  <div *ngIf="activeTab === tab" 
                       class="absolute -top-1.5 -right-1.5 size-5 bg-primary-500 rounded-full flex items-center justify-center shadow-sm">
                    <svg class="size-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
            </div>
         </div>

         <div class="h-px w-full bg-surface-100"></div>

         <!-- Filters -->
         <div class="flex flex-wrap items-end gap-4 md:gap-8">
             <div class="flex flex-col gap-1.5 w-full sm:w-auto">
                 <label class="text-[10px] font-medium text-surface-400  tracking-wide whitespace-nowrap px-1">Date From</label>
                 <input type="date" [(ngModel)]="filters.fromDate" 
                     class="w-full sm:w-48 bg-white border border-surface-200 px-3 py-2 rounded-xl text-surface-900 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all">
             </div>

             <div class="flex flex-col gap-1.5 w-full sm:w-auto">
                 <label class="text-[10px] font-medium text-surface-400  tracking-wide whitespace-nowrap px-1">Date To</label>
                 <input type="date" [(ngModel)]="filters.toDate" 
                     class="w-full sm:w-48 bg-white border border-surface-200 px-3 py-2 rounded-xl text-surface-900 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all">
             </div>

             <div class="flex items-center gap-3 w-full sm:w-auto sm:ml-auto">
                 <app-button class="flex-1 sm:flex-none" variant="secondary" (onClick)="resetFilters()">
                  <span class="text-[13px] font-medium text-white-500 tracking-wide">Reset</span></app-button>
                 <app-button class="flex-1 sm:flex-none" (onClick)="loadReport()">
                  <span class="text-[13px] font-medium text-white-500 tracking-wide">Generate</span></app-button>
             </div>
         </div>
      </div>

      <!-- Empty State (before Generate) -->
      <div *ngIf="!reportGenerated" class="bg-white border border-surface-200 rounded-xl shadow-sm overflow-hidden">
        <div class="flex flex-col items-center justify-center py-16 px-6 text-center">
          <div class="size-16 bg-surface-50 rounded-2xl flex items-center justify-center border border-dashed border-surface-200 mb-5">
            <svg class="size-8 text-surface-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 class="text-sm font-medium text-surface-900 mb-1">No Report Generated</h3>
          <p class="text-[11px] text-surface-400 font-medium max-w-xs">
            Select a report domain above, optionally set date filters, then click <strong class="text-primary-600 font-medium">Generate</strong> to view results.
          </p>
        </div>
      </div>

      <!-- Table View -->
      <div *ngIf="reportGenerated" class="bg-white border border-surface-200 rounded-xl shadow-sm overflow-hidden">
          <div class="px-5 py-4 border-b border-surface-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white">
             <h2 class="text-[10px] font-medium text-surface-900  tracking-wide">{{getTabDisplayName(activeTab)}} Records</h2>
             <span class="text-[10px] font-medium text-surface-500 bg-white px-2 py-1 rounded border border-surface-200">{{filteredData.length}} Results</span>
          </div>
          
          <div class="w-full overflow-x-auto custom-scrollbar">
              <app-table class="text-xs md:text-sm"
                [data]="filteredData"
                [columns]="activeColumns"
                (rowClick)="onRowClick($event)">
              </app-table>
          </div>
      </div>
    </div>
    </div>
  `,
  styles: [`
    :host { 
       display: block; 
    }
  `]
})
export class ReportListComponent implements OnInit {
  private reportService = inject(ReportService);
  private toast = inject(ToastService);
  private router = inject(Router);

  tabs: ReportType[] = ['Company', 'Salary', 'Attendance', 'Employee', 'EmployeeAssets', 'CompanyAssets', 'Subscription', 'Contract Master', 'RA Billing', 'AMC Contract', 'Revenue'];
  activeTab: ReportType = 'Company';
  reportGenerated = false;

  filters = {
    fromDate: '',
    toDate: ''
  };

  filteredData: any[] = [];
  activeColumns: any[] = [];

  ngOnInit() {
    // Report data is only loaded when user clicks Generate
  }

  setActiveTab(tab: ReportType) {
    this.activeTab = tab;
    // Report data is only loaded when user clicks Generate
  }

  getTabInitials(tab: ReportType): string {
    const display = this.getTabDisplayName(tab);
    return display.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }

  getTabDisplayName(tab: ReportType): string {
    const map: Record<ReportType, string> = {
      'Company': 'Enterprise Profile',
      'Salary': 'Payroll Insights',
      'Attendance': 'Presence Tracking',
      'Employee': 'Staff Directory',
      'EmployeeAssets': 'Resource Allocation',
      'CompanyAssets': 'Inventory Master',
      'Subscription': 'Platform Tiers',
      'Contract Master': 'Agreement Registry',
      'RA Billing': 'Revenue Analysis',
      'AMC Contract': 'Service Agreements',
      'Revenue': 'Financial Summary'
    };
    return map[tab] || tab;
  }

  loadReport() {
    this.activeColumns = this.reportService.getColumnConfig(this.activeTab);
    let serviceKey = this.activeTab as string;
    if (this.activeTab === 'Contract Master') serviceKey = 'Contracts';
    if (this.activeTab === 'RA Billing') serviceKey = 'RABilling';
    if (this.activeTab === 'AMC Contract') serviceKey = 'AMCContract';

    this.reportGenerated = true;
    this.reportService.getReportData(serviceKey, this.filters.fromDate, this.filters.toDate).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.filteredData = res.data;
          if (this.filters.fromDate || this.filters.toDate) {
            this.toast.show(`${this.activeTab} report filtered`, 'success');
          }
        }
      },
      error: () => this.toast.show('Failed to load report data', 'error')
    });
  }

  resetFilters() {
    this.filters = { fromDate: '', toDate: '' };
    this.activeTab = 'Company';
    this.filteredData = [];
    this.activeColumns = [];
    this.reportGenerated = false;
    this.toast.show('Filters reset', 'info');
  }

  onRowClick(row: any) {
    switch (this.activeTab) {
      case 'Company':
        this.router.navigate(['/companies', row.id]);
        break;
      case 'Salary':
        this.router.navigate(['/payroll/salary-structure']);
        break;
      case 'Attendance':
        this.router.navigate(['/attendance', row.id, 'insights']);
        break;
      case 'Employee':
        this.router.navigate(['/employees', row.id]);
        break;
      case 'EmployeeAssets':
        this.router.navigate(['/assets/employee', row.id]);
        break;
      case 'CompanyAssets':
        this.router.navigate(['/assets/company', row.id]);
        break;
      case 'Subscription':
        this.router.navigate(['/subscriptions', row.id]);
        break;
      case 'Contract Master':
        this.router.navigate(['/contracts', row.id]);
        break;
      case 'RA Billing':
        this.router.navigate(['/revenue/ra-bills', row.id]);
        break;
      case 'AMC Contract':
        this.router.navigate(['/amc', row.id]);
        break;
      case 'Revenue':
        this.router.navigate(['/revenue/ra-bills', row.id]);
        break;
    }
  }
}

