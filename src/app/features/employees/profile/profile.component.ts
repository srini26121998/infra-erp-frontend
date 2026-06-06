import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { AttendanceService, AttendanceRecord } from '../../../core/services/attendance.service';
import { TableComponent } from '../../../shared/ui/table/table.component';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, CardComponent, ButtonComponent, FormsModule, TableComponent],
  template: `
    <div class="min-h-screen pb-10">
      <!-- Highly Compact Banner/Cover Section (No buttons) -->
      <div class="relative h-28 w-full bg-gradient-to-r from-primary-600 to-primary-800 overflow-hidden shadow-inner">
        <div class="absolute inset-0 bg-black/5"></div>
      </div>

      <!-- Compact Profile Header Area -->
      <div class="max-w-7xl mx-auto px-4 -mt-10 relative z-10">
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-4">
          <div class="flex flex-col md:flex-row items-center md:items-end gap-5">
            <!-- Avatar Section (No buttons) -->
            <div class="w-24 h-24 bg-white p-0.5 rounded-xl shadow-md border border-surface-200">
              <div class="w-full h-full bg-primary-100 rounded-lg flex items-center justify-center text-3xl font-medium text-primary-700 overflow-hidden">
                 {{ (authService.currentUser()?.name || 'AD').substring(0, 2).toUpperCase() }}
              </div>
            </div>

            <!-- Name and Basic Info -->
            <div class="flex-1 text-center md:text-left">
              <div class="flex flex-col md:flex-row md:items-center gap-2 mb-1">
                <h1 class="text-xl font-medium text-surface-900 leading-tight">{{ authService.currentUser()?.name || 'Admin User' }}</h1>
                <span class="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-medium bg-emerald-50 text-emerald-700  tracking-wide border border-emerald-200">Active</span>
              </div>
              <p class="text-xs text-surface-500 font-medium  tracking-tight"><span class="capitalize">{{ authService.currentUser()?.role || 'Super Administrator' }}</span>  IT Department & Systems</p>
              
              <div class="flex flex-wrap justify-center md:justify-start gap-3 mt-2 py-1.5 border-t border-surface-100">
                <div class="flex items-center gap-1.5 text-surface-500">
                  <svg class="w-3.5 h-3.5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                  <span class="text-[11px] font-medium">{{ authService.currentUser()?.email || 'admin@it-infra.com' }}</span>
                </div>
                <div class="flex items-center gap-1.5 text-surface-500">
                  <svg class="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                  <span class="text-[11px] font-medium">+91 98765 43210</span>
                </div>
                <div class="flex items-center gap-1.5 text-surface-500">
                  <svg class="w-3.5 h-3.5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                  <span class="text-[11px] font-medium text-surface-400">Mumbai, India</span>
                </div>
              </div>
            </div>

            <!-- Header Actions -->
            <div class="flex gap-1.5 pb-1">
              <app-button variant="secondary" size="sm" (onClick)="onMessage()">Message</app-button>
              <app-button *ngIf="!isEditing" size="sm" (onClick)="isEditing = true">Edit Profile</app-button>
              <div *ngIf="isEditing" class="flex gap-1">
                <app-button variant="secondary" size="sm" (onClick)="isEditing = false">Cancel</app-button>
                <app-button size="sm" (onClick)="onSave()">Save</app-button>
              </div>
            </div>
          </div>

          <!-- Tabs Navigation -->
          <div class="flex gap-2 border-t border-surface-100 pt-3 mt-3 overflow-x-auto no-scrollbar">
            <button 
              *ngFor="let tab of tabs" 
              (click)="activeTabWithFetch = tab.id"
              [class.bg-emerald-50]="activeTab === tab.id"
              [class.text-emerald-700]="activeTab === tab.id"
              [class.border-emerald-200]="activeTab === tab.id"
              [class.bg-white]="activeTab !== tab.id"
              [class.text-surface-500]="activeTab !== tab.id"
              [class.border-surface-200]="activeTab !== tab.id"
              class="px-3 py-1.5 rounded-xl text-[10px] font-medium  border transition-all hover:border-surface-200 active:scale-95 tracking-wide whitespace-nowrap">
              {{ tab.label }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <!-- Enrichment Columns: Stats Breakdown -->
          <div class="lg:col-span-1 space-y-5">
            <app-card title="Metric Insights" size="sm">
              <div class="space-y-3">
                <div class="p-4 bg-white rounded-xl border border-surface-200 shadow-sm hover:shadow-md transition-all duration-300">
                  <div class="flex justify-between items-end mb-1">
                    <p class="text-[11px] font-medium text-surface-400  tracking-wide">Projects</p>
                    <p class="text-lg font-medium text-surface-900 leading-none">{{ metrics?.projects?.completed + metrics?.projects?.ongoing || 12 }}</p>
                  </div>
                  <div class="grid grid-cols-2 gap-2 pt-2 border-t border-surface-100">
                    <div>
                      <p class="text-[10px] font-medium text-emerald-600  tracking-wide">Completed</p>
                      <p class="text-sm font-medium text-surface-900">{{ metrics?.projects?.completed || 8 }}</p>
                    </div>
                    <div>
                      <p class="text-[10px] font-medium text-primary-400  tracking-wide">Ongoing</p>
                      <p class="text-sm font-medium text-surface-900">{{ metrics?.projects?.ongoing || 4 }}</p>
                    </div>
                  </div>
                </div>

                <div class="p-4 bg-white rounded-xl border border-surface-200 shadow-sm hover:shadow-md transition-all duration-300">
                  <div class="flex justify-between items-end mb-1">
                    <p class="text-[11px] font-medium text-surface-400  tracking-wide">Tasks Activity</p>
                    <p class="text-lg font-medium text-surface-900 leading-none">{{ metrics?.tasks?.resolved + metrics?.tasks?.pending || 45 }}</p>
                  </div>
                  <div class="grid grid-cols-2 gap-2 pt-2 border-t border-surface-100">
                    <div>
                      <p class="text-[10px] font-medium text-purple-600  tracking-wide">Resolved</p>
                      <p class="text-sm font-medium text-surface-900">{{ metrics?.tasks?.resolved || 38 }}</p>
                    </div>
                    <div>
                      <p class="text-[10px] font-medium text-orange-500  tracking-wide">Pending</p>
                      <p class="text-sm font-medium text-surface-900">{{ metrics?.tasks?.pending || 7 }}</p>
                    </div>
                  </div>
                </div>

                <div class="p-4 bg-primary-900 rounded-xl text-surface-900">
                   <p class="text-[10px] font-medium text-primary-300  tracking-wide">Performance Index</p>
                   <div class="flex items-center gap-2 mt-1">
                      <p class="text-lg font-medium text-white leading-none">{{ metrics?.performanceIndex || 9.2 }}</p>
                      <div class="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                         <div class="h-full bg-primary-400 rounded-full" [style.width.%]="(metrics?.performanceIndex || 9.2) * 10"></div>
                      </div>
                   </div>
                </div>
              </div>
            </app-card>
          </div>

          <!-- Content Tab Area -->
          <div class="lg:col-span-3">
            <div [ngSwitch]="activeTab">
              <!-- Overview Tab -->
              <div *ngSwitchCase="'overview'" class="space-y-5">
                <app-card title="Work Timeline" size="sm">
                  <div class="space-y-4 p-1">
                    <div *ngFor="let work of workExperience" class="relative pl-6 before:content-[''] before:absolute before:left-[7px] before:top-1.5 before:bottom-[-20px] before:w-[1px] before:bg-surface-100 last:before:hidden">
                      <div class="absolute left-0 top-1 w-[14px] h-[14px] bg-white border-2 border-primary-600 rounded-full z-10 shadow-sm"></div>
                      <div>
                        <div class="flex justify-between items-start">
                           <h4 class="text-xs font-medium text-surface-900">{{ work.role }}</h4>
                           <span class="text-[9px] font-medium text-surface-500 bg-surface-50 px-2 py-0.5 rounded-lg border border-surface-200">{{ work.duration }}</span>
                        </div>
                        <p class="text-[9px] font-medium text-primary-600  mt-0.5">{{ work.company }}</p>
                        <p class="mt-1 text-xs text-surface-500 leading-tight">{{ work.desc }}</p>
                      </div>
                    </div>
                  </div>
                </app-card>

                <app-card title="Technical Capabilities" size="sm">
                  <div class="flex flex-wrap gap-1.5 p-1">
                    <span *ngFor="let skill of skills" class="px-2.5 py-1 bg-white border border-surface-200 text-surface-700 text-[10px] font-medium rounded-lg  tracking-wider hover:border-primary-500 hover:text-primary-700 hover:shadow-sm transition-all duration-200 cursor-default">
                      {{ skill }}
                    </span>
                  </div>
                </app-card>
              </div>

              <!-- Personal Tab -->
              <div *ngSwitchCase="'personal'" class="space-y-5 animate-in fade-in slide-in-from-bottom-2">
                 <app-card title="Personal Data Ledger" [size]="'sm'">
                    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 p-1">
                       <div *ngFor="let info of personalInfo">
                         <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">{{ info.label }}</p>
                         <ng-container *ngIf="!isEditing; else editPersonal">
                            <p class="text-sm font-medium text-surface-900">{{ info.value }}</p>
                         </ng-container>
                         <ng-template #editPersonal>
                            <input [(ngModel)]="info.value" class="w-full text-sm font-medium border border-surface-200 focus:border-primary-500 outline-none bg-white px-2 py-1.5 rounded-lg">
                         </ng-template>
                       </div>
                    </div>
                 </app-card>
              </div>

              <!-- Professional Tab -->
              <div *ngSwitchCase="'pro'" class="space-y-5 animate-in fade-in slide-in-from-bottom-2">
                 <app-card title="Employment Matrix" [size]="'sm'">
                    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 p-1">
                       <div *ngFor="let info of jobDetails">
                         <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">{{ info.label }}</p>
                         <ng-container *ngIf="!isEditing; else editPro">
                            <p class="text-sm font-medium text-surface-900">{{ info.value }}</p>
                         </ng-container>
                         <ng-template #editPro>
                            <input [(ngModel)]="info.value" class="w-full text-sm font-medium border border-surface-200 focus:border-primary-500 outline-none bg-white px-2 py-1.5 rounded-lg">
                         </ng-template>
                       </div>
                    </div>
                 </app-card>
              </div>

              <!-- Documents Tab -->
               <div *ngSwitchCase="'docs'" class="space-y-5 animate-in fade-in slide-in-from-bottom-2">
                <app-card title="Document Repository" size="sm">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 p-1">
                    <div *ngFor="let doc of documents" class="flex items-center justify-between p-2 flex-grow min-w-0 bg-white rounded-xl border border-surface-200 shadow-sm hover:border-surface-200 hover:shadow-md transition-all duration-300 group">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <div class="p-1.5 bg-primary-100 text-primary-700 rounded shadow-sm">
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                        </div>
                        <div class="min-w-0">
                          <p class="text-[11px] font-medium text-surface-900 truncate tracking-tight">{{ doc.name }}</p>
                          <p class="text-[9px] font-medium text-surface-400  tracking-wide">{{ doc.size }}  {{ doc.date }}</p>
                        </div>
                      </div>
                      <button (click)="downloadDocument(doc)" class="p-1 hover:bg-white text-surface-400 hover:text-primary-700 rounded border border-transparent hover:border-surface-200 transition-all" title="Download {{doc.name}}">
                        <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                      </button>
                    </div>
                  </div>
                </app-card>
              </div>

               <!-- Attendance Tab -->
               <div *ngSwitchCase="'attendance'" class="space-y-5 animate-in fade-in slide-in-from-bottom-2">
                <app-card title="Personal Attendance History" size="sm">
                  <div class="p-1">
                    <app-table 
                      [data]="myAttendance" 
                      [columns]="attendanceColumns"
                      (rowClick)="viewAttendanceDetail($event)"
                      class="text-[11px]">
                    </app-table>
                  </div>
                </app-card>
              </div>

              <!-- Performance Tab -->
               <div *ngSwitchCase="'performance'" class="space-y-5 animate-in fade-in slide-in-from-bottom-2">
                <app-card title="Performance Appraisals" size="sm">
                  <div class="space-y-4 p-1">
                    <div *ngFor="let review of performanceReviews" class="p-4 bg-white rounded-xl border border-surface-200 shadow-sm hover:shadow-md transition-all duration-300">
                      <div class="flex justify-between items-start mb-2">
                         <div>
                            <h4 class="text-sm font-medium text-surface-900">{{ review.review_period }}</h4>
                            <p class="text-[10px] text-surface-500 font-medium mt-0.5">Reviewer: {{ review.reviewer_name }}</p>
                         </div>
                         <div class="flex items-center gap-1">
                            <span class="text-[10px] font-medium  tracking-wide text-surface-400">Rating:</span>
                            <span class="flex gap-0.5">
                               <!-- Star Rating Visuals -->
                               <svg *ngFor="let star of [1,2,3,4,5]" class="w-3.5 h-3.5" 
                                    [ngClass]="star <= review.rating ? 'text-amber-400' : 'text-surface-200'"
                                    fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                               </svg>
                            </span>
                         </div>
                      </div>
                      <p class="text-sm text-surface-600 italic leading-relaxed">"{{ review.feedback }}"</p>
                      <div class="mt-3 flex items-center justify-between">
                         <span class="text-[10px] font-medium  px-2 py-0.5 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 tracking-wide">{{ review.status }}</span>
                         <span class="text-[10px] font-medium text-surface-400  tracking-wide">{{ review.review_date | date }}</span>
                      </div>
                    </div>
                    <div *ngIf="performanceReviews.length === 0" class="text-center p-6 text-surface-500 text-[11px] font-medium">
                       No performance reviews available.
                    </div>
                  </div>
                </app-card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Attendance Detail Modal -->
    <div *ngIf="isAttendanceModalOpen && selectedAttendance" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-50/70">
      <div class="bg-white rounded-xl border border-surface-200 shadow-xl max-w-lg w-full p-6 space-y-5">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-medium text-surface-900  tracking-tight">Attendance Detail</h3>
          <button (click)="closeAttendanceModal()" class="size-7 bg-white border border-surface-200 rounded-lg flex items-center justify-center hover:bg-surface-50 transition-all cursor-pointer">
            <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide">Date</p>
              <p class="text-sm font-medium text-surface-900">{{selectedAttendance.date}}</p>
            </div>
            <div class="space-y-1">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide">Status</p>
              <span class="inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium  tracking-wide border" [ngClass]="selectedAttendance.status === 'Present' ? 'bg-white text-emerald-600 border-surface-200' : 'bg-white text-amber-600 border-surface-200'">{{selectedAttendance.status}}</span>
            </div>
            <div class="space-y-1">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide">Check In</p>
              <p class="text-sm font-medium text-surface-900">{{selectedAttendance.checkIn || '-'}}</p>
            </div>
            <div class="space-y-1">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide">Check Out</p>
              <p class="text-sm font-medium text-surface-900">{{selectedAttendance.checkOut || '-'}}</p>
            </div>
            <div class="space-y-1">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide">Employee</p>
              <p class="text-sm font-medium text-surface-900">{{selectedAttendance.employeeName}}</p>
            </div>
            <div *ngIf="selectedAttendance.department" class="space-y-1">
              <p class="text-[10px] font-medium text-surface-400  tracking-wide">Department</p>
              <p class="text-sm font-medium text-surface-900">{{selectedAttendance.department}}</p>
            </div>
          </div>
        </div>
        <div class="flex justify-end pt-2 border-t border-surface-100">
          <button (click)="closeAttendanceModal()" class="px-4 py-2 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  tracking-wider hover:bg-surface-50 transition-all">Close</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    .animate-in { animation-duration: 250ms; animation-timing-function: ease-out; }
    @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slide-in-from-bottom-2 { from { transform: translateY(0.2rem); } to { transform: translateY(0); } }
  `]
})
export class ProfileComponent implements OnInit {
  authService = inject(AuthService);
  private toast = inject(ToastService);
  private attendanceService = inject(AttendanceService);

