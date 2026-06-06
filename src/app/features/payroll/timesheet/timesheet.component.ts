import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { TimesheetService } from '../../../core/services/timesheet.service';
import { TimesheetEntry, WeeklyTimesheetRow } from '../../../core/models/timesheet.model';

@Component({
  selector: 'app-timesheet',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastComponent],
  providers: [DatePipe],
  template: `
    <app-toast></app-toast>
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- PAGE HEADER -->
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2 mb-1.5">
                <span class="px-2 py-0.5 bg-white border border-surface-200 rounded-md text-[10px] font-medium  tracking-wide text-surface-900">Active</span>
                <span class="text-[11px] font-medium text-surface-400  tracking-wider">Week {{ currentWeekNumber }}, {{ currentPeriodEnd | date:'yyyy' }}</span>
              </div>
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">Timesheet Portal</h1>
              <p class="text-[12px] text-surface-400 mt-0.5">Record project billing hours accurately. Verify client cost codes match the work orders.</p>
            </div>

            <div class="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
              <div class="flex items-center bg-white border border-surface-200 rounded-xl p-1 w-full sm:w-auto shadow-sm">
                <button
                  (click)="previousWeek()"
                  [disabled]="status !== 'Draft' || isLoading()"
                  class="p-2 hover:bg-surface-50 rounded-xl text-surface-400 hover:text-surface-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                    <path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
                <div class="px-4 text-center min-w-[140px]">
                  <span class="block text-[10px] font-medium text-surface-400  tracking-wide">Period Ending</span>
                  <span class="block text-sm font-medium text-surface-900">{{ currentPeriodEnd | date:'dd-MMM-yyyy' }}</span>
                </div>
                <button
                  (click)="nextWeek()"
                  [disabled]="status !== 'Draft' || isLoading()"
                  class="p-2 hover:bg-surface-50 rounded-xl text-surface-400 hover:text-surface-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                    <path d="M9 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
              </div>

              <button
                *ngIf="status === 'Draft'"
                (click)="submitTimesheet()"
                [disabled]="isLoading()"
                class="w-full sm:w-auto px-5 py-2.5 bg-white border border-surface-200 hover:border-surface-200 rounded-xl text-xs font-medium  text-surface-900 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50">
                <span>{{ isLoading() ? 'Submitting...' : 'Submit Timesheet' }}</span>
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </button>

              <button *ngIf="status === 'Submitted'" disabled class="w-full sm:w-auto px-5 py-2.5 bg-white border border-surface-200 rounded-xl text-xs font-medium  text-surface-400 transition-all flex items-center justify-center gap-2 cursor-not-allowed opacity-60">
                <span>Submitted</span>
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </button>
            </div>
          </div>

      <!-- Stats Overview -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="bg-white p-4 rounded-xl border border-surface-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300">
          <span class="text-[13px] font-medium text-surface-500 tracking-wide">Utilization</span>
          <div class="flex items-end gap-2 mt-2">
            <span class="text-[26px] font-medium text-surface-900 leading-none">{{ calculateUtilization() }}%</span>
            <span class="text-xs font-medium text-surface-500 mb-0.5">/ 100% target</span>
          </div>
          <div class="w-full bg-surface-100 h-1 mt-3 rounded-full overflow-hidden">
            <div class="h-full bg-emerald-500 transition-all duration-1000" [style.width.%]="calculateUtilization()"></div>
          </div>
        </div>

        <div class="bg-white p-4 rounded-xl border border-surface-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300">
          <span class="text-[13px] font-medium text-surface-500 tracking-wide">Total Hours</span>
          <div class="flex items-end gap-2 mt-2">
            <span class="text-[26px] font-medium text-surface-900 leading-none">{{ calculateTotal() }}</span>
            <span *ngIf="calculateTotal() >= 40" class="text-xs font-medium text-emerald-600 mb-0.5 bg-white border border-surface-200 px-1.5 py-0.5 rounded">Aligned</span>
            <span *ngIf="calculateTotal() < 40" class="text-xs font-medium text-amber-600 mb-0.5 bg-white border border-surface-200 px-1.5 py-0.5 rounded">Under</span>
          </div>
          <p class="text-xs text-surface-400 mt-2">Standard 40h work week</p>
        </div>

        <div class="bg-white p-4 rounded-xl border border-surface-200 shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300">
          <span class="text-[13px] font-medium text-surface-500 tracking-wide">Billable Efficiency</span>
          <div class="flex items-end gap-2 mt-2">
            <span class="text-[26px] font-medium text-surface-900 leading-none">{{ calculateBillableEfficiency() }}%</span>
            <span class="text-xs font-medium text-amber-600 mb-0.5">Revenue Gen</span>
          </div>
          <p class="text-xs text-surface-400 mt-2">{{ calculateBillableHours() }}h Billable / {{ calculateTotal() }}h Total</p>
        </div>

        <div class="bg-white p-4 rounded-xl border border-surface-200 shadow-sm relative overflow-hidden group cursor-pointer hover:shadow-md transition-all duration-300">
          <div class="absolute inset-0 bg-surface-100 animate-pulse rounded-xl" *ngIf="isLoading()"></div>
          <span class="text-[13px] font-medium text-surface-500 tracking-wide relative z-10">Workflow Status</span>
          <div class="mt-2 relative z-10">
            <div class="flex items-center gap-2">
              <div [ngClass]="{'bg-amber-400': status === 'Draft', 'bg-emerald-500': status === 'Submitted'}" class="size-2 rounded-full animate-pulse"></div>
              <span class="text-[26px] font-medium text-surface-900 leading-none">{{ status === 'Draft' ? 'Draft Mode' : (status === 'Approved' ? 'Approved' : 'Pending Approval') }}</span>
            </div>
          </div>
          <div class="mt-4 flex flex-wrap gap-2 relative z-10">
            <button (click)="saveDraft()" [disabled]="status !== 'Draft' || isLoading()" class="flex-1 bg-white border border-surface-200 hover:bg-surface-50 py-1.5 rounded-xl text-[10px] font-medium text-surface-900 tracking-wide transition-all disabled:opacity-50 min-w-[80px]">Save Draft</button>
            <button (click)="runAudit()" [disabled]="status !== 'Draft' || isLoading()" class="flex-1 bg-white border border-surface-200 hover:bg-surface-50 py-1.5 rounded-xl text-[10px] font-medium text-surface-900 tracking-wide transition-all disabled:opacity-50 min-w-[80px]">Audit Log</button>
          </div>
        </div>
      </div>

      <!-- Timesheet Grid -->
      <div class="bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden flex flex-col">
        <div class="w-full overflow-x-auto custom-scrollbar">
          <table class="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr class="bg-surface-50 border-b border-surface-200">
                <th class="p-3 md:p-4 w-64 min-w-[200px] md:min-w-[250px]"><span class="text-[10px] font-medium text-surface-400  tracking-wide">Project & Cost Code</span></th>
                <th class="p-3 md:p-4 w-32"><span class="text-[10px] font-medium text-surface-400  tracking-wide">Task Type</span></th>
                <th *ngFor="let day of days" class="p-2 md:p-4 text-center min-w-[70px] md:min-w-[80px]">
                  <div class="flex flex-col items-center">
                    <span class="text-[10px] font-medium text-surface-400  tracking-wide mb-0.5">{{ day.name.substring(0, 3) }}</span>
                    <span class="text-[10px] font-medium text-emerald-600 bg-white px-1.5 py-0.5 rounded border border-surface-200">{{ day.date | date:'dd-MMM' }}</span>
                  </div>
                </th>
                <th class="p-3 md:p-4 text-center w-24"><span class="text-[10px] font-medium text-surface-400  tracking-wide">Total</span></th>
                <th class="p-3 md:p-4 w-16"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-100">
              <tr *ngFor="let row of rows; let i = index" class="group hover:bg-surface-50/50 transition-colors">
                <td class="p-3 md:p-4 align-top">
                  <div class="space-y-3">
                    <div class="relative group/select">
                        <select [(ngModel)]="row.project" [disabled]="status !== 'Draft' || isLoading()" 
                            class="w-full h-9 md:h-10 pl-3 pr-8 bg-white border border-surface-200 rounded-xl text-[12px] md:text-[13px] font-medium text-surface-700 outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 appearance-none transition-all disabled:bg-surface-50 disabled:text-surface-400">
                          <option value="" disabled>Select Project</option>
                          <option *ngFor="let p of projects" [value]="p">{{ p }}</option>
                        </select>
                        <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-surface-400 group-hover/select:text-emerald-500 transition-colors">
                            <svg class="size-3.5 md:size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 9l-7 7-7-7" /></svg>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 px-3 h-7 md:h-8 bg-surface-50 border border-surface-200 rounded-lg focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/10 transition-all">
                      <span class="text-[9px] md:text-[10px] font-medium text-surface-400  tracking-wide shrink-0">Code:</span>
                      <input type="text" [(ngModel)]="row.costCode" [disabled]="status !== 'Draft' || isLoading()" 
                        placeholder="e.g. PRJ-001" 
                        class="w-full bg-transparent border-none text-[10px] md:text-[11px] font-medium text-surface-600 outline-none placeholder:text-surface-300 placeholder:font-medium">
                    </div>
                  </div>
                </td>
                <td class="p-3 md:p-4 align-top">
                  <select [(ngModel)]="row.taskType" [disabled]="status !== 'Draft' || isLoading()" class="w-full h-9 md:h-10 px-2 md:px-3 bg-white border border-surface-200 rounded-lg text-xs md:text-sm font-medium text-surface-700 outline-none transition-all disabled:bg-surface-50">
                    <option value="Billable">Billable</option>
                    <option value="Non-Billable">Non-Billable</option>
                    <option value="Overhead">Overhead</option>
                  </select>
                </td>
                <td *ngFor="let day of days; let j = index" class="p-1.5 md:p-2 align-top">
                  <input type="number" [(ngModel)]="row.hours[j]" [disabled]="status !== 'Draft' || isLoading()" min="0" max="24" placeholder="-" (ngModelChange)="onHoursChange()" class="w-full h-10 md:h-12 text-center bg-white border border-surface-200 rounded-xl text-xs md:text-sm font-medium text-surface-900 outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all placeholder:text-surface-200 disabled:bg-surface-50">
                </td>
                <td class="p-3 md:p-4 align-top text-center">
                  <div class="h-9 md:h-10 flex items-center justify-center bg-surface-100 rounded-lg border border-surface-200">
                    <span class="text-xs md:text-sm font-medium text-surface-900 font-mono">{{ calculateRowTotal(row) }}</span>
                  </div>
                </td>
                <td class="p-3 md:p-4 align-top text-center">
                  <button (click)="removeRow(i)" [disabled]="status !== 'Draft' || isLoading()" class="size-8 md:size-10 flex items-center justify-center text-surface-300 hover:text-rose-500 rounded-lg transition-all disabled:opacity-30">
                    <svg class="size-4 md:size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <div *ngIf="status === 'Draft'" class="p-4 border-t border-surface-50 bg-white">
            <button (click)="addRow()" [disabled]="isLoading()" class="flex items-center gap-2 text-[10px] md:text-xs font-medium text-surface-900 tracking-wide  hover:text-surface-600 transition-colors disabled:opacity-50">
              <div class="size-5 md:size-6 rounded-lg bg-white flex items-center justify-center border border-surface-200">
                <svg class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M12 4v16m8-8H4" /></svg>
              </div>
              <span>Add Project</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
  `
})
export class TimesheetComponent implements OnInit {
  private toast = inject(ToastService);
  private datePipe = inject(DatePipe);
  private timesheetService = inject(TimesheetService);

