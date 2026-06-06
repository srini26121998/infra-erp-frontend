import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AssetService, AssetMaintenance } from '../../../core/services/asset.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';

@Component({
  selector: 'app-asset-maintenance',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastComponent],
  template: `
    <app-toast></app-toast>
    <div class="space-y-6 p-7 lg:p-9 animate-in fade-in duration-700">
      <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-5'>
        <div class="space-y-0.5">
          <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">Asset Maintenance Logs</h1>
          <p class="text-[10px] font-medium text-surface-400  tracking-wide">Schedule and track repairs and maintenance cycles for company assets.</p>
        </div>
        <button 
          (click)="openModal()"
          class="px-5 py-2.5 bg-primary-600 text-white rounded-xl text-[10px] font-medium  tracking-wide hover:bg-primary-700 transition-all shadow-sm flex items-center gap-2 active:scale-95">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 4v16m8-8H4"/></svg>
          Log Maintenance
        </button>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="flex flex-col items-center justify-center py-12 sm:py-20 space-y-4">
        <div class="size-12 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin"></div>
        <p class="text-xs font-medium text-surface-400  tracking-wide">Synchronizing Logs...</p>
      </div>

      <!-- Empty State -->
      <div *ngIf="!isLoading && logs.length === 0" class="bg-white rounded-xl border border-dashed border-surface-200 p-8 sm:p-14 text-center space-y-5">
        <div class="size-20 bg-surface-50 rounded-xl flex items-center justify-center mx-auto text-surface-300">
          <svg class="size-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
        </div>
        <div class="space-y-1">
          <h3 class="text-base font-medium text-surface-900">No maintenance records found</h3>
          <p class="text-xs text-surface-500">Get started by logging your first asset maintenance activity.</p>
        </div>
        <button (click)="openModal()" class="text-xs font-medium text-primary-600  tracking-wide hover:text-primary-700">Add Log Now</button>
      </div>

      <div *ngIf="!isLoading && logs.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
        <div *ngFor="let log of logs" class="group bg-white rounded-xl shadow-sm border border-surface-200 p-5 sm:p-6 hover:border-primary-300 transition-all duration-300 relative overflow-hidden">
          <div class="flex justify-between items-start mb-4 relative z-10">
             <div class="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center border border-primary-100 shadow-sm group-hover:scale-110 transition-transform">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066-1.543.94-3.31-.826-2.37-2.37-1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
             </div>
             <span class="px-2 py-0.5 text-[10px] font-medium  tracking-wide rounded-xl border transition-colors shadow-sm" [ngClass]="{
               'bg-emerald-50 text-emerald-700 border-emerald-100': log.status === 'Completed',
               'bg-amber-50 text-amber-700 border-amber-100': log.status === 'In Progress' || log.status === 'Pending',
               'bg-rose-50 text-rose-700 border-rose-100': log.status === 'Overdue'
             }">{{ log.status }}</span>
          </div>

          <div class="relative z-10">
            <h3 class="text-[15px] font-extrabold text-surface-900 group-hover:text-primary-600 transition-colors leading-snug">{{ log.assetName }}</h3>
            <p class="text-[10px] font-mono font-medium text-surface-400  tracking-wider mb-5 flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-surface-200 shrink-0"></span>
              <span class="truncate min-w-0">{{ log.assetTag || 'NO TAG' }}</span>
            </p>
            
            <div class="space-y-2.5 mb-5 bg-surface-50 p-3.5 sm:p-4 rounded-xl border border-surface-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
              <div class="flex justify-between items-center text-[10px]">
                <span class="font-medium text-surface-400  tracking-wide">Service Type</span>
                <span class="font-medium text-surface-900">{{ log.serviceType }}</span>
              </div>
              <div class="flex justify-between items-center text-[10px]">
                <span class="font-medium text-surface-400  tracking-wide">Cost</span>
                <span class="font-medium" [class.text-rose-600]="log.cost > 0">{{ log.cost | currency }}</span>
              </div>
              <div class="flex justify-between items-center text-[10px]">
                <span class="font-medium text-surface-400  tracking-wide">Log Date</span>
                <span class="font-medium text-indigo-600">{{ log.maintenanceDate | date:'mediumDate' }}</span>
              </div>
            </div>

            <p class="text-xs text-surface-600 leading-relaxed italic border-l-2 border-surface-100 pl-3 line-clamp-2 min-h-[2.5rem] group-hover:border-primary-400 transition-colors">
              "{{ log.description || 'No detailed description provided.' }}"
            </p>
          </div>

          <!-- Decorative Background Element -->
          <div class="absolute -right-4 -bottom-4 w-24 h-24 bg-surface-50 rounded-full group-hover:bg-primary-50 transition-colors duration-500 z-0 opacity-50"></div>
        </div>
      </div>

      <!-- Add Log Modal -->
      <div *ngIf="showModal" class="fixed inset-0 z-[200] flex items-start sm:items-center justify-center p-5 sm:p-6 bg-surface-900/60 backdrop-blur-sm animate-in fade-in duration-300 overflow-y-auto">
        <div class="bg-white rounded-xl shadow-sm border border-surface-200 w-full max-w-lg max-h-[85vh] overflow-y-auto mt-16 sm:mt-0 animate-in zoom-in-95 duration-300 relative z-[201]">
          <div class="px-7 py-6 border-b border-surface-100 flex justify-between items-center bg-surface-50/50">
            <div>
              <h3 class="text-xl font-medium text-surface-900">Log <span class="text-primary-600">Maintenance</span></h3>
              <p class="text-[10px] font-medium text-surface-400  tracking-wide">New record entry</p>
            </div>
            <button (click)="closeModal()" class="p-2 hover:bg-surface-100 rounded-xl transition-colors">
              <svg class="w-5 h-5 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <form (submit)="saveLog()" class="p-7 space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div class="space-y-1">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide px-1">Asset Name</label>
                <input type="text" [(ngModel)]="newLog.assetName" name="assetName" required
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium">
              </div>
              <div class="space-y-1">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide px-1">Asset Tag</label>
                <input type="text" [(ngModel)]="newLog.assetTag" name="assetTag"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium">
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div class="space-y-1">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide px-1">Service Type</label>
                <select [(ngModel)]="newLog.serviceType" name="serviceType" required
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium">
                  <option value="Repair">Repair</option>
                  <option value="Hardware Upgrade">Hardware Upgrade</option>
                  <option value="Firmware Update">Firmware Update</option>
                  <option value="Routine Check">Routine Check</option>
                </select>
              </div>
              <div class="space-y-1">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide px-1">Cost</label>
                <input type="number" [(ngModel)]="newLog.cost" name="cost"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium font-mono">
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div class="space-y-1">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide px-1">Date</label>
                <input type="date" [(ngModel)]="newLog.maintenanceDate" name="maintenanceDate" required
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium">
              </div>
              <div class="space-y-1">
                <label class="text-[10px] font-medium text-surface-400  tracking-wide px-1">Status</label>
                <select [(ngModel)]="newLog.status" name="status" required
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium">
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-[10px] font-medium text-surface-400  tracking-wide px-1">Description</label>
              <textarea [(ngModel)]="newLog.description" name="description" rows="3"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium resize-none"></textarea>
            </div>

            <div class="pt-4 flex gap-3">
              <button type="button" (click)="closeModal()"
                class="flex-1 h-12 bg-surface-100 text-surface-700 rounded-xl text-[10px] font-medium  tracking-wide hover:bg-surface-200 transition-all active:scale-95">
                Cancel
              </button>
              <button type="submit" [disabled]="isSubmitting"
                class="flex-1 h-12 bg-primary-600 text-white rounded-xl text-[10px] font-medium  tracking-wide hover:bg-primary-700 shadow-sm transition-all active:scale-95 disabled:opacity-50">
                {{ isSubmitting ? 'Saving...' : 'Confirm Log' }}
              </button>
            </div>
          </form>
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
export class AssetMaintenanceComponent implements OnInit {
  private assetService = inject(AssetService);
  private toast = inject(ToastService);

  logs: AssetMaintenance[] = [];
  isLoading = true;
  showModal = false;
  isSubmitting = false;

  newLog: AssetMaintenance = {
    assetName: '',
    assetTag: '',
    serviceType: 'Repair',
    cost: 0,
    maintenanceDate: new Date().toISOString().split('T')[0],
    description: '',
    status: 'In Progress'
  };

  ngOnInit() {
    this.fetchLogs();
  }

  fetchLogs() {
    this.isLoading = true;
    this.assetService.getMaintenanceLogs().subscribe({
      next: (res) => {
        if (res.success) {
          this.logs = res.data.map((m: any) => ({
            id: m.id,
            assetId: m.asset_id,
            assetName: m.asset_name,
            assetTag: m.asset_tag,
            serviceType: m.service_type,
            cost: Number(m.cost),
            maintenanceDate: m.maintenance_date,
            description: m.description,
            status: m.status
          }));
        }
        this.isLoading = false;
      },
      error: () => {
        this.toast.show('Failed to load maintenance logs', 'error');
        this.isLoading = false;
      }
    });
  }

  openModal() {
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.resetForm();
  }

  resetForm() {
    this.newLog = {
      assetName: '',
      assetTag: '',
      serviceType: 'Repair',
      cost: 0,
      maintenanceDate: new Date().toISOString().split('T')[0],
      description: '',
      status: 'In Progress'
    };
  }

  saveLog() {
    if (!this.newLog.assetName || !this.newLog.serviceType) {
      this.toast.show('Asset name and service type are required', 'info');
      return;
    }

    this.isSubmitting = true;
    this.assetService.saveMaintenanceLog(this.newLog).subscribe({
      next: (res) => {
        this.toast.show('Maintenance log added successfully', 'success');
        this.closeModal();
        this.fetchLogs();
        this.isSubmitting = false;
      },
      error: (err) => {
        this.toast.show(err.error?.message || 'Failed to save log', 'error');
        this.isSubmitting = false;
      }
    });
  }
}
