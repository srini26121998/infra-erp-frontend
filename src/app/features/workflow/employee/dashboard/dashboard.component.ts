import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { TicketService } from '../../../../core/services/ticket.service';
import { RouterLink } from '@angular/router';
import { AttendanceService, AttendanceRecord } from '../../../../core/services/attendance.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, CardComponent, RouterLink, DatePipe],
  template: `
    <div class="space-y-8 p-4 sm:p-6 lg:p-8 animate-fade-in max-w-[1400px] mx-auto">
      <div class="flex items-center gap-4 bg-white p-6 rounded-2xl border border-surface-200 shadow-sm">
        <div class="size-14 sm:size-16 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 shrink-0 border border-white/20">
           <span class="text-xl sm:text-2xl font-medium">JD</span>
        </div>
        <div class="min-w-0">
          <h1 class="text-2xl sm:text-3xl font-medium text-surface-900 tracking-tight truncate">Welcome, <span class="text-primary-600">John Doe</span></h1>
          <p class="text-xs sm:text-sm text-surface-500 mt-1 font-medium">You have <span class="font-medium text-emerald-600 underline decoration-2 underline-offset-4">{{myTasks().length}} active tasks</span> assigned for today.</p>
        </div>
      </div>

      <!-- Main Interaction Area -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Focus Task -->
        <div class="lg:col-span-2 space-y-6">
          <h3 class="text-[10px] font-medium text-surface-400  tracking-[0.2em] px-1">Critical Objective</h3>
          <app-card *ngIf="topTask() as task; else noTask" class="relative overflow-hidden border border-surface-200 shadow-xl ring-1 ring-emerald-500/5">
            <div class="absolute -right-16 -top-16 size-48 bg-emerald-500/5 rounded-full blur-3xl"></div>
            <div class="relative z-10 flex flex-col md:flex-row gap-8 p-2">
              <div class="flex-1 space-y-6 min-w-0">
                <div>
                  <span class="px-2 py-1 bg-red-100 text-red-700 text-[9px] font-medium  rounded-md mb-3 inline-block tracking-wide border border-red-200">{{task.priority}} PRIORITY</span>
                  <h2 class="text-xl sm:text-2xl font-medium text-surface-900 tracking-tight">{{task.subject}}</h2>
                  <p class="text-surface-500 text-sm mt-3 leading-relaxed font-medium line-clamp-3">{{task.description}}</p>
                </div>
                
                <div class="flex flex-wrap items-center gap-6">
                  <div class="space-y-1">
                    <p class="text-[9px] font-medium text-surface-400  tracking-wide">SLA Deadline</p>
                    <div class="flex items-center gap-2 text-surface-900 font-medium">
                       <svg class="size-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2.5"/></svg>
                       <span class="text-xs sm:text-sm">{{task.deadline | date:'mediumDate'}}</span>
                    </div>
                  </div>
                  <div class="space-y-1">
                    <p class="text-[9px] font-medium text-surface-400  tracking-wide">Status Protocol</p>
                    <span class="px-2.5 py-1 bg-blue-50 text-blue-700 text-[10px] font-medium  rounded-lg border border-blue-100">{{task.status}}</span>
                  </div>
                </div>

                 <div class="flex flex-col sm:flex-row gap-3 pt-2">
                   <a routerLink="../submit" class="inline-flex items-center justify-center px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-lg hover:shadow-emerald-500/20 text-white font-medium rounded-xl transition-all shadow-md hover:-translate-y-0.5 active:scale-95  tracking-wide text-[10px] whitespace-nowrap">
                     Execute & Submit
                   </a>
                   <a routerLink="../details" class="px-6 py-4 bg-surface-100 hover:bg-surface-200 text-surface-700 font-medium rounded-xl transition-all text-center  tracking-wide text-[10px] border border-surface-200">
                     Full Details
                   </a>
                </div>
              </div>
              <div class="w-full md:w-48 bg-surface-50 rounded-2xl p-6 flex flex-col items-center justify-center text-center border border-surface-100 shadow-inner">
                 <div class="size-20 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin-slow flex items-center justify-center relative">
                    <span class="text-lg font-medium text-surface-900 absolute">80%</span>
                 </div>
                 <p class="text-[9px] font-medium text-surface-400  mt-4 tracking-wide">SLA Time Remaining</p>
                 <p class="text-sm text-emerald-600 font-medium mt-1">2h 14m</p>
              </div>
            </div>
          </app-card>
          
          <ng-template #noTask>
            <app-card class="py-20 text-center shadow-sm border-dashed border-2 border-surface-200 rounded-2xl bg-white">
               <div class="size-16 bg-surface-50 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-500 border border-surface-100 shadow-sm">
                 <svg class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2.5"/></svg>
               </div>
               <h3 class="text-xl font-medium text-surface-900">Execution Queue Clear</h3>
               <p class="text-sm text-surface-500 mt-2 font-medium">All assigned technical protocols have been completed.</p>
            </app-card>
          </ng-template>
        </div>

        <!-- Productivity Column -->
        <div class="space-y-8">
          <h3 class="text-[10px] font-medium text-surface-400  tracking-[0.2em] px-1">Performance Insight</h3>
          
          <app-card class="bg-surface-900 border-none text-white overflow-hidden relative shadow-2xl">
            <div class="absolute -right-8 -bottom-8 size-48 bg-primary-500/10 rounded-full blur-3xl"></div>
            <div class="p-2 relative z-10">
              <div class="flex justify-between items-start mb-8">
                 <div>
                   <p class="text-surface-400 text-[10px] font-medium  tracking-wide">Total Merit Points</p>
                   <h4 class="text-3xl font-medium mt-1 tracking-tight">2,450</h4>
                 </div>
                 <div class="px-2 py-1 bg-white/10 text-emerald-400 text-[10px] font-medium rounded-lg  tracking-tighter border border-white/10">Top 5% Rank</div>
              </div>
              
              <div class="space-y-4">
                 <div class="space-y-2">
                    <div class="flex justify-between text-[10px] font-medium  tracking-wide">
                      <span class="text-surface-400">Monthly Target</span>
                      <span class="text-emerald-400">85% ACHIEVED</span>
                    </div>
                     <div class="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div class="h-full bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/50" style="width: 85%"></div>
                     </div>
                 </div>
              </div>
              
              <button class="w-full py-4 bg-white text-surface-900 hover:bg-surface-50 transition-all font-medium rounded-xl mt-8 text-[11px]  tracking-wide shadow-xl active:scale-95">
                Redeem Rewards
              </button>
            </div>
          </app-card>

          <!-- Attendance Snapshot -->
          <app-card class="shadow-sm border border-surface-200 bg-white rounded-2xl">
             <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-surface-100">
               <h3 class="text-[10px] font-medium text-surface-400  tracking-wide">Shift Protocol</h3>
               <a routerLink="/profile" [queryParams]="{tab: 'attendance'}" class="text-[10px] font-medium text-emerald-600 hover:bg-emerald-50 px-2 py-1 rounded transition-colors  tracking-tighter w-fit border border-transparent hover:border-emerald-100">Full History</a>
             </div>
              <div class="space-y-3">
                 <div *ngFor="let log of recentAttendance" class="flex items-center justify-between p-3 rounded-xl bg-surface-50 border border-surface-100 group hover:border-emerald-200 transition-all hover:bg-white min-w-0">
                    <div class="flex flex-col min-w-0">
                       <span class="text-xs font-medium text-surface-900">{{ log.date | date:'EEE, dd MMM' }}</span>
                       <span class="text-[10px] text-surface-400 font-medium  tracking-tight mt-0.5">{{ log.checkIn }} - {{ log.checkOut }}</span>
                    </div>
                    <span [class]="'px-2 py-1 rounded-md text-[9px] font-medium  border ' + (log.status === 'Present' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100')">
                      {{ log.status }}
                    </span>
                 </div>

                 <div *ngIf="recentAttendance.length === 0" class="text-center py-6 bg-surface-50 rounded-xl border border-dashed border-surface-200">
                    <p class="text-[11px] text-surface-400 font-medium  italic">No recent shifts recorded.</p>
                 </div>

                 <div class="pt-2">
                    <button (click)="toggleAttendance()" 
                            [class]="attendanceService.isCheckedIn() ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-200' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'"
                            class="w-full py-3 text-white text-[11px] font-medium  tracking-wide rounded-xl shadow-lg transition-all active:scale-95 border border-white/10">
                      {{ attendanceService.isCheckedIn() ? 'Clock Out Shift' : 'Initiate Shift' }}
                    </button>
                 </div>
              </div>
          </app-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .animate-fade-in { animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-spin-slow { animation: spin 4s linear infinite; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  `]
})
export class EmployeeDashboardComponent {
  private ticketService = inject(TicketService);
  public attendanceService = inject(AttendanceService);

  myTasks = computed(() => this.ticketService.getEmployeeTasks('John Doe')());
  topTask = computed(() => this.myTasks()[0] || null);

  recentAttendance: AttendanceRecord[] = [];

  ngOnInit() {
    this.fetchRecentAttendance();
  }

  fetchRecentAttendance() {
    this.attendanceService.getMyAttendance(1, 5).subscribe({
      next: (res) => {
        if (res.success) {
          this.recentAttendance = res.data;
        }
      }
    });
  }

  async toggleAttendance() {
    try {
      if (this.attendanceService.isCheckedIn()) {
        await this.attendanceService.checkOut();
      } else {
        await this.attendanceService.checkIn(false);
      }
      this.fetchRecentAttendance();
    } catch (err) {
      console.error(err);
    }
  }
}



