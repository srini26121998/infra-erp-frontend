import {
  Component,
  inject,
  computed,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { TableComponent } from '../../shared/ui/table/table.component';
import { ModalComponent } from '../../shared/ui/modal/modal.component';
import { BaseChartDirective } from 'ng2-charts';
import { Chart, registerables } from 'chart.js';
import { ChartConfiguration, ChartData } from 'chart.js';
import { DashboardService } from '../../core/services/dashboard.service';
import { TicketService } from '../../core/services/ticket.service';
import { NotificationService } from '../../core/services/notification.service';
import { AMCContract } from '../../core/models/amc.model';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    TableComponent,
    BaseChartDirective,
    ModalComponent,
    RouterLink,
  ],
  template: `
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">

        <!-- PAGE HEADER -->
        <div class="mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Operations Hub</h1>
            <p class="text-[12px] text-surface-400 mt-0.5">Real-time performance intelligence and mission-critical metrics</p>
          </div>
        </div>


        <!-- METRICS AND CONTENT -->
        <div class="space-y-5">
          <!-- TOP ROW: PRIMARY TACTICAL METRICS -->
          <div
            class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4"
          >
            <!-- WORKFORCE -->
            <div
              (click)="navigateTo('/employees')"
              class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300"
            >
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span class="text-[13px] font-medium text-gray-500 tracking-wide">Employees</span>
                </div>
                <div class="flex items-baseline gap-2">
                  <h3 class="text-[20px] font-medium text-gray-900 leading-none">{{ totalEmployees() }}</h3>
                  <span class="text-[11px] font-medium text-emerald-500 flex items-center">
                    <svg class="size-3 mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                    2.4%
                  </span>
                </div>
              </div>
            </div>

            <!-- ASSETS -->
            <div
              (click)="navigateTo('/assets/company')"
              class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300"
            >
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span class="text-[13px] font-medium text-gray-500 tracking-wide">Company Assets</span>
                </div>
                <div class="flex items-baseline gap-2">
                  <h3 class="text-[20px] font-medium text-gray-900 leading-none">{{ totalAssets() }}</h3>
                  <span class="text-[11px] font-medium text-emerald-500 flex items-center">
                    <svg class="size-3 mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                    0.5%
                  </span>
                </div>
              </div>
            </div>

            <!-- AMC / CONTRACTS -->
            <div
              (click)="navigateTo('/amc')"
              class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300"
            >
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span class="text-[13px] font-medium text-gray-500 tracking-wide">Contract</span>
                </div>
                <div class="flex items-baseline gap-2">
                  <h3 class="text-[20px] font-medium text-gray-900 leading-none">{{ amcCount() }}</h3>
                  <span class="text-[11px] font-medium text-emerald-500 flex items-center">
                    <svg class="size-3 mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                    0.2%
                  </span>
                </div>
              </div>
            </div>

            <!-- PAYROLL DISBURSED -->
            <div
              (click)="navigateTo('/payroll')"
              class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300"
            >
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span class="text-[13px] font-medium text-gray-500 tracking-wide">Payroll</span>
                </div>
                <div class="flex items-baseline gap-2">
                  <h3 class="text-[20px] font-medium text-gray-900 leading-none">{{ payrollVolume() }}</h3>
                  <span class="text-[11px] font-medium text-emerald-500 flex items-center">
                    <svg class="size-3 mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                    0.12%
                  </span>
                </div>
              </div>
            </div>

            <!-- REVENUE / WIP -->
            <div
              (click)="navigateTo('/revenue')"
              class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300"
            >
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  <span class="text-[13px] font-medium text-gray-500 tracking-wide">Revenue</span>
                </div>
                <div class="flex items-baseline gap-2">
                  <h3 class="text-[20px] font-medium text-gray-900 leading-none">{{ revenueTarget() }}</h3>
                  <span class="text-[11px] font-medium text-emerald-500 flex items-center">
                    <svg class="size-3 mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                    0.5%
                  </span>
                </div>
              </div>
            </div>

            <!-- SLA / BREACH (URGENT) -->
            <div
              (click)="navigateTo('/escalations')"
              class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300"
            >
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 17c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span class="text-[13px] font-medium text-gray-500 tracking-wide">Escalation</span>
                </div>
                <div class="flex items-baseline gap-2">
                  <h3 class="text-[20px] font-medium text-gray-900 leading-none">{{ overdueCount() }}</h3>
                  <span class="text-[11px] font-medium text-rose-500 flex items-center">
                    <svg class="size-3 mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M11 17l-4-4m0 0l4-4m-4 4h12" /></svg>
                    2.1%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- SECOND ROW -->
          <div class="grid grid-cols-1 xl:grid-cols-4 gap-6">
            <!-- SMART ANALYTICS HUB -->
            <div
              class="xl:col-span-3 bg-white rounded-xl p-6 md:p-8 space-y-6 relative group border border-surface-200 hover:border-surface-200 transition-all duration-700 shadow-sm"
            >
              <div
                class="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div class="space-y-0.5">
                  <h3
                    class="text-[1.2em] font-medium text-surface-900 tracking-tight  leading-none"
                  >
                    Operational
                  </h3>
                  <p
                    class="text-[0.6em] font-medium text-surface-300  tracking-wider"
                  >
                    Real-time Performance Metrics & Trends
                  </p>
                </div>
                <div class="flex gap-2">
                  <button
                    (click)="analyticsFilter.set('Daily')"
                    [ngClass]="
                      analyticsFilter() === 'Daily'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-white text-surface-500 border-surface-200'
                    "
                    class="px-3 py-1.5 rounded-xl text-[10px] font-medium  border transition-all hover:border-surface-200 active:scale-95"
                  >
                    Daily
                  </button>
                  <button
                    (click)="analyticsFilter.set('Quarterly')"
                    [ngClass]="
                      analyticsFilter() === 'Quarterly'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-white text-surface-500 border-surface-200'
                    "
                    class="px-3 py-1.5 rounded-xl text-[10px] font-medium  border transition-all hover:border-surface-200 active:scale-95"
                  >
                    Quarterly
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
                <div class="space-y-4 sm:space-y-6">
                  <div
                    class="h-48 sm:h-60 relative bg-white rounded-xl p-3 sm:p-5 border border-surface-200 shadow-card transition-shadow"
                  >
                    <canvas
                      baseChart
                      [data]="lineChartData()"
                      [options]="lineChartOptions"
                      [type]="'line'"
                    ></canvas>
                    <div
                      class="absolute top-2 sm:top-4 right-2 sm:right-6 text-[8px] sm:text-[10px] font-medium text-primary-600 bg-white px-1.5 sm:px-2 py-0.5 rounded-md"
                    >
                      ATTENDANCE EFFICIENCY
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div
                      class="bg-white p-4 rounded-xl border border-surface-200 shadow-sm"
                    >
                      <p
                        class="text-[10px] font-medium text-surface-400  leading-none mb-2"
                      >
                        System Response Velocity
                      </p>
                      <p class="text-2xl font-medium text-surface-900">
                        {{ averageResolutionTime() }}
                        <span class="text-[10px] text-emerald-500 font-medium"
                          >12%</span
                        >
                      </p>
                    </div>
                    <div
                      class="bg-white p-4 rounded-xl border border-surface-200 shadow-sm"
                    >
                      <p
                        class="text-[10px] font-medium text-surface-400  leading-none mb-2"
                      >
                        Operational Efficiency
                      </p>
                      <p class="text-2xl font-medium text-surface-900">
                        {{ resourceUtilization() }}%
                        <span class="text-[10px] text-amber-500 font-medium"
                          > 2%</span
                        >
                      </p>
                    </div>
                  </div>
                </div>

                <div class="space-y-4 sm:space-y-6">
                  <div
                    class="h-48 sm:h-60 relative bg-white rounded-xl p-3 sm:p-5 border border-surface-200 shadow-card transition-shadow"
                  >
                    <canvas
                      baseChart
                      [data]="revenueChartData()"
                      [options]="barChartOptions"
                      [type]="'bar'"
                    ></canvas>
                    <div
                      class="absolute top-2 sm:top-4 right-2 sm:right-6 text-[8px] sm:text-[10px] font-medium text-surface-500 bg-white px-1.5 sm:px-2 py-0.5 rounded-md"
                    >
                      REVENUE TRENDS
                    </div>
                  </div>
                  <div
                    class="flex items-center justify-between p-5 bg-white rounded-xl text-surface-900 relative overflow-hidden group/btn"
                  >
                    <div
                      class="absolute inset-0 "
                    ></div>
                    <div class="relative z-10">
                      <p
                        class="text-[10px] font-medium text-surface-700  mb-1 tracking-wide leading-none"
                      >
                        Upcoming Payroll Cycle
                      </p>
                      <p
                        class="text-md font-medium  text-surface-700 mt-2 tracking-tight  leading-none"
                      >
                        {{ upcomingPayrollDate() }}
                      </p>
                    </div>
                    <button
                      (click)="navigateTo('/payroll/process')"
                      class="relative z-10 size-8 bg-white border border-surface-200 text-surface-700 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all cursor-pointer"
                      title="View Details"
                    >
                      <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- MULTI-DEPARTMENT ESCALATION MONITOR -->
            <div
              class="bg-white rounded-xl p-6 flex flex-col gap-5 border border-surface-200"
            >
              <h3
                class="text-lg md:text-md font-medium text-surface-900 tracking-tight  mb-2"
              >
                Department <span class="text-surface-700">Health Monitors</span>
              </h3>

              <div class="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-1 gap-4">
                <!-- AMC Escalation -->
                <div
                  (click)="openAMCLifecycle()"
                  class="bg-white p-4 rounded-lg shadow-sm border border-surface-200 cursor-pointer"
                >
                  <div class="flex items-center gap-4 mb-3">
                    <div
                      class="size-10 bg-white text-amber-600 rounded-lg flex items-center justify-center font-medium text-xs border border-surface-200"
                    >
                      AMC
                    </div>
                    <div class="flex-1">
                      <p
                        class="text-sm font-medium text-surface-900 leading-none mb-0.5"
                      >
                        Contracts Expiring Soon
                      </p>
                      <p
                        class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mt-2"
                      >
                        {{ (amcExpiringSoon() || []).length }} Contracts Pending
                      </p>
                    </div>
                  </div>
                  <div
                    class="w-full bg-surface-100 h-1 rounded-full overflow-hidden"
                  >
                    <div
                      class="bg-amber-500 h-full w-[65%] rounded-full"
                    ></div>
                  </div>
                </div>

                <!-- Payroll Escalation -->
                <div
                  (click)="navigateTo('/payroll/process')"
                  class="bg-white p-4 rounded-lg shadow-sm border border-surface-200 cursor-pointer"
                >
                  <div class="flex items-center gap-4 mb-3">
                    <div
                      class="size-10 bg-white text-purple-600 rounded-lg flex items-center justify-center font-medium text-xs border border-surface-200"
                    >
                      PAY
                    </div>
                    <div class="flex-1">
                      <p
                        class="text-sm font-medium text-surface-900 leading-none mb-0.5"
                      >
                        Compliance Tracking
                      </p>
                      <p
                        class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mt-2"
                      >
                        PF/ESI Filing Syncing...
                      </p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <div
                      class="flex-1 bg-surface-100 h-1 rounded-full overflow-hidden"
                    >
                      <div
                        class="bg-purple-600 h-full w-[92%] rounded-full"
                      ></div>
                    </div>
                    <span class="text-xs font-medium text-purple-600">92%</span>
                  </div>
                </div>

                <!-- Revenue Retention -->
                <div
                  (click)="openRevenueIntel()"
                  class="bg-white p-4 rounded-lg shadow-sm border border-surface-200 relative overflow-hidden cursor-pointer"
                >
                  <div class="flex items-center gap-4 mb-3 relative z-10">
                    <div
                      class="size-10 bg-white text-rose-600 rounded-lg flex items-center justify-center font-medium text-xs border border-surface-200"
                    >
                      REV
                    </div>
                    <div class="flex-1">
                      <p
                        class="text-sm font-medium text-surface-900 leading-none mb-0.5"
                      >
                        Invoicing Pipeline
                      </p>
                      <p
                        class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mt-2"
                      >
                        RA Bills: Processing
                      </p>
                    </div>
                  </div>
                  <div
                    class="bg-surface-50 border border-surface-200 p-2.5 rounded-xl flex items-center justify-between z-10 relative"
                  >
                    <span
                      class="text-xs font-medium text-surface-400  leading-none"
                      >Retention Pool</span
                    >
                    <span class="text-sm font-medium text-rose-600 leading-none"
                      >{{
                        (revenueSnapshot().retentionValue / 100000).toFixed(1)
                      }}L</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- THIRD ROW -->
          <div
            class="bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden flex flex-col group/stream"
          >
            <div
              class="px-4 sm:px-8 py-4 sm:py-5 border-b border-surface-50 flex items-center justify-between bg-white"
            >
              <div class="space-y-0.5">
                <h3
                  class="text-[1.2em] font-medium text-surface-900 tracking-tight  leading-none"
                >
                  Recent
                  <span class="text-surface-700">Service Tickets</span>
                </h3>
                <!-- <p
                  class="text-[0.6em] font-medium text-surface-300  tracking-wide"
                >
                  Real-time Service Tickets & Entity Status Update
                </p> -->
              </div>
              <button
                routerLink="/tickets"
                class="px-5 py-2.5 bg-white border border-surface-200 hover:border-surface-200 rounded-xl text-xs font-medium  text-surface-900 transition-all flex items-center gap-2 group/back overflow-hidden relative"
              >
                <span class="relative z-10">View All Tickets</span>
                <svg
                  class="size-4 group-hover/back:translate-x-1 transition-transform relative z-10"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="3"
                >
                  <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
            </div>
            <div class="p-4 overflow-x-auto min-h-[450px]">
              <app-table
                [data]="filteredTickets()"
                [columns]="ticketColumns"
                (rowClick)="viewTicket($event)"
                class="compact-dashboard-table"
              >
              </app-table>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: TICKET SNAPSHOT OVERLAY -->
    <app-modal
      [isOpen]="isModalOpen"
      [title]="'Ticket Overview'"
      (closeEvent)="isModalOpen = false"
      size="full">
      <div *ngIf="selectedTicket" class="space-y-3 sm:space-y-4 py-2 font-sans bg-white">
        
        <!-- Entity Identity Header -->
        <div
          class="bg-surface-50 p-3 sm:p-4 rounded-xl flex flex-wrap gap-3 sm:gap-4 items-center justify-between border border-surface-200"
        >
          
          <div class="flex items-center gap-3 sm:gap-4">
            <div
              class="size-10 sm:size-12 rounded-xl bg-white flex items-center justify-center font-medium text-lg sm:text-xl border border-surface-200 shrink-0"
            >
              {{ selectedTicket.requester?.charAt(0) }}
            </div>
            <div class="space-y-1 min-w-0">
              <p
                class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mb-1"
              >
                Requester Profile
              </p>
              <h2
                class="text-xl sm:text-2xl font-medium tracking-tight leading-none truncate"
              >
                {{ selectedTicket.requester }}
              </h2>
              <div class="flex items-center gap-2 flex-wrap">
                 <span class="text-xs font-medium text-indigo-500  tracking-wide truncate max-w-[120px] sm:max-w-none">{{ selectedTicket.companyName }}</span>
                 <span class="size-1 rounded-full bg-slate-200 shrink-0"></span>
                 <span class="text-[10px] font-medium text-surface-400  tracking-wide">Active Client</span>
              </div>
            </div>
          </div>

          <div class="text-left md:text-right shrink-0">
            <p
              class="text-[10px] font-medium text-surface-400  tracking-wide mb-1 leading-none"
            >
              Ticket ID
            </p>
            <p
              class="text-xl sm:text-2xl font-medium tracking-tight leading-none text-surface-900"
            >
              {{ selectedTicket.id }}
            </p>
          </div>
        </div>

        <!-- Metrics Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 px-1 sm:px-2">
          <div
            class="bg-white p-4 rounded-xl border border-surface-100 flex flex-col justify-center shadow-sm"
          >
            <p
              class="text-[10px] font-medium text-surface-400  tracking-wide mb-2 leading-none"
            >
              Workflow Status
            </p>
            <span
              [ngClass]="getStatusClass(selectedTicket.status)"
              class="text-base font-medium tracking-tight  leading-none"
              >{{ selectedTicket.status }}</span>
          </div>
          <div
            class="bg-white p-4 rounded-xl border border-surface-100 flex flex-col justify-center shadow-sm"
          >
            <p
              class="text-[10px] font-medium text-surface-400  tracking-wide mb-2 leading-none"
            >
              Priority Level
            </p>
            <span
              [ngClass]="getPriorityClass(selectedTicket.priority)"
              class="text-base font-medium tracking-tight  leading-none"
              >{{ selectedTicket.priority }}</span>
          </div>
          <div
            class="bg-white p-4 rounded-xl border border-surface-100 flex flex-col justify-center shadow-sm"
          >
            <p
              class="text-[10px] font-medium text-surface-400  tracking-wide mb-2 leading-none"
            >
              SLA Compliance
            </p>
            <span
              class="text-base font-medium tracking-tight  text-rose-600 leading-none"
              >{{ selectedTicket.slaStatus }}</span>
          </div>
          <div
            class="bg-white p-4 rounded-xl border border-surface-100 flex flex-col justify-center shadow-sm"
          >
            <p
              class="text-[10px] font-medium text-surface-400  tracking-wide mb-2 leading-none"
            >
              Designated Assignee
            </p>
            <span
              class="text-base font-medium tracking-tight  text-surface-900 leading-none truncate"
              >{{ selectedTicket.assigneeName || 'UNASSIGNED' }}</span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-5 gap-4 px-2">
          <!-- Left Content: Briefing & Observations -->
          <div
            class="lg:col-span-3 space-y-4"
          >
            <section class="space-y-3">
              <div class="flex items-center gap-4">
                 <h4 class="text-xs font-medium text-surface-900  tracking-wide leading-none shrink-0">Ticket Details</h4>
                 <div class="h-px bg-surface-100 w-full"></div>
              </div>
              <div class="relative p-4 bg-surface-50 rounded-xl border border-surface-100 shadow-inner">
                <p class="text-surface-700 text-base font-medium leading-relaxed italic">
                  "{{ selectedTicket.description }}"
                </p>
              </div>
            </section>
            
            <section class="space-y-3">
               <div class="flex items-center gap-4">
                 <h4 class="text-xs font-medium text-surface-900  tracking-wide leading-none shrink-0">Recent Updates</h4>
                 <div class="h-px bg-surface-100 w-full"></div>
              </div>
              <div class="grid grid-cols-1 gap-3">
                <div
                  class="p-4 bg-white rounded-xl border border-surface-100 flex items-start gap-3 shadow-sm"
                >
                  <div class="size-8 rounded-xl bg-surface-50 flex items-center justify-center shrink-0 border border-surface-100">
                    <svg class="size-4 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <p class="text-sm font-medium text-surface-500 leading-relaxed pt-1">
                    Ticket created successfully. Awaiting assignment to L1 support engineer for initial assessment.
                  </p>
                </div>
                <div
                  class="p-4 bg-white border border-surface-200 rounded-xl flex items-start gap-3 shadow-sm relative overflow-hidden"
                >
                  <div class="size-8 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm border border-surface-200">
                    <svg class="size-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0012 18.75c-1.03 0-1.9-.4-2.593-.913l-.547-.547z" /></svg>
                  </div>
                  <div>
                    <p class="text-[10px] font-medium text-indigo-700  tracking-wide leading-none mb-1">System Alert</p>
                    <p class="text-sm font-medium text-indigo-900 leading-relaxed">
                      SLA threshold approaching. Please ensure timely resolution to avoid penalty.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
          <!-- Right Content: Timeline -->
          <div class="lg:col-span-2 space-y-3">
            <div
              class="bg-white border border-surface-100 rounded-xl p-4 shadow-sm h-full"
            >
              <h4
                class="text-xs font-medium text-surface-900  tracking-wide mb-4 text-center leading-none"
              >
                Activity Timeline
              </h4>
              <div
                class="space-y-4 max-h-[450px] overflow-y-auto custom-scrollbar pr-3"
              >
                <div
                  *ngFor="let step of selectedTicket!.timeline; let last = last"
                  class="relative pl-8"
                >
                  <div
                    *ngIf="!last"
                    class="absolute left-[13px] top-6 w-[2px] h-full bg-slate-200/50"
                  ></div>
                  <div
                    class="absolute left-0 top-0 size-7 rounded-xl bg-white border border-surface-200 shadow-sm z-10 flex items-center justify-center font-medium text-xs text-primary-600"
                  >
                    T{{
                      selectedTicket!.timeline!.length -
                        selectedTicket!.timeline!.indexOf(step)
                    }}
                  </div>
                  <div
                    class="bg-white p-4 rounded-xl border border-surface-100 shadow-sm"
                  >
                    <p
                      class="text-xs font-medium text-surface-900  tracking-[0.1em] mb-2 leading-none"
                    >
                      {{ step.event }}
                    </p>
                    <div class="flex flex-wrap items-center justify-between gap-4">
                      <div class="flex items-center gap-2">
                        <svg class="size-3 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <span
                          class="text-[10px] text-indigo-500 font-extrabold  tracking-wide leading-none"
                        >{{ step.timestamp | date: 'MMM dd, HH:mm' }}</span>
                      </div>
                      <span
                        class="text-[9px] px-2 py-1 bg-surface-50 rounded-lg text-surface-400 font-medium  tracking-wide leading-none"
                        >{{ step.user }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        footer
        class="flex justify-end gap-3 w-full p-4 border-t border-surface-50"
      >
        <button
          (click)="isModalOpen = false"
          class="px-4 py-2 bg-white text-surface-400 border border-surface-200 rounded-xl hover:text-surface-900 hover:border-surface-200 font-medium text-[10px]  tracking-wider shadow-sm"
        >
          Exit Briefing
        </button>
        <button
          (click)="goToTicket(selectedTicket?.id || '')"
          class="px-4 py-2 bg-white text-surface-900 border border-surface-200 rounded-xl hover:bg-surface-50 font-medium text-[10px]  tracking-wider flex items-center gap-2"
        >
          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
          Execute Deep Dive
        </button>
      </div>
    </app-modal>      <!-- MODAL: AMC LIFECYCLE TRACKER -->
    <app-modal
      [isOpen]="isAMCModalOpen"
      [title]="'Service Lifecycle Intelligence Core'"
      (closeEvent)="isAMCModalOpen = false"
      size="full"
    >
      <div class="p-3 sm:p-4 space-y-3 sm:space-y-4 font-sans bg-white rounded-b-xl relative">

        <!-- Executive Header Visualization -->
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-surface-100 relative z-10">
           <div class="flex items-center gap-4">
              <div class="size-10 rounded-xl bg-amber-500 flex items-center justify-center border border-white/20">
                 <svg class="size-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              </div>
              <div>
                 <h4 class="text-lg font-medium text-surface-900 tracking-tight leading-none mb-1">Lifecycle <span class="text-amber-600 italic">Command Hub</span></h4>
                 <p class="text-xs font-medium text-surface-400  tracking-wider">Strategic Asset & Contractual Compliance protocol</p>
              </div>
           </div>
           
           <div class="flex items-center gap-2 bg-surface-50 p-2 rounded-xl border border-surface-100">
              <div class="text-right">
                 <p class="text-[10px] font-medium text-surface-400  tracking-wide leading-none mb-1">Last Audit</p>
                 <p class="text-xs font-medium text-surface-900 leading-none">Feb 24, 21:13</p>
              </div>
              <div class="w-px h-8 bg-slate-200 mx-1"></div>
              <span class="px-3 py-1 bg-white text-surface-900 text-[10px] font-medium rounded-lg  tracking-wide border border-surface-200">System_OK</span>
           </div>
        </div>

        <!-- Intelligence Grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            class="bg-white p-4 rounded-xl border border-surface-100 flex flex-col justify-between shadow-sm relative overflow-hidden"
          >
            <div class="relative z-10">
              <p
                class="text-[10px] font-medium text-amber-600  tracking-wide mb-2"
              >
                Critical Renewals
              </p>
              <h4
                class="text-3xl font-medium tracking-tight text-surface-900 leading-none mb-2"
              >
                {{ (amcExpiringSoon() || []).length }}
              </h4>
              <div class="flex items-center gap-2">
                <span class="size-1.5 rounded-full bg-amber-500"></span>
                <span class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Sequence T-60 Days</span>
              </div>
            </div>
          </div>

          <div
            class="bg-white p-4 rounded-xl border border-surface-100 flex flex-col justify-between shadow-sm relative overflow-hidden"
          >
            <div class="relative z-10">
              <p
                class="text-[10px] font-medium text-surface-400  tracking-wide mb-2"
              >
                Active Perimeter
              </p>
              <h4
                class="text-3xl font-medium tracking-tight text-surface-900 leading-none mb-2"
              >
                {{ amcCount() }}
              </h4>
              <div class="flex items-center gap-2">
                <span class="size-1.5 rounded-full bg-slate-300"></span>
                <span class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Certified Coverage</span>
              </div>
            </div>
          </div>

          <div
            class="bg-white p-4 rounded-xl text-surface-900 overflow-hidden relative flex flex-col justify-between border border-surface-100 shadow-sm"
          >
            <div class="relative z-10">
              <p
                class="text-[10px] font-medium text-surface-300  tracking-wide mb-2"
              >
                SLA Integrity
              </p>
              <h4
                class="text-3xl text-surface-900 font-medium tracking-tight leading-none mb-2"
              >
                100%
              </h4>
              <div class="flex items-center gap-2">
                <span class="size-1.5 rounded-full bg-emerald-400"></span>
                <span class="text-[10px] font-medium text-emerald-400/60  tracking-wide leading-none">Risk_Mitigated</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Dynamic Content Section -->
        <div class="space-y-4 relative z-10">
          <div class="flex items-center justify-between border-b border-surface-50 pb-3">
            <h5
              class="text-xs font-medium text-surface-900  tracking-wide flex items-center gap-4"
            >
              <span class="w-12 h-1 bg-gradient-to-r from-amber-500 to-transparent"></span> Coverage Breach Protocols
            </h5>
            <div
              class="flex items-center gap-2 px-3 py-1 bg-white rounded-xl border border-surface-200"
              *ngIf="(amcExpiringSoon() || []).length > 0"
            >
               <span class="size-2 rounded-full bg-amber-500"></span>
               <span class="text-[10px] font-medium text-surface-500  tracking-wider leading-none pt-0.5">Termination Sequence Detected</span>
            </div>
          </div>

          <div
            class="grid grid-cols-1 gap-4 max-h-[450px] overflow-y-auto custom-scrollbar pr-3"
          >
            <!-- Empty State -->
            <div
              *ngIf="(amcExpiringSoon() || []).length === 0"
              class="py-10 text-center bg-white rounded-xl border-2 border-dashed border-surface-200 relative overflow-hidden"
            >
              <div class="relative z-10 space-y-6">
                <div class="size-12 bg-white rounded-xl flex items-center justify-center mx-auto border border-surface-100">
                  <svg class="size-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                </div>
                <div class="space-y-2">
                  <p class="text-xl font-medium text-surface-900 tracking-tight">Perimeter Secure</p>
                  <p class="text-[10px] font-medium text-surface-400  tracking-wide">Zero Active Breach Sequences Identified</p>
                </div>
              </div>
            </div>
            
            <!-- List Items -->
            <div
              *ngFor="let amc of amcExpiringSoon() || []"
              class="flex flex-col lg:flex-row items-start lg:items-center justify-between p-4 bg-white border border-surface-100 rounded-xl shadow-sm relative overflow-hidden"
            >
              <div class="flex items-center gap-4">
                <div
                  class="size-10 rounded-lg bg-surface-50 text-surface-900 flex items-center justify-center font-medium text-base shrink-0 border border-surface-200"
                >
                  {{ getAmcSuffix(amc) }}
                </div>
                <div class="space-y-1">
                  <div class="flex items-center gap-3 mb-1">
                    <span class="px-2 py-0.5 bg-white text-amber-600 text-[10px] font-medium rounded-md  tracking-wide border border-surface-200">Priority_01</span>
                    <h4 class="text-base font-medium text-surface-900 tracking-tight">
                      {{ amc.amcName }}
                    </h4>
                  </div>
                  <div class="flex flex-wrap items-center gap-4">
                    <p class="text-xs font-medium text-surface-500  tracking-wider flex items-center gap-2">
                      <svg class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                      {{ amc.customer }}
                    </p>
                    <span class="size-1 rounded-full bg-slate-200"></span>
                    <p class="text-[10px] font-medium text-indigo-500  tracking-wide leading-none bg-white px-2 py-1 rounded-md">
                      Ref_ID: {{ amc.amcNumber }}
                    </p>
                  </div>
                </div>
              </div>

              <div class="mt-4 lg:mt-0 flex flex-col sm:flex-row items-start sm:items-center gap-4 lg:text-right">
                <div class="space-y-1">
                  <p class="text-[10px] font-medium text-surface-400  tracking-wider leading-none mb-1">Termination Sequence</p>
                  <p class="text-base font-medium text-rose-600  tracking-tight tabular-nums">
                    {{ amc.endDate | date: 'MMM dd, yyyy' }}
                  </p>
                </div>
                <button
                  class="px-4 py-2 bg-white text-surface-900 border border-surface-200 rounded-xl text-[10px] font-medium  tracking-wider flex items-center gap-2"
                >
                  Execute Renewal
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        footer
        class="flex justify-end gap-3 w-full p-4 border-t border-surface-50 rounded-b-xl"
      >
        <button
          (click)="isAMCModalOpen = false"
          class="px-4 py-2 bg-white text-surface-400 border border-surface-200 rounded-lg hover:text-surface-900 font-medium text-[10px]  tracking-wider shadow-sm"
        >
          Exit Briefing
        </button>
        <button
          (click)="navigateTo('/amc')"
          class="px-4 py-2 bg-white text-surface-900 border border-surface-200 rounded-lg font-medium text-[10px]  tracking-wider flex items-center gap-2"
        >
          Detailed Inventory Audit
          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
        </button>
      </div>
    </app-modal>      <!-- MODAL: REVENUE INTELLIGENCE -->
    <app-modal
      [isOpen]="isRevenueModalOpen"
      [title]="'Fiscal Flow Architecture'"
      (closeEvent)="isRevenueModalOpen = false"
      size="full"
    >
      <div class="p-3 sm:p-4 space-y-3 sm:space-y-4 font-sans bg-white rounded-b-xl relative">
        
        <!-- PRIMARY REVENUE METRIC MATRIX -->
        <div
          class="bg-surface-50 p-4 rounded-xl text-surface-900 border border-surface-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        >
          
          <div class="space-y-2">
            <div class="flex items-center gap-4">
               <div class="size-10 rounded-xl bg-emerald-100 flex items-center justify-center border border-emerald-200">
                  <svg class="size-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
               </div>
               <div class="space-y-0.5">
                  <span class="px-3 py-1 bg-white text-rose-600 text-[10px] font-medium  tracking-wide rounded-lg border border-surface-200">Yield_Engine_V3</span>
                  <p class="text-[10px] font-medium text-surface-500  tracking-wider leading-none">Fiscal Flow Synchronization Active</p>
               </div>
            </div>

            <div class="space-y-1">
              <p
                class="text-xs font-medium text-surface-500  tracking-wide leading-none mb-1"
              >
                Aggregated Fiscal Yield
              </p>
              <h2
                class="text-3xl text-surface-900 font-medium tracking-tight leading-none"
              >
                {{ revenueTarget() }}
              </h2>
            </div>
          </div>

          <div class="text-left md:text-right space-y-2">
            <div
              class="inline-flex flex-col items-start md:items-end p-4 bg-white border border-surface-200 rounded-xl shadow-sm"
            >
               <p class="text-[10px] font-medium text-surface-500  tracking-wide mb-1">Growth Trajectory</p>
               <div class="flex items-center gap-3">
                  <span class="text-2xl font-medium text-emerald-600 tracking-tight tabular-nums">+12.5%</span>
                  <svg class="size-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="4" d="M5 10l7-7 7 7M5 14l7 7 7-7" /></svg>
               </div>
               <p class="text-[10px] font-medium text-emerald-600  tracking-wide mt-1 leading-none">Positive Flux Variance</p>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <!-- BILLING PIPELINE ARCHITECTURE -->
          <div class="lg:col-span-3 space-y-4">
            <div class="flex items-center justify-between border-b border-surface-50 pb-3">
               <h5
                class="text-xs font-medium text-surface-900  tracking-wide flex items-center gap-2"
               >
                <span class="w-2 h-1 bg-slate-300"></span> Billing Lifecycle Matrix
               </h5>
            </div>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                class="p-4 bg-white border border-surface-200 rounded-xl flex flex-col justify-between shadow-sm"
              >
                <div class="flex justify-between items-start mb-4">
                  <span
                    class="text-[10px] font-medium text-surface-500  tracking-wide leading-none"
                    >Recognized Nodes</span
                  >
                  <div class="size-8 rounded-xl bg-surface-50 flex items-center justify-center border border-surface-200">
                     <svg class="size-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                </div>
                <div class="flex items-baseline gap-3">
                   <span class="text-2xl font-medium text-surface-900 leading-none tracking-tight">{{ revenueSnapshot().total }}</span>
                   <span class="text-[10px] font-medium text-surface-400  tracking-wide">Validated_Entries</span>
                </div>
              </div>

              <div
                class="p-4 bg-white border border-surface-200 rounded-xl flex flex-col justify-between shadow-sm"
              >
                <div class="flex justify-between items-start mb-4">
                  <span
                    class="text-[10px] font-medium text-surface-500  tracking-wide leading-none"
                    >Evaluation Queue</span
                  >
                  <div class="size-8 rounded-xl bg-surface-50 flex items-center justify-center border border-surface-200">
                     <svg class="size-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                </div>
                <div class="flex items-baseline gap-3">
                   <span class="text-2xl font-medium text-amber-500 leading-none tracking-tight">{{ revenueSnapshot().draft }}</span>
                   <span class="text-[10px] font-medium text-amber-400  tracking-wide">Pending_Review</span>
                </div>
              </div>

              <div
                class="p-4 col-span-full bg-white border border-surface-200 rounded-xl flex items-center justify-between shadow-sm"
              >
                <div class="space-y-2">
                  <span
                    class="text-[10px] font-medium text-surface-500  tracking-wide block leading-none"
                    >Retention Security Vault</span
                  >
                  <div class="flex items-baseline gap-4">
                    <span
                      class="text-2xl font-medium text-rose-500 tracking-tight leading-none"
                      >{{
                        (revenueSnapshot().retentionValue / 100000).toFixed(1)
                      }}L</span
                    >
                    <span class="px-3 py-1 bg-white text-rose-500 text-[10px] font-medium rounded-lg  tracking-wide border border-surface-200">Secure_Lock</span>
                  </div>
                </div>
                <div
                  class="p-3 bg-surface-50 rounded-xl border border-surface-200"
                >
                  <svg
                    class="size-6 text-rose-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2.5"
                  >
                    <path
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- LIQUIDITY FLUX ANALYSIS -->
          <div class="lg:col-span-2 space-y-4">
            <div class="flex items-center justify-between border-b border-surface-50 pb-3">
               <h5
                class="text-xs font-medium text-surface-900  tracking-wide flex items-center gap-2"
               >
                <span class="w-2 h-1 bg-slate-300"></span> Liquidity Flux Analysis
               </h5>
            </div>
            <div
              class="bg-white border border-surface-200 p-4 rounded-xl flex flex-col gap-4 shadow-sm relative overflow-hidden"
            >
              <div
                class="h-40 relative bg-white rounded-xl border border-surface-200 p-4 shadow-sm"
              >
                <canvas
                  baseChart
                  [data]="revenueChartData()"
                  [options]="barChartOptions"
                  [type]="'bar'"
                ></canvas>
                <div
                  class="absolute top-2 right-2 text-[10px] font-medium text-rose-600 bg-white px-2 py-0.5 rounded-lg  tracking-wide border border-surface-200"
                >
                  Yield_Flux_Matrix_V3
                </div>
              </div>

              <div class="space-y-4">
                <p class="text-[10px] font-medium text-surface-400  tracking-wide text-center mb-2">Strategic Yield Authorization</p>
                <button
                  (click)="analyticsFilter.set('Quarterly')"
                  class="w-full py-2.5 bg-white text-surface-900 border border-surface-200 rounded-lg font-medium text-[10px]  tracking-wider hover:bg-surface-50 flex items-center justify-center gap-2"
                >
                  <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  Compile Audit Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        footer
        class="flex justify-end gap-3 w-full p-4 border-t border-surface-50 rounded-b-xl"
      >
        <button
          (click)="isRevenueModalOpen = false"
          class="px-4 py-2 bg-white text-surface-400 border border-surface-200 rounded-lg hover:text-surface-900 font-medium text-[10px]  tracking-wider shadow-sm"
        >
          Close Intelligence
        </button>
        <button
          (click)="navigateTo('/revenue')"
          class="px-4 py-2 bg-white text-surface-900 border border-surface-200 rounded-lg font-medium text-[10px]  tracking-wider flex items-center gap-2"
        >
          Secure Revenue Ledger
          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
        </button>
      </div>
    </app-modal>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .custom-scrollbar::-webkit-scrollbar {
        width: 4px;
      }
      .custom-scrollbar::-webkit-scrollbar-track {
        background: transparent;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb {
        background: #e2e8f0;
        border-radius: 10px;
      }


      .compact-dashboard-table ::ng-deep .bg-white.rounded-xl {
        border: none !important;
        box-shadow: none !important;
      }
      .compact-dashboard-table ::ng-deep .p-4.border-b {
        display: none !important;
      }
    `,
  ],
})
export class DashboardComponent {
  private dashboardService = inject(DashboardService);
  private ticketService = inject(TicketService);
  private router = inject(Router);

