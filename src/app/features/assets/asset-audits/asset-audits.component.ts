import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssetService } from '../../../core/services/asset.service';

@Component({
  selector: 'app-asset-audits',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-5 p-6 lg:p-8 animate-in fade-in duration-700">
      <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
        <div class="space-y-0.5">
          <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">Asset Audits &amp; Logs</h1>
          <p class="text-[10px] font-medium text-surface-400  tracking-wide">Review lifecycle history, allocations, and status updates across all assets.</p>
        </div>
        <div class="flex items-center gap-3">
          <button (click)="exportData()"
            class="px-4 py-2 bg-primary-600 text-white rounded-xl text-[10px] font-medium  tracking-wide hover:bg-primary-700 transition-all shadow-sm flex items-center gap-2 active:scale-95">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            Export
          </button>
          <button (click)="showReport = true"
            class="px-4 py-2 bg-surface-100 text-surface-700 rounded-xl text-[10px] font-medium  tracking-wide hover:bg-surface-200 transition-all shadow-sm flex items-center gap-2 active:scale-95">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            Report
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="flex flex-col items-center justify-center py-20 space-y-4">
        <div class="size-10 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin"></div>
        <p class="text-xs font-medium text-surface-400  tracking-wide">Fetching Audit Trail...</p>
      </div>

      <div *ngIf="!isLoading" class="bg-white rounded-xl shadow-sm border border-surface-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-surface-50/50 border-b border-surface-100">
                <th class="py-4 px-6 text-[10px] font-medium text-surface-400  tracking-wide">Date</th>
                <th class="py-4 px-6 text-[10px] font-medium text-surface-400  tracking-wide">Asset Tag</th>
                <th class="py-4 px-6 text-[10px] font-medium text-surface-400  tracking-wide">Action</th>
                <th class="py-4 px-6 text-[10px] font-medium text-surface-400  tracking-wide">User / Custodian</th>
                <th class="py-4 px-6 text-[10px] font-medium text-surface-400  tracking-wide">Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let audit of audits()" class="border-b border-surface-50 hover:bg-surface-50/80 transition-all group">
                <td class="py-4 px-6">
                  <div class="text-xs font-medium text-surface-900">{{ audit.createdAt | date:'mediumDate' }}</div>
                  <div class="text-[10px] font-medium text-surface-400">{{ audit.createdAt | date:'shortTime' }}</div>
                </td>
                <td class="py-4 px-6">
                  <span class="text-xs font-mono font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded-xl border border-primary-100">{{ audit.assetTag }}</span>
                </td>
                <td class="py-4 px-6">
                  <span class="px-2.5 py-1 text-[10px] font-medium  tracking-wide rounded-xl border transition-colors shadow-sm" [ngClass]="{
                    'bg-emerald-50 text-emerald-700 border-emerald-100': audit.action === 'ALLOCATED' || audit.action === 'Allocated',
                    'bg-rose-50 text-rose-700 border-rose-100': audit.action === 'RETURNED' || audit.action === 'Returned',
                    'bg-amber-50 text-amber-700 border-amber-100': audit.action === 'MAINTENANCE' || audit.action === 'Maintenance',
                    'bg-indigo-50 text-indigo-700 border-indigo-100': audit.action === 'CREATED' || audit.action === 'Created',
                    'bg-surface-50 text-surface-700 border-surface-200': !['ALLOCATED', 'RETURNED', 'MAINTENANCE', 'CREATED'].includes(audit.action.toUpperCase())
                  }">
                    {{ audit.action }}
                  </span>
                </td>
                <td class="py-4 px-6">
                  <div class="flex items-center gap-2">
                    <div class="size-6 rounded-full bg-surface-100 flex items-center justify-center text-[10px] font-medium text-surface-600  border border-surface-200">
                      {{ audit.custodianName.charAt(0) }}
                    </div>
                    <span class="text-xs font-medium text-surface-800">{{ audit.custodianName }}</span>
                  </div>
                  <div class="text-[9px] text-surface-400 font-medium  tracking-tighter mt-0.5">By: {{ audit.performedByName }}</div>
                </td>
                <td class="py-4 px-6">
                  <p class="text-xs text-surface-500 italic max-w-xs truncate group-hover:whitespace-normal group-hover:overflow-visible transition-all">
                    {{ audit.notes || '---' }}
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty State -->
        <div *ngIf="audits().length === 0" class="py-20 text-center space-y-4">
          <div class="size-16 bg-surface-50 rounded-xl flex items-center justify-center mx-auto text-surface-200">
             <svg class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          </div>
          <p class="text-xs font-medium text-surface-400  tracking-wide">No audit records found</p>
        </div>
      </div>

      <!-- Report Modal -->
      <div *ngIf="showReport" class="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-surface-900/60 backdrop-blur-sm animate-in fade-in duration-300 overflow-y-auto">
        <div class="bg-white rounded-xl shadow-sm border border-surface-200 w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-300 my-8">
          <div class="px-6 py-5 border-b border-surface-100 flex justify-between items-center bg-surface-50/50">
            <div>
              <h3 class="text-lg font-medium text-surface-900">Audit <span class="text-primary-600">Report</span></h3>
              <p class="text-[10px] font-medium text-surface-400  tracking-wide">Generated {{ currentDate }}</p>
            </div>
            <button (click)="closeReport()" class="p-2 hover:bg-surface-100 rounded-xl transition-colors">
              <svg class="w-5 h-5 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <!-- Summary Cards -->
          <div class="p-6 border-b border-surface-100">
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div class="bg-surface-50 rounded-xl p-4 border border-surface-100 text-center">
                <div class="text-2xl font-medium text-surface-900">{{ audits().length }}</div>
                <div class="text-[10px] font-medium text-surface-400  tracking-wide mt-1">Total Records</div>
              </div>
              <div class="bg-emerald-50 rounded-xl p-4 border border-emerald-100 text-center">
                <div class="text-2xl font-medium text-emerald-700">{{ getActionCount('ALLOCATED') }}</div>
                <div class="text-[10px] font-medium text-emerald-500  tracking-wide mt-1">Allocated</div>
              </div>
              <div class="bg-rose-50 rounded-xl p-4 border border-rose-100 text-center">
                <div class="text-2xl font-medium text-rose-700">{{ getActionCount('RETURNED') }}</div>
                <div class="text-[10px] font-medium text-rose-500  tracking-wide mt-1">Returned</div>
              </div>
              <div class="bg-amber-50 rounded-xl p-4 border border-amber-100 text-center">
                <div class="text-2xl font-medium text-amber-700">{{ getActionCount('MAINTENANCE', 'CREATED') }}</div>
                <div class="text-[10px] font-medium text-amber-500  tracking-wide mt-1">Other</div>
              </div>
            </div>
          </div>

          <!-- Audit Table in Report -->
          <div class="p-6">
            <h4 class="text-xs font-medium text-surface-900  tracking-wide mb-4">Detailed Audit Log</h4>
            <div class="overflow-x-auto border border-surface-100 rounded-xl">
              <table class="w-full text-left">
                <thead>
                  <tr class="bg-surface-50 border-b border-surface-100">
                    <th class="py-3 px-4 text-[10px] font-medium text-surface-400  tracking-wide">Date</th>
                    <th class="py-3 px-4 text-[10px] font-medium text-surface-400  tracking-wide">Asset Tag</th>
                    <th class="py-3 px-4 text-[10px] font-medium text-surface-400  tracking-wide">Action</th>
                    <th class="py-3 px-4 text-[10px] font-medium text-surface-400  tracking-wide">Custodian</th>
                    <th class="py-3 px-4 text-[10px] font-medium text-surface-400  tracking-wide">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let audit of audits()" class="border-b border-surface-50 text-xs">
                    <td class="py-3 px-4 text-surface-900 font-medium">{{ audit.createdAt | date:'mediumDate' }}</td>
                    <td class="py-3 px-4 font-mono font-medium text-primary-600">{{ audit.assetTag }}</td>
                    <td class="py-3 px-4">
                      <span class="text-[10px] font-medium ">{{ audit.action }}</span>
                    </td>
                    <td class="py-3 px-4 text-surface-800">{{ audit.custodianName }}</td>
                    <td class="py-3 px-4 text-surface-500 italic max-w-xs truncate">{{ audit.notes || '---' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="px-6 py-4 border-t border-surface-100 bg-surface-50/50 flex justify-end">
            <button (click)="exportData()" class="px-4 py-2 bg-primary-600 text-white rounded-xl text-[10px] font-medium  tracking-wide hover:bg-primary-700 transition-all shadow-sm flex items-center gap-2 active:scale-95">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              Export CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; background-color: #fbfcff; min-height: 100vh; }
    .animate-spin { animation: spin 1s linear infinite; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  `]
})
export class AssetAuditsComponent implements OnInit {
  private assetService = inject(AssetService);

  audits = this.assetService.auditLogs;
  isLoading = true;
  showReport = false;
  currentDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  ngOnInit() {
    this.fetchAudits();
  }

  fetchAudits() {
    this.isLoading = true;
    this.assetService.getAuditLogs().subscribe({
      next: () => this.isLoading = false,
      error: () => this.isLoading = false
    });
  }

  exportData() {
    const data = this.audits();
    if (data.length === 0) return;

    const headers = ['Date', 'Asset Tag', 'Action', 'Custodian', 'Performed By', 'Notes'];
    const rows = data.map(a => [
      new Date(a.createdAt).toLocaleDateString(),
      a.assetTag,
      a.action,
      a.custodianName,
      a.performedByName,
      a.notes || ''
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `asset-audit-log-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }

  closeReport() {
    this.showReport = false;
  }

  getActionCount(...actions: string[]): number {
    return this.audits().filter(a => actions.includes(a.action.toUpperCase())).length;
  }
}
