import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { AuditService } from '../../../core/services/audit.service';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    CardComponent,
    ButtonComponent,
    ModalComponent,
    InputComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h1 class="text-[22px] font-medium text-surface-900 tracking-wide" style="letter-spacing:-0.01em;">Audit Master</h1>
            <p class="text-[12px] text-surface-400 mt-0.5">Live Security Trail Management</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <app-button class="flex-1 sm:flex-none" (onClick)="loadLogs()" [disabled]="isSyncing">
              <svg class="w-4 h-4 mr-1.5" [class.animate-spin]="isSyncing" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              <span class=" text-[12px] font-medium tracking-wide">{{isSyncing ? 'Syncing...' : 'Sync Logs'}}</span>
            </app-button>
            <app-button class="flex-1 sm:flex-none" (onClick)="exportPdf()">
              <svg class="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                <span class=" text-[12px] font-medium tracking-wide"> Download PDF </span>
            </app-button>
          </div>
        </div>

        <div class="space-y-5">
          <!-- Top Stat Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <!-- Stat 1 -->
            <div class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M5 13l4 4L19 7" /></svg>
                  <span class="text-[13px] font-medium text-gray-500 tracking-wide">Compliance Rate</span>
                </div>
                <h3 class="text-[26px] font-medium text-gray-900 leading-none">{{stats.rate}}%</h3>
              </div>
            </div>

            <!-- Stat 2 -->
            <div class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span class="text-[13px] font-medium text-gray-500 tracking-wide">Total Events</span>
                </div>
                <h3 class="text-[26px] font-medium text-gray-900 leading-none">{{stats.total}}</h3>
              </div>
            </div>

            <!-- Stat 3 -->
            <div class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 17c-.77 1.333.192 3 1.732 3z" /></svg>
                  <span class="text-[13px] font-medium text-gray-500 tracking-wide">Pending Review</span>
                </div>
                <h3 class="text-[26px] font-medium text-gray-900 leading-none">{{stats.warning}}</h3>
              </div>
            </div>

            <!-- Stat 4 -->
            <div class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                  <span class="text-[13px] font-medium text-gray-500 tracking-wide">Security Failures</span>
                </div>
                <h3 class="text-[26px] font-medium text-gray-900 leading-none">{{stats.failed}}</h3>
              </div>
            </div>
          </div>

          <!-- Kanban Swimlanes -->
          <div class="flex flex-col lg:flex-row items-start gap-4">
            
            <!-- Lane 1: Success -->
            <div class="w-full lg:flex-1 bg-surface-50/40 rounded-xl p-2">
              <div class="w-full bg-white border border-surface-200 text-surface-900 flex items-center gap-3 px-4 py-3 rounded-xl font-medium mb-4 shadow-sm">
                <span class="w-6 h-6 bg-white border border-surface-200 rounded-full flex items-center justify-center text-[11px] text-surface-500">1</span>
                <span class=" text-[12px] font-medium tracking-wide">Audit Success</span>
              </div>
              <div class="space-y-4 min-h-[100px]">
                <div *ngFor="let log of logsByStatus.Success" (click)="openViewModal(log)" class="bg-white border border-surface-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group">
                  <div class="flex flex-row items-center justify-between gap-4 mb-3">
                    <span class="bg-white text-surface-600 border border-surface-200 text-[10px] font-medium px-2 py-1 rounded-lg">ID-{{log.id}}</span>
                    <div class="w-6 h-6 bg-white border border-surface-200 rounded-full flex items-center justify-center">
                      <svg class="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7" /></svg>
                    </div>
                  </div>
                  <h3 class="text-[15px] font-medium text-surface-900 leading-snug mb-1 tracking-tight group-hover:text-surface-600 transition-colors">{{log.action}}</h3>
                  <p class="text-xs font-medium text-surface-500 mb-2 flex items-center gap-1">
                    <svg class="w-3 h-3 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke-width="2"/></svg>
                    {{log.user}}
                  </p>
                  <p class="text-[10px] text-surface-400 font-medium mb-3 ">{{log.timestamp | date:'medium'}}</p>
                  <div class="pt-3 border-t border-surface-200 flex items-center gap-2 text-[10px] font-medium text-surface-400">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    <span class="block truncate">{{log.details}}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Lane 2: Warnings -->
            <div class="w-full lg:flex-1 bg-surface-50/40 rounded-xl p-2">
              <div class="w-full bg-white border border-surface-200 text-surface-900 flex items-center gap-3 px-4 py-3 rounded-xl font-medium mb-4 shadow-sm">
                <span class="w-6 h-6 bg-white border border-surface-200 rounded-full flex items-center justify-center text-[11px] text-surface-500">2</span>
                <span class=" text-[12px] font-medium tracking-wide">Action Warning</span>
              </div>
              <div class="space-y-4 min-h-[100px]">
                <div *ngIf="logsByStatus.Warning.length === 0" class="h-32 border-2 border-dashed border-surface-200 rounded-xl flex items-center justify-center text-[11px] font-medium text-surface-300  tracking-wide">No Items</div>
                <div *ngFor="let log of logsByStatus.Warning" (click)="openViewModal(log)" class="bg-white border border-surface-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group">
                  <div class="flex flex-row items-center justify-between gap-4 mb-3">
                    <span class="bg-white text-surface-600 border border-surface-200 text-[10px] font-medium px-2 py-1 rounded-lg">ID-{{log.id}}</span>
                    <div class="w-6 h-6 bg-white border border-surface-200 rounded-full flex items-center justify-center">
                      <svg class="w-3 h-3 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M12 9v2m0 4h.01" /></svg>
                    </div>
                  </div>
                  <h3 class="text-[15px] font-medium text-surface-900 leading-snug mb-1 tracking-tight group-hover:text-surface-600 transition-colors">{{log.action}}</h3>
                  <p class="text-xs font-medium text-surface-500 mb-2 flex items-center gap-1">
                    <svg class="w-3 h-3 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke-width="2"/></svg>
                    {{log.user}}
                  </p>
                  <p class="text-[10px] text-surface-400 font-medium mb-3 ">{{log.timestamp | date:'medium'}}</p>
                  <div class="pt-3 border-t border-surface-200 flex items-center gap-2 text-[10px] font-medium text-surface-400">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    <span class="block truncate">{{log.details}}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Lane 3: Failed -->
            <div class="w-full lg:flex-1 bg-surface-50/40 rounded-xl p-2">
              <div class="w-full bg-white border border-surface-200 text-surface-900 flex items-center gap-3 px-4 py-3 rounded-xl font-medium mb-4 shadow-sm">
                <span class="w-6 h-6 bg-white border border-surface-200 rounded-full flex items-center justify-center text-[11px] text-surface-500">3</span>
                <span class=" text-[12px] font-medium tracking-wide">Breach Failure</span>
              </div>
              <div class="space-y-4 min-h-[100px]">
                <div *ngIf="logsByStatus.Failed.length === 0" class="h-32 border-2 border-dashed border-surface-200 rounded-xl flex items-center justify-center text-[11px] font-medium text-surface-300  tracking-wide">No Items</div>
                <div *ngFor="let log of logsByStatus.Failed" (click)="openViewModal(log)" class="bg-white border border-surface-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group">
                  <div class="flex flex-row items-center justify-between gap-4 mb-3">
                    <span class="bg-white text-surface-600 border border-surface-200 text-[10px] font-medium px-2 py-1 rounded-lg">ID-{{log.id}}</span>
                    <div class="w-6 h-6 bg-white border border-surface-200 rounded-full flex items-center justify-center">
                      <svg class="w-3 h-3 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M6 18L18 6M6 6l12 12" /></svg>
                    </div>
                  </div>
                  <h3 class="text-[15px] font-medium text-surface-900 leading-snug mb-1 tracking-tight group-hover:text-surface-600 transition-colors">{{log.action}}</h3>
                  <p class="text-xs font-medium text-surface-500 mb-2 flex items-center gap-1">
                    <svg class="w-3 h-3 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke-width="2"/></svg>
                    {{log.user}}
                  </p>
                  <p class="text-[10px] text-surface-400 font-medium mb-3 ">{{log.timestamp | date:'medium'}}</p>
                  <div class="pt-3 border-t border-surface-200 flex items-center gap-2 text-[10px] font-medium text-surface-400">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    <span class="block truncate">{{log.details}}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Log Detail Modal -->
          <app-modal 
            [isOpen]="isModalOpen" 
            title="Log Intelligence Details"
            (closeEvent)="closeModal()">
            
            <div class="p-1 space-y-6">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                <div *ngFor="let col of formColumns" class="space-y-1">
                  <label class="text-[10px] font-medium text-surface-400  tracking-wide">{{col.label}}</label>
                  <div class="bg-white border border-surface-200 px-4 py-3 rounded-xl font-medium text-surface-900 text-sm break-words">
                    {{ currentLog[col.key] || '-' }}
                  </div>
                </div>
              </div>
            </div>

            <div footer class="w-full">
              <app-button class="w-full" (onClick)="closeModal()">Dismiss Insight</app-button>
            </div>
          </app-modal>

        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AuditLogsComponent implements OnInit {
  isModalOpen = false;
  isSyncing = false;
  currentLog: any = {};

  columns = [
    { key: 'timestamp', label: 'Timestamp', type: 'text' },
    { key: 'user', label: 'User', type: 'text' },
    { key: 'action', label: 'Action', type: 'text' },
    { key: 'details', label: 'Details', type: 'text' },
    { key: 'status', label: 'Status', type: 'badge' }
  ] as any[];

  logs: any[] = [];

  constructor(
    private auditService: AuditService,
    private toast: ToastService
  ) { }

  ngOnInit() {
    this.loadLogs();
  }

  loadLogs() {
    if (this.isSyncing) return;
    this.isSyncing = true;
    this.auditService.getLogs().subscribe({
      next: (res) => {
        if (res.success) {
          this.logs = res.data.map((l: any) => ({
            id: l.id,
            timestamp: l.created_at,
            user: l.user_email || 'System',
            action: l.action,
            details: `${l.resource_type}: ${JSON.stringify(l.payload || l.metadata || {})}`,
            status: this.mapStatus(l.action)
          }));
          this.toast.show('Audit logs synchronized successfully', 'success');
        }
        this.isSyncing = false;
      },
      error: () => {
        this.isSyncing = false;
        this.toast.show('Failed to sync audit logs', 'error');
      }
    });
  }

  private mapStatus(action: string): string {
    if (action.includes('Failed') || action.includes('Unauthorized')) return 'Failed';
    if (action.includes('Deleted') || action.includes('Warning')) return 'Warning';
    return 'Success';
  }

  get stats() {
    const total = this.logs.length;
    const success = this.logs.filter(l => l.status === 'Success').length;
    const failed = this.logs.filter(l => l.status === 'Failed').length;
    const warning = this.logs.filter(l => l.status === 'Warning').length;
    return {
      rate: total > 0 ? Math.round((success / total) * 100) : 0,
      total,
      failed,
      warning
    };
  }

  get logsByStatus() {
    return {
      Success: this.logs.filter(l => l.status === 'Success'),
      Warning: this.logs.filter(l => l.status === 'Warning'),
      Failed: this.logs.filter(l => l.status === 'Failed')
    };
  }

  get formColumns() {
    return this.columns.filter(c => c.key !== 'id');
  }

  openViewModal(log: any) {
    this.currentLog = { ...log };
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.currentLog = {};
  }

  exportPdf() {
    const doc = new jsPDF();
    const tableData = this.logs.map(log => [
      log.timestamp,
      log.user,
      log.action,
      log.details,
      log.status
    ]);

    autoTable(doc, {
      head: [['Timestamp', 'User', 'Action', 'Details', 'Status']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129] }
    });

    doc.save(`audit-logs-${new Date().getTime()}.pdf`);
    this.toast.show('PDF exported successfully', 'success');
  }
}