  constructor() {
    this.dashboardService.fetchSummary();
    this.dashboardService.fetchCharts();
    this.dashboardService.fetchRecentActivity();
    this.ticketService.fetchTickets().subscribe();
  }

  isModalOpen = false;

  getAmcSuffix(amc: any): string {
    if (!amc || !amc.amcNumber) return 'NA';
    const parts = amc.amcNumber.split('-');
    return parts.length > 2 ? parts[2] : 'NA';
  }
  selectedTicket: any | null = null;

  totalEmployees = computed(() => this.dashboardService.summary()?.totalEmployees || 0);
  totalAssets = computed(() => this.dashboardService.summary()?.totalAssets || 0);
  amcCount = computed(() => this.dashboardService.summary()?.amcCount || 0);

  payrollVolume = computed(() => {
    const total = this.dashboardService.summary()?.payrollVolume || 0;
    return '' + (total / 10000000).toFixed(1) + 'Cr';
  });

  revenueTarget = computed(() => {
    const total = this.dashboardService.summary()?.revenueTarget || 0;
    return '' + (total / 10000000).toFixed(1) + 'Cr';
  });

  pendingWorkCount = computed(() => 0); // Not used in UI it seems

  overdueCount = computed(() => this.dashboardService.summary()?.overdueCount || 0);

