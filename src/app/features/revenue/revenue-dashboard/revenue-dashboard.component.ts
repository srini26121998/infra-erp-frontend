import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { RevenueService } from '../../../core/services/revenue.service';

@Component({
  selector: 'app-revenue-dashboard',
  standalone: true,
  imports: [
    CommonModule
  ],
  template: `
    <div class="min-h-screen bg-surface-50 p-4 sm:p-6 lg:p-8 font-sans text-surface-900 selection:bg-white">
      
      <div class="w-full mx-auto space-y-5 animate-in fade-in zoom-in-95 duration-500">

        <!-- PAGE HEADER -->
        <div class="mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h1 class="text-2xl font-medium text-surface-900 tracking-tight">Revenue Intelligence</h1>
            <p class="text-xs text-surface-400 mt-1 font-medium">Real-time fiscal performance and billing metrics</p>
          </div>
          <div class="flex items-center gap-2 bg-surface-50 px-3 py-1.5 rounded-lg border border-surface-100">
            <div class="size-1.5 rounded-full bg-surface-400 animate-pulse"></div>
            <p class="text-[10px] font-medium text-surface-500  tracking-wide leading-none">
              ASC 606 & IFRS 15 Compliant
            </p>
          </div>
        </div>

        <!-- KPI METRICS GRID -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div *ngFor="let metric of metrics()" class="bg-white rounded-xl border border-surface-200 p-4 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300">
            <div class="flex flex-col gap-2">
              <div class="flex items-center gap-2 text-surface-400">
                <span class="text-sm font-medium text-surface-500 tracking-wide">
                  {{ metric.title }}
                </span>
              </div>
              <div class="flex items-baseline gap-2">
                <h3 class="text-xl font-medium text-surface-900 leading-none tracking-tight tabular-nums">
                  <ng-container [ngSwitch]="metric.type">
                    <span *ngSwitchCase="'currency'">{{ metric.value | currency:'INR':'symbol':'1.0-0' }}</span>
                    <span *ngSwitchCase="'percentage'">{{ metric.value }}%</span>
                    <span *ngSwitchDefault>{{ metric.value }}</span>
                  </ng-container>
                </h3>
                <span class="text-xs font-medium" [class.text-emerald-500]="metric.trend === 'up'" [class.text-rose-500]="metric.trend === 'down'">
                  <svg *ngIf="metric.trend === 'up'" class="size-3 mr-0.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                  <svg *ngIf="metric.trend === 'down'" class="size-3 mr-0.5 inline rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                  {{ metric.change }}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- ANALYTICS & CONTENT ROW -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <!-- Recognition Methods -->
          <div class="bg-white rounded-xl border border-surface-200 p-6 shadow-sm">
            <div class="flex items-center gap-3 mb-6">
              <div class="size-6 rounded-lg bg-white text-surface-900 flex items-center justify-center font-medium text-[10px] border border-surface-200 shadow-sm">R</div>
              <h3 class="text-xs font-medium tracking-wide text-surface-900 ">Recognition Protocol</h3>
              <div class="h-px flex-1 bg-surface-100"></div>
            </div>

            <div class="space-y-4">
              <div *ngFor="let method of [
                { title: 'Percentage of Completion', sub: 'POC Recognition Flow', val: '45%', primary: true },
                { title: 'Milestone-Based Protocol', sub: 'Approval Dependent Recognition', val: '30%' },
                { title: 'Time & Material Delta', sub: 'Hourly Billing Vectors', val: '25%' }
              ]"
              class="flex items-center justify-between p-4 rounded-xl transition-all group/method border border-surface-100 hover:bg-white hover:border-surface-200 hover:shadow-md">

                <div class="flex items-center gap-4">
                  <div class="size-10 rounded-lg bg-white border border-surface-200 flex items-center justify-center shadow-sm transition-colors">
                    <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <div class="space-y-0.5">
                    <h4 class="text-sm font-medium text-surface-900 tracking-tight">{{ method.title }}</h4>
                    <p class="text-[10px] font-medium text-surface-400  tracking-wide">{{ method.sub }}</p>
                  </div>
                </div>

                <span class="text-lg font-medium tracking-tight" [class.text-surface-900]="method.primary" [class.text-surface-400]="!method.primary">
                  {{ method.val }}
                </span>
              </div>
            </div>
          </div>

          <!-- Operational Stream -->
          <div class="bg-white rounded-xl border border-surface-200 p-6 shadow-sm">
            <div class="flex items-center gap-3 mb-6">
              <div class="size-6 rounded-lg bg-white text-surface-900 flex items-center justify-center font-medium text-[10px] border border-surface-200 shadow-sm">O</div>
              <h3 class="text-xs font-medium tracking-wide text-surface-900 ">Operational Stream</h3>
              <div class="h-px flex-1 bg-surface-100"></div>
            </div>

            <div class="space-y-3">
              <div (click)="navigateTo('ra-bills')"
                class="flex items-center justify-between p-4 bg-white rounded-xl border border-surface-100 hover:border-primary-200 hover:shadow-sm transition-all duration-300 cursor-pointer">
                <div class="flex flex-col gap-1">
                  <span class="text-sm font-medium text-surface-900 tracking-tight">
                    Running Account (RA) Bills
                  </span>
                  <span class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">
                    In-Flight Billing Intervals
                  </span>
                </div>
                <div class="shrink-0">
                  <span class="px-3 py-1 bg-surface-50 text-surface-900 rounded-lg text-[10px] font-medium  tracking-wide border border-surface-200">
                    8 Active
                  </span>
                </div>
              </div>

              <div (click)="navigateTo('retention')"
                class="flex items-center justify-between p-4 bg-white rounded-xl border border-surface-100 hover:border-primary-200 hover:shadow-sm transition-all duration-300 cursor-pointer">
                <div class="flex flex-col gap-1">
                  <span class="text-sm font-medium text-surface-900 tracking-tight">
                    Retention Management
                  </span>
                  <span class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">
                    Auto-Calculated Delta
                  </span>
                </div>
                <div class="shrink-0">
                  <span class="text-sm font-medium text-surface-500 tracking-tight">85.4L</span>
                </div>
              </div>

              <div (click)="navigateTo('advance')"
                class="flex items-center justify-between p-4 bg-white rounded-xl border border-surface-100 hover:border-primary-200 hover:shadow-sm transition-all duration-300 cursor-pointer">
                <div class="flex flex-col gap-1">
                  <span class="text-sm font-medium text-surface-900 tracking-tight">
                    Advance Recovery Delta
                  </span>
                  <span class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">
                    Systematic Deductions
                  </span>
                </div>
                <div class="shrink-0">
                  <span class="text-sm font-medium text-surface-500 tracking-tight">42.0L</span>
                </div>
              </div>

              <div (click)="navigateTo('deposit')"
                class="flex items-center justify-between p-4 bg-white rounded-xl border border-surface-100 hover:border-primary-200 hover:shadow-sm transition-all duration-300 cursor-pointer">
                <div class="flex flex-col gap-1">
                  <span class="text-sm font-medium text-surface-900 tracking-tight">
                    Security Deposit Analytics
                  </span>
                  <span class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">
                    Pending Term Release
                  </span>
                </div>
                <div class="shrink-0">
                  <span class="text-sm font-medium text-surface-500 tracking-tight">12 Items</span>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  `,
})
export class RevenueDashboardComponent {
  private revenueService = inject(RevenueService);
  private router = inject(Router);
  metrics = this.revenueService.getMetrics();

  navigateTo(section: string) {
    switch (section) {
      case 'ra-bills':
        this.router.navigate(['/revenue/ra-bills']);
        break;
      case 'retention':
        this.router.navigate(['/revenue/ra-bills'], { queryParams: { tab: 'retention' } });
        break;
      case 'advance':
        this.router.navigate(['/revenue/ra-bills'], { queryParams: { tab: 'advance' } });
        break;
      case 'deposit':
        this.router.navigate(['/revenue/ra-bills'], { queryParams: { tab: 'deposit' } });
        break;
    }
  }
}