  currentPeriodEnd: Date = new Date();
  currentWeekNumber = 10;
  status: 'Draft' | 'Submitted' | 'Approved' = 'Draft';
  days: { name: string; date: Date }[] = [];
  isLoading = this.timesheetService.isLoading;

  projects = [
    'Highway XYZ Construction',
    'Smart City IT Infrastructure',
    'Substation Maintenance',
    'Internal - Training',
    'Internal - Meetings'
  ];

  rows: WeeklyTimesheetRow[] = [
    { project: 'Highway XYZ Construction', hours: [0, 0, 0, 0, 0, 0, 0], taskType: 'Billable', costCode: 'PRJ-HW-001' }
  ];

  ngOnInit() {
    // Set current period to nearest Sunday
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? 0 : 7);
    this.currentPeriodEnd = new Date(today.getFullYear(), today.getMonth(), diff);

    this.updateWeekInfo();
    this.loadTimesheetData();
  }

  private updateWeekInfo() {
    this.currentWeekNumber = this.getWeekNumber(this.currentPeriodEnd);
    this.generateWeekDays();
  }

  private getWeekNumber(d: Date): number {
    const date = new Date(d.getTime());
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
    const week1 = new Date(date.getFullYear(), 0, 4);
    return 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
  }

  generateWeekDays() {
    this.days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(this.currentPeriodEnd);
      date.setDate(date.getDate() - i);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
      this.days.push({ name: dayName, date: date });
    }
  }

  loadTimesheetData() {
    // Determine month and year for filtering (based on current period end)
    const month = this.currentPeriodEnd.getMonth() + 1;
    const year = this.currentPeriodEnd.getFullYear();

    this.timesheetService.fetchTimesheets('EMP-0001', month, year).subscribe(entries => {
      if (entries.length > 0) {
        const rowMap = new Map<string, WeeklyTimesheetRow>();

        // Use local day strings for comparison to avoid timezone shifts
        const dayIsoStrings = this.days.map(d => d.date.toISOString().split('T')[0]);

        entries.forEach(entry => {
          // Parse project and taskType from description
          let project = entry.description || 'Unknown Project';
          let taskType: 'Billable' | 'Non-Billable' | 'Overhead' = 'Billable';

          if (project.includes(' - ')) {
            const parts = project.split(' - ');
            project = parts[0];
            const type = parts[1];
            if (type === 'Billable' || type === 'Non-Billable' || type === 'Overhead') {
              taskType = type as any;
            }
          }

          const key = `${project}-${taskType}`;
          if (!rowMap.has(key)) {
            // Ensure project exists in the dropdown options
            if (project && !this.projects.includes(project)) {
              this.projects.push(project);
            }

            rowMap.set(key, {
              project,
              taskType,
              hours: [0, 0, 0, 0, 0, 0, 0],
              costCode: 'CC-' + project.substring(0, 3).toUpperCase()
            });
          }

          const row = rowMap.get(key)!;
          const entryDateStr = new Date(entry.workDate).toISOString().split('T')[0];

          const dayIndex = dayIsoStrings.indexOf(entryDateStr);
          if (dayIndex !== -1) {
            row.hours[dayIndex] = Number(entry.hoursWorked);
          }
        });

        this.rows = Array.from(rowMap.values());
        if (this.rows.length === 0) {
          this.resetToDefaultRow();
        }

        // Sync overall status (if any entry is Submitted/Approved, lock the sheet)
        const activeStatus = entries.find(e => e.status !== 'Draft')?.status;
        if (activeStatus) {
          this.status = activeStatus as any;
        } else {
          this.status = 'Draft';
        }
      } else {
        this.resetToDefaultRow();
        this.status = 'Draft';
      }
    });
  }

  private resetToDefaultRow() {
    this.rows = [
      { project: 'Highway XYZ Construction', hours: [0, 0, 0, 0, 0, 0, 0], taskType: 'Billable', costCode: 'CCPRJ-HW-001' }
    ];
  }

  previousWeek() {
    this.currentPeriodEnd.setDate(this.currentPeriodEnd.getDate() - 7);
    this.currentPeriodEnd = new Date(this.currentPeriodEnd);
    this.updateWeekInfo();
    this.loadTimesheetData();
  }

  nextWeek() {
    this.currentPeriodEnd.setDate(this.currentPeriodEnd.getDate() + 7);
    this.currentPeriodEnd = new Date(this.currentPeriodEnd);
    this.updateWeekInfo();
    this.loadTimesheetData();
  }

  calculateRowTotal(row: WeeklyTimesheetRow): number {
    return row.hours.reduce((a: number, b: number) => (a || 0) + (b || 0), 0);
  }

  calculateTotal(): number {
    return this.rows.reduce((sum, row) => sum + this.calculateRowTotal(row), 0);
  }

  calculateUtilization(): number {
    const total = this.calculateTotal();
    return Math.min(Math.round((total / 40) * 100), 100);
  }

  calculateBillableHours(): number {
    return this.rows
      .filter(r => r.taskType === 'Billable')
      .reduce((sum, row) => sum + this.calculateRowTotal(row), 0);
  }

  calculateBillableEfficiency(): number {
    const total = this.calculateTotal();
    if (total === 0) return 0;
    return Math.round((this.calculateBillableHours() / total) * 100);
  }

  addRow() {
    this.rows.push({ project: '', hours: [0, 0, 0, 0, 0, 0, 0], taskType: 'Billable', costCode: '' });
  }

  removeRow(index: number) {
    if (this.rows.length > 1) {
      this.rows.splice(index, 1);
    } else {
      this.toast.show('At least one entry is required', 'error');
    }
  }

  onHoursChange() { }

  saveDraft() {
    this.saveToBackend('Draft');
  }

  submitTimesheet() {
    const totalHours = this.calculateTotal();
    if (totalHours === 0) {
      this.toast.show('Cannot submit empty timesheet', 'error');
      return;
    }

    const missingCostCodes = this.rows.some(r => r.taskType === 'Billable' && !r.costCode);
    if (missingCostCodes) {
      this.toast.show('Validation Error: Missing Cost Codes', 'error');
      return;
    }

    this.saveToBackend('Submitted');
  }

  private saveToBackend(targetStatus: 'Draft' | 'Submitted') {
    const entries: Partial<TimesheetEntry>[] = [];

    this.rows.forEach(row => {
      row.hours.forEach((h, idx) => {
        if (h > 0) {
          entries.push({
            employeeId: 'EMP-0001', // Should be from auth
            workDate: this.days[idx].date.toISOString().split('T')[0],
            hoursWorked: h,
            description: `${row.project} - ${row.taskType}`,
            status: targetStatus
          });
        }
      });
    });

    if (entries.length === 0) {
      this.toast.show('No hours to save', 'info');
      return;
    }

    this.timesheetService.submitTimesheetEntries(entries).subscribe({
      next: () => {
        this.status = targetStatus === 'Submitted' ? 'Submitted' : 'Draft';
        this.toast.show(targetStatus === 'Submitted' ? 'Timesheet Submitted' : 'Draft Saved', 'success');
      },
      error: () => this.toast.show('Error saving timesheet', 'error')
    });
  }

  runAudit() {
    const totalHours = this.calculateTotal();
    const missingCostCodes = this.rows.some(r => r.taskType === 'Billable' && !r.costCode);
    const emptyProjects = this.rows.some(r => !r.project);

    if (totalHours === 0) {
      this.toast.show('Audit Failed: No hours logged', 'error');
    } else if (missingCostCodes) {
      this.toast.show('Audit Failed: Missing Cost Codes for Billable Items', 'error');
    } else if (emptyProjects) {
      this.toast.show('Audit Failed: Project selection required', 'error');
    } else {
      this.toast.show('Audit Passed: Compliance 100%', 'success');
    }
  }
}