  ticketColumns = [
    { key: 'id', label: 'Reference', type: 'text' },
    { key: 'subject', label: 'Subject', type: 'text' },
    { key: 'requester', label: 'Requester', type: 'text' },
    { key: 'priority', label: 'Priority', type: 'badge' },
    { key: 'status', label: 'Status', type: 'badge' },
  ] as any[];

  filteredTickets = computed(() => {
    const fromSummary = this.dashboardService.summary()?.recentTickets;
    if (fromSummary && fromSummary.length > 0) {
      return fromSummary;
    }
    return this.ticketService.tickets().slice(0, 5);
  });

  navigateTo(path: string, queryParams: any = {}) {
    this.router.navigate([path], { queryParams });
  }

  viewTicket(row: unknown) {
    this.selectedTicket = row as any;
    this.isModalOpen = true;
  }

  goToTicket(id: string) {
    this.isModalOpen = false;
    this.router.navigate(['/tickets', id]);
  }

  getStatusClass(status: string) {
    if (status === 'Pending') return 'text-amber-500';
    if (status === 'Assigned') return 'text-indigo-500';
    if (status === 'Approved') return 'text-emerald-500';
    return 'text-surface-400';
  }

  getPriorityClass(priority: string) {
    if (priority === 'Critical') return 'text-rose-600';
    if (priority === 'High') return 'text-amber-500';
    return 'text-surface-900';
  }