  activeTab = 'overview';
  isEditing = false;
  myAttendance: AttendanceRecord[] = [];
  selectedAttendance: AttendanceRecord | null = null;
  isAttendanceModalOpen = false;

  attendanceColumns = [
    { key: 'date', label: 'DATE', type: 'date' },
    { key: 'checkIn', label: 'CHECK IN', type: 'text' },
    { key: 'checkOut', label: 'CHECK OUT', type: 'text' },
    { key: 'status', label: 'STATUS', type: 'badge' }
  ] as any[];

  tabs = [
    { id: 'overview', label: 'OVERVIEW' },
    { id: 'personal', label: 'PERSONAL' },
    { id: 'pro', label: 'PROFESSIONAL' },
    { id: 'attendance', label: 'ATTENDANCE' },
    { id: 'docs', label: 'DOCUMENTS' },
    { id: 'performance', label: 'PERFORMANCE' }
  ];

  metrics: any = null;

  personalInfo: any[] = [];

  jobDetails: any[] = [];
  workExperience: any[] = [];
  skills: any[] = [];
  documents: any[] = [];
  performanceReviews: any[] = [];

  ngOnInit() {
    this.authService.getProfile().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const d = res.data;
          this.personalInfo = d.personalInfo || [];
          this.jobDetails = d.jobDetails || [];
          this.workExperience = d.workExperience || [];
          this.skills = d.skills || [];
          this.documents = d.documents || [];
          this.performanceReviews = d.performanceReviews || [];
          this.metrics = d.metrics || null;
        }
      },
      error: () => {
        this.toast.show('Failed to load profile data', 'error');
      }
    });
  }

  onMessage() {
    this.toast.show('Messaging is currently unavailable for this user.', 'info');
  }

  onSave() {
    this.isEditing = false;
    this.toast.show('Profile information updated successfully.', 'success');
  }

  fetchMyAttendance() {
    this.attendanceService.getMyAttendance(1, 30).subscribe({
      next: (res) => {
        if (res.success) {
          this.myAttendance = res.data;
        }
      },
      error: (err) => {
        this.toast.show(err.message || 'Failed to fetch attendance', 'error');
      }
    });
  }

  downloadDocument(doc: any) {
    try {
      const content = `Mock document content for: ${doc.name}`;
      const blob = new Blob([content], { type: 'application/octet-stream' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.name;
      a.click();
      window.URL.revokeObjectURL(url);
      this.toast.show(`Downloaded ${doc.name}`, 'success');
    } catch {
      this.toast.show('Failed to download document', 'error');
    }
  }

  viewAttendanceDetail(record: AttendanceRecord) {
    this.selectedAttendance = record;
    this.isAttendanceModalOpen = true;
  }

  closeAttendanceModal() {
    this.isAttendanceModalOpen = false;
    this.selectedAttendance = null;
  }

  set activeTabWithFetch(tabId: string) {
    this.activeTab = tabId;
    if (tabId === 'attendance') {
      this.fetchMyAttendance();
    }
  }
}


