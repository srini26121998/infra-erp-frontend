import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { AttendanceService, AttendanceRecord } from '../../../core/services/attendance.service';

@Component({
  selector: 'app-attendance-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TableComponent,
    ButtonComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-1">
        <div>
           <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">Presence Intelligence</h1>
           <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">Real-time tracking and operational compliance</p>
        </div>
        
        <!-- Controls -->
        <div class="flex flex-wrap items-center gap-3 bg-white p-2 rounded-xl border border-surface-100 shadow-sm">
              <div class="flex items-center gap-2 px-3 py-2 bg-emerald-50 rounded-lg border border-emerald-100 transition-all hover:border-emerald-200 group">
                 <input type="checkbox" id="wfh" [(ngModel)]="isWFH" class="size-3.5 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer">
                 <label for="wfh" class="font-medium bg-emerald-100 text-emerald-700 px-4 py-2 rounded-xl text-[11px]  cursor-pointer select-none tracking-wider shadow-sm hover:bg-emerald-200 transition-all duration-200">Work From Home</label>
              </div>

              <div class="flex items-center gap-2 px-3 py-2 bg-primary-50 rounded-lg border border-primary-100 transition-all hover:border-primary-200 group">
                 <input type="checkbox" id="myHistory" [(ngModel)]="showMyHistory" (change)="fetchData()" class="size-3.5 rounded border-primary-300 text-primary-600 focus:ring-primary-500 cursor-pointer">
                 <label for="myHistory" class="font-medium bg-primary-100 text-primary-700 px-4 py-2 rounded-xl text-[11px]  cursor-pointer select-none tracking-wider shadow-sm hover:bg-primary-200 transition-all duration-200">My History</label>
              </div>
              
               <button (click)="markIn()" [disabled]="attendanceService.isCheckedIn()" 
                       [class]="attendanceService.isCheckedIn() ? 'bg-surface-100 text-surface-400 cursor-not-allowed' : isWFH ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:shadow-md hover:brightness-105 active:scale-[0.98]' : 'bg-gradient-primary text-white hover:shadow-md hover:brightness-105 active:scale-[0.98]'"
                       class="px-4 py-2 rounded-xl text-[11px] font-medium  transition-all duration-200 shadow-sm">
                 {{ isWFH ? 'WFH Check In' : 'Check In' }}
               </button>

                <button (click)="markOut()"
                        class="px-4 py-2 rounded-xl text-[11px] font-medium  transition-all duration-200 shadow-sm bg-rose-500 text-white hover:shadow-md hover:brightness-105 active:scale-[0.98]">
                  Check Out
                </button>

                <button (click)="openConfig()"
                        class="px-4 py-2 bg-surface-50 text-surface-600 rounded-xl border border-surface-200 hover:bg-white hover:border-primary-500 hover:text-primary-600 transition-all text-[11px] font-medium  tracking-tight shadow-sm">
                  Config
                </button>
         </div>
      </div>

      <!-- Config Modal Overlay -->
      <div *ngIf="showConfig" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-900/40 backdrop-blur-sm animate-in fade-in duration-300">
         <div class="bg-white rounded-3xl w-full max-w-3xl shadow-xl border border-white overflow-hidden animate-in zoom-in-95 duration-300">
            <!-- Header -->
            <div class="p-5 border-b border-surface-100 flex items-center justify-between bg-surface-50/30">
               <div>
                  <h3 class="text-lg font-medium text-surface-900 tracking-tight leading-none">Attendance Configuration</h3>
                  <p class="text-[11px] text-surface-500 font-medium mt-1.5  tracking-wider">System-wide geofencing and shift protocols</p>
               </div>
               <button (click)="showConfig = false" class="size-9 rounded-xl flex items-center justify-center text-surface-400 hover:bg-white hover:text-surface-900 transition-all border border-transparent hover:border-surface-100 shadow-sm">
                  <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
               </button>
            </div>
            
            <div class="p-6 space-y-6">
               <!-- Geospatial Section -->
               <div class="space-y-4">
                  <div class="flex items-center gap-2">
                     <div class="size-1.5 rounded-full bg-primary-500"></div>
                     <h4 class="text-[10px] font-medium text-surface-400  tracking-wide">Geospatial Verification Registry</h4>
                  </div>
                  
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                     <div class="space-y-1.5">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Office Latitude</label>
                        <input type="number" [(ngModel)]="editConfig.officeLat" 
                               class="w-full bg-surface-50 border border-surface-100 rounded-xl px-3 py-2.5 text-sm font-medium text-surface-900 focus:outline-none focus:border-primary-500 transition-all font-mono">
                     </div>
                     <div class="space-y-1.5">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Office Longitude</label>
                        <input type="number" [(ngModel)]="editConfig.officeLng" 
                               class="w-full bg-surface-50 border border-surface-100 rounded-xl px-3 py-2.5 text-sm font-medium text-surface-900 focus:outline-none focus:border-primary-500 transition-all font-mono">
                     </div>
                     <div class="space-y-1.5">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Geofence Radius (m)</label>
                        <input type="number" [(ngModel)]="editConfig.geofenceRadius" 
                               class="w-full bg-surface-50 border border-surface-100 rounded-xl px-3 py-2.5 text-sm font-medium text-surface-900 focus:outline-none focus:border-primary-500 transition-all font-mono">
                     </div>
                  </div>
               </div>

               <!-- Protocol Section -->
               <div class="space-y-4 pt-2 border-t border-surface-100">
                  <div class="flex items-center gap-2">
                     <div class="size-1.5 rounded-full bg-indigo-500"></div>
                     <h4 class="text-[10px] font-medium text-surface-400  tracking-wide">Operational Shift Protocol</h4>
                  </div>
                  
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                     <div class="space-y-1.5">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Shift Start Time</label>
                        <input type="time" [(ngModel)]="editConfig.shiftStartTime" 
                               class="w-full bg-surface-50 border border-surface-100 rounded-xl px-3 py-2.5 text-sm font-medium text-surface-900 focus:outline-none focus:border-indigo-500 transition-all font-mono">
                     </div>
                     <div class="space-y-1.5">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Shift End Time</label>
                        <input type="time" [(ngModel)]="editConfig.shiftEndTime" 
                               class="w-full bg-surface-50 border border-surface-100 rounded-xl px-3 py-2.5 text-sm font-medium text-surface-900 focus:outline-none focus:border-indigo-500 transition-all font-mono">
                     </div>
                     <div class="space-y-1.5">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Compliance Status</label>
                        <div class="w-full bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2.5 flex items-center gap-2">
                           <div class="size-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                           <span class="text-[10px] font-medium text-emerald-700 tracking-wider">ACTIVE GEOFENCE</span>
                        </div>
                     </div>
                  </div>
               </div>
               
               <!-- Note -->
               <div class="p-4 bg-primary-50/40 rounded-xl border border-primary-100 flex gap-4">
                  <div class="size-9 bg-white rounded-xl flex items-center justify-center text-primary-600 shadow-sm shrink-0">
                     <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  </div>
                  <div>
                     <span class="text-[10px] font-medium text-primary-700  tracking-wide block mb-0.5">Admin Directive</span> 
                     <p class="text-[11px] text-surface-500 leading-relaxed font-medium">
                        Modified coordinates will immediately redefine the verification perimeter. Please ensure GPS data is validated via reliable geospatial providers.
                     </p>
                  </div>
               </div>
            </div>
            
            <!-- Footer -->
            <div class="p-5 bg-surface-50/50 border-t border-surface-100 flex justify-end gap-3">
               <button (click)="showConfig = false" class="px-5 py-2 bg-white text-surface-600 rounded-xl text-[11px] font-medium  tracking-wide border border-surface-200 hover:bg-surface-50 transition-all">Discard</button>
               <button (click)="updateConfig()" class="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-[11px] font-medium  tracking-wide shadow-sm transition-all active:scale-95">Save Configuration</button>
            </div>
         </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <!-- Total -->
        <div (click)="setFilter('log-entries')" class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer" [ngClass]="selectedFilter === 'log-entries' ? 'bg-primary-50 border-primary-200 ring-2 ring-primary-200' : 'bg-white border-surface-200'">
            <div class="flex justify-between items-start">
              <div class="size-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300" [ngClass]="selectedFilter === 'log-entries' ? 'bg-primary-100 text-primary-700' : 'bg-surface-100 text-surface-700'">
                 <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              </div>
              <span class="text-[10px] font-medium tracking-wider " [ngClass]="selectedFilter === 'log-entries' ? 'text-primary-600' : 'text-surface-400'">Log Entries</span>
            </div>
            <div class="mt-4">
              <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ attendanceService.logs().length }}</p>
              <p class="text-xs font-medium text-surface-500  mt-2">Total Records</p>
            </div>
        </div>

        <!-- Present -->
        <div (click)="setFilter('validated-presence')" class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer" [ngClass]="selectedFilter === 'validated-presence' ? 'bg-emerald-50 border-emerald-200 ring-2 ring-emerald-200' : 'bg-white border-surface-200'">
            <div class="flex justify-between items-start">
              <div class="size-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300" [ngClass]="selectedFilter === 'validated-presence' ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-50 text-emerald-600'">
                 <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <span class="text-[10px] font-medium px-2 py-0.5 rounded-full" [ngClass]="selectedFilter === 'validated-presence' ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-50 text-emerald-600'">Validated Presence</span>
            </div>
            <div class="mt-4">
              <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ getPresentCount() }}</p>
              <p class="text-xs font-medium text-surface-500  mt-2">In Compliance</p>
            </div>
        </div>

        <!-- Late -->
        <div (click)="setFilter('tardy-events')" class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer" [ngClass]="selectedFilter === 'tardy-events' ? 'bg-amber-50 border-amber-200 ring-2 ring-amber-200' : 'bg-white border-surface-200'">
            <div class="flex justify-between items-start">
              <div class="size-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300" [ngClass]="selectedFilter === 'tardy-events' ? 'bg-amber-100 text-amber-700' : 'bg-amber-50 text-amber-600'">
                 <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <span class="text-[10px] font-medium px-2 py-0.5 rounded-full" [ngClass]="selectedFilter === 'tardy-events' ? 'bg-amber-100 text-amber-800' : 'bg-amber-50 text-amber-600'">Tardy Events</span>
            </div>
            <div class="mt-4">
              <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ getLateCount() }}</p>
              <p class="text-xs font-medium text-surface-500  mt-2">Late / Half Day</p>
            </div>
        </div>

        <!-- Absent -->
        <div (click)="setFilter('absence-records')" class="rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer" [ngClass]="selectedFilter === 'absence-records' ? 'bg-rose-50 border-rose-200 ring-2 ring-rose-200' : 'bg-white border-surface-200'">
            <div class="flex justify-between items-start">
              <div class="size-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300" [ngClass]="selectedFilter === 'absence-records' ? 'bg-rose-100 text-rose-700' : 'bg-rose-50 text-rose-600'">
                 <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <span class="text-[10px] font-medium px-2 py-0.5 rounded-full" [ngClass]="selectedFilter === 'absence-records' ? 'bg-rose-100 text-rose-800' : 'bg-rose-50 text-rose-600'">Absence Records</span>
            </div>
            <div class="mt-4">
              <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ getAbsentCount() }}</p>
              <p class="text-xs font-medium text-surface-500  mt-2">Unscheduled</p>
            </div>
        </div>
      </div>

      <!-- Table Section -->
      <div class="mt-1">
        <app-table class="text-xs md:text-sm"
          [data]="filteredLogs" 
          [columns]="columns" 
          (rowClick)="handleRowClick($event)">
        </app-table>
      </div>
    </div>

  `
})
export class AttendanceListComponent implements OnInit {
  public attendanceService = inject(AttendanceService);
  private toast = inject(ToastService);
  private router = inject(Router);

  isWFH = false;
  showMyHistory = false;
  showConfig = false;
  myRecords: AttendanceRecord[] = [];
  selectedFilter: string | null = null;

  editConfig = {
    branchId: null as string | null,
    officeLat: 12.9716,
    officeLng: 77.5946,
    geofenceRadius: 200,
    shiftStartTime: '09:30',
    shiftEndTime: '18:30'
  };

  columns = [
    { key: 'employeeId', label: 'Employee ID', type: 'text' },
    { key: 'employeeName', label: 'Employee Name', type: 'text' },
    { key: 'date', label: 'Date', type: 'date' },
    { key: 'checkIn', label: 'Check-In Time', type: 'text' },
    { key: 'checkOut', label: 'Check-Out Time', type: 'text' },
    { key: 'status', label: 'Status', type: 'badge' }
  ] as any[];

  ngOnInit() {
    this.fetchData();
    // Ensure the checkout button reflects the current user's today status
    this.attendanceService.refreshMyTodayStatus();
  }

  fetchData() {
    if (this.showMyHistory) {
      this.attendanceService.getMyAttendance(1, 30).subscribe({
        next: (res) => {
          this.myRecords = res.data;
        },
        error: (err) => {
          this.toast.show(err.message || 'Failed to fetch your attendance records', 'error');
        }
      });
    } else {
      this.attendanceService.fetchAttendance(1, 20).subscribe({
        error: (err) => {
          this.toast.show(err.message || 'Failed to fetch team attendance records', 'error');
        }
      });
    }
  }

  handleRowClick(row: any) {
    this.router.navigate(['/attendance', row.id, 'insights']);
  }

  get filteredLogs(): AttendanceRecord[] {
    const logs = this.showMyHistory ? this.myRecords : this.attendanceService.logs();
    if (!this.selectedFilter) return logs;
    switch (this.selectedFilter) {
      case 'log-entries': return logs;
      case 'validated-presence': return logs.filter(l => l.status === 'Present' || l.status === 'WFH');
      case 'tardy-events': return logs.filter(l => l.status === 'Late' || l.status === 'Half Day');
      case 'absence-records': return logs.filter(l => l.status === 'Absent');
      default: return logs;
    }
  }

  setFilter(filter: string | null) {
    this.selectedFilter = this.selectedFilter === filter ? null : filter;
  }

  getPresentCount(): number {
    return this.attendanceService.logs().filter(l => l.status === 'Present' || l.status === 'WFH').length;
  }

  getLateCount(): number {
    return this.attendanceService.logs().filter(l => l.status === 'Late' || l.status === 'Half Day').length;
  }

  getAbsentCount(): number {
    return this.attendanceService.logs().filter(l => l.status === 'Absent').length;
  }

  async markIn() {
    try {
      const msg = await this.attendanceService.checkIn(this.isWFH);
      this.toast.show(msg, 'success');
      this.fetchData();
    } catch (err: any) {
      this.toast.show(err.message, 'error');
    }
  }

  async markOut() {
    try {
      const msg = await this.attendanceService.checkOut();
      this.toast.show(msg, 'success');
      this.fetchData();
    } catch (err: any) {
      this.toast.show(err.message, 'error');
    }
  }

  openConfig() {
    this.editConfig = {
      branchId: null,
      officeLat: this.attendanceService.getOfficeLocation().lat,
      officeLng: this.attendanceService.getOfficeLocation().lng,
      geofenceRadius: this.attendanceService.getGeofenceRadius(),
      shiftStartTime: this.attendanceService.getShiftStartTime(),
      shiftEndTime: '18:30' // Default fallback
    };
    this.showConfig = true;
  }

  updateConfig() {
    this.attendanceService.updateAttendanceConfig(this.editConfig).subscribe({
      next: (res) => {
        if (res.success) {
          this.toast.show('Attendance configuration updated successfully', 'success');
          this.showConfig = false;
        } else {
          this.toast.show(res.message || 'Failed to update configuration', 'error');
        }
      },
      error: (err) => {
        this.toast.show(err.message || 'API Error: Failed to update configuration', 'error');
      }
    });
  }
}