  // ANALYTICS & INTERACTION STATE
  analyticsFilter = signal<'Daily' | 'Quarterly'>('Quarterly');
  isNotificationsOpen = false;
  isQuickActionOpen = false;

  // REACTIVE CHART DATA
  public lineChartData = computed<ChartData<'line'>>(() => {
    const isDaily = this.analyticsFilter() === 'Daily';
    const trend = this.dashboardService.charts()?.attendanceTrend || [];

    // Convert trend to labels and data
    // fallback to hardcoded if no data yet
    const labels = trend.length ? trend.map(t => new Date(t.date).toLocaleDateString('en-US', { weekday: 'short' })) : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const data = trend.length ? trend.map(t => {
      const total = Number(t.present) + Number(t.absent);
      return total === 0 ? 0 : Math.round((Number(t.present) / total) * 100);
    }) : [65, 78, 92, 84, 95, 88, 96];

    return {
      labels: isDaily ? labels : ['Q1', 'Q2', 'Q3', 'Q4'],
      datasets: [
        {
          data: isDaily ? data : [85, 92, 88, 95], // Mock quarterly for now
          label: 'Efficiency',
          borderColor: '#4f46e5',
          backgroundColor: 'rgba(79, 70, 229, 0.05)',
          fill: true,
        },
      ],
    };
  });

  public lineChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    elements: {
      line: { tension: 0.5, borderWidth: 4, borderColor: '#4f46e5' },
      point: { radius: 2, backgroundColor: '#4f46e5' },
    },
    plugins: { legend: { display: false } },
    scales: {
      y: { display: false },
      x: {
        grid: { display: false },
        ticks: { font: { weight: 'bold', size: 10 } },
      },
    },
  };

  public revenueChartData = computed<ChartData<'bar'>>(() => {
    const isDaily = this.analyticsFilter() === 'Daily';
    const chart = this.dashboardService.charts()?.revenueChart || [];

    const labels = chart.length ? chart.map(c => new Date(c.month).toLocaleDateString('en-US', { month: 'short' })) : ['1 Jul', '2 Jul', '3 Jul', '4 Jul', '5 Jul', '6 Jul'];
    const data = chart.length ? chart.map(c => Number(c.revenue) / 100000) : [25, 40, 55, 35, 60, 45];

    return {
      labels: isDaily ? labels : ['2022', '2023', '2024', '2025'],
      datasets: [
        {
          data: isDaily ? data : [140, 185, 210, 245],
          backgroundColor: '#3b82f6',
          borderRadius: 4,
          barThickness: 12,
        },
      ],
    };
  });

  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { display: false },
      x: {
        grid: { display: false },
        ticks: { font: { weight: 'bold', size: 10 } },
      },
    },
  };

  // DRILL-DOWN STATE
  isAMCModalOpen = false;
  isRevenueModalOpen = false;

  amcExpiringSoon = computed<any[]>(() => {
    return this.dashboardService.summary()?.amcExpiringSoon || [];
  });

  revenueSnapshot = computed(() => {
    return this.dashboardService.summary()?.revenueSnapshot || {
      total: 0,
      approved: 0,
      paid: 0,
      draft: 0,
      retentionValue: 0
    };
  });

  openAMCLifecycle() {
    this.isAMCModalOpen = true;
  }
  openRevenueIntel() {
    this.isRevenueModalOpen = true;
  }

  private notificationService = inject(NotificationService);
  unreadNotifications = this.notificationService.unreadCount;

  averageResolutionTime = computed(() => this.dashboardService.summary()?.averageResolutionTime || '0h');
  resourceUtilization = computed(() => this.dashboardService.summary()?.resourceUtilization || 0);
  upcomingPayrollDate = computed(() => this.dashboardService.summary()?.upcomingPayrollDate || 'TBD');

  openQuickAction() {
    this.router.navigate(['/tickets/new']);
  }
}








