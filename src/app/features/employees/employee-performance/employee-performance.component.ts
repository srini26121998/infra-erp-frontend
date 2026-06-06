import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EmployeeService } from '../../../core/services/employee.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';

@Component({
  selector: 'app-employee-performance',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6 lg:p-8 w-full space-y-5">
      <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6'>
        <div>
          <h1 class="text-2xl font-medium text-surface-900">Performance Appraisals</h1>
          <p class="text-sm text-surface-500 mt-1">Manage and track employee performance reviews and ratings.</p>
        </div>
        <button (click)="navigateToNew()" class="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-all duration-200 shadow-sm flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          New Appraisal
        </button>
      </div>

      <div *ngIf="loading" class="text-center p-8 text-surface-500 font-medium">Loading appraisals...</div>

      <div *ngIf="!loading" class="bg-white rounded-xl shadow-sm border border-surface-100 overflow-hidden">
        <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-surface-50 border-b border-surface-100">
              <th class="py-3 px-4 text-[10px] font-medium text-surface-400  tracking-wide">Employee</th>
              <th class="py-3 px-4 text-[10px] font-medium text-surface-400  tracking-wide">Review Period</th>
              <th class="py-3 px-4 text-[10px] font-medium text-surface-400  tracking-wide">Rating</th>
              <th class="py-3 px-4 text-[10px] font-medium text-surface-400  tracking-wide">Reviewer</th>
              <th class="py-3 px-4 text-[10px] font-medium text-surface-400  tracking-wide">Status</th>
              <th class="py-3 px-4 text-[10px] font-medium text-surface-400  tracking-wide text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let review of reviews" class="border-b border-surface-50 hover:bg-surface-50 transition-colors">
              <td class="py-3 px-4">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-medium text-xs">{{ getInitials(review.employee_name) }}</div>
                  <div>
                    <p class="text-sm font-medium text-surface-900">{{ review.employee_name }}</p>
                    <p class="text-[10px] font-medium text-surface-500">{{ review.emp_code }}</p>
                  </div>
                </div>
              </td>
              <td class="py-3 px-4 text-sm font-medium text-surface-700">{{ review.review_period }}</td>
              <td class="py-3 px-4">
                <div class="flex items-center gap-1">
                  <svg *ngFor="let star of [1,2,3,4,5]" class="w-4 h-4" [ngClass]="star <= review.rating ? 'text-amber-400' : 'text-surface-200'" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
              </td>
              <td class="py-3 px-4 text-sm text-surface-600">{{ review.reviewer_name }}</td>
              <td class="py-3 px-4">
                <span class="px-2 py-1 text-[10px] font-medium  tracking-wide rounded-md border" [ngClass]="{
                  'bg-emerald-50 text-emerald-700 border-emerald-200': review.status === 'Completed' || review.status === 'Acknowledged',
                  'bg-amber-50 text-amber-700 border-amber-200': review.status === 'Draft',
                  'bg-blue-50 text-blue-700 border-blue-200': review.status === 'Submitted'
                }">
                  {{ review.status }}
                </span>
              </td>
              <td class="py-3 px-4 text-right">
                <button (click)="viewDetails(review)" class="text-primary-600 hover:text-primary-800 text-sm font-medium transition-colors">View Details</button>
              </td>
            </tr>
            <tr *ngIf="reviews.length === 0">
              <td colspan="6" class="py-6 text-center text-sm text-surface-500 font-medium">No performance appraisals found.</td>
            </tr>
          </tbody>
        </table>
        </div>
      </div>
    </div>

    <!-- View Details Modal -->
    <div *ngIf="selectedReview" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="fixed inset-0 bg-surface-900/60 backdrop-blur-sm transition-opacity" (click)="closeDetails()"></div>
      <div class="relative min-h-screen flex items-center justify-center p-4">
        <div class="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl flex flex-col animate-in fade-in zoom-in duration-200 max-h-[85vh]">
          <!-- Header -->
          <div class="px-5 py-4 border-b border-surface-100 flex items-center justify-between rounded-t-2xl">
            <div class="flex items-center gap-3">
              <div class="size-9 rounded-full bg-primary-600 text-white flex items-center justify-center font-medium text-sm">
                {{ getInitials(selectedReview.employee_name) }}
              </div>
              <div>
                <h2 class="text-sm font-medium text-surface-900  tracking-tight leading-tight">Appraisal Details</h2>
                <p class="text-[10px] font-medium text-surface-500  tracking-wider">{{ selectedReview.emp_code }}</p>
              </div>
            </div>
            <button (click)="closeDetails()" class="size-8 flex items-center justify-center hover:bg-surface-50 rounded-xl transition-colors" title="Close">
              <svg class="w-4 h-4 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          
          <div class="overflow-y-auto p-5 space-y-4">
            
            <!-- Performance Summary Card -->
            <div class="bg-white/80 backdrop-blur-xl border border-surface-200 rounded-xl p-4 md:p-5 shadow-sm">
              <div class="flex items-center gap-2 mb-3 pb-2.5 border-b border-surface-100">
                <div class="size-1.5 rounded-full bg-primary-500"></div>
                <h3 class="text-[10px] font-medium text-primary-600  tracking-wide">Performance Summary</h3>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1.5">Rating</label>
                  <div class="flex items-center gap-1">
                    <svg *ngFor="let star of [1,2,3,4,5]" class="w-4 h-4" [ngClass]="star <= selectedReview.rating ? 'text-amber-400' : 'text-surface-200'" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span class="text-sm font-medium text-surface-900 ml-1">{{ selectedReview.rating }}/5</span>
                  </div>
                </div>
                <div>
                  <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1.5">Status</label>
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-medium  tracking-wider rounded-lg border" [ngClass]="{
                      'bg-emerald-50 text-emerald-700 border-emerald-200': selectedReview.status === 'Completed' || selectedReview.status === 'Acknowledged',
                      'bg-amber-50 text-amber-700 border-amber-200': selectedReview.status === 'Draft',
                      'bg-blue-50 text-blue-700 border-blue-200': selectedReview.status === 'Submitted'
                    }">
                    <span class="size-1.5 rounded-full" [ngClass]="{
                      'bg-emerald-500': selectedReview.status === 'Completed' || selectedReview.status === 'Acknowledged',
                      'bg-amber-500': selectedReview.status === 'Draft',
                      'bg-blue-500': selectedReview.status === 'Submitted'
                    }"></span>
                    {{ selectedReview.status }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Review Information Card -->
            <div class="bg-white/80 backdrop-blur-xl border border-surface-200 rounded-xl p-4 md:p-5 shadow-sm">
              <div class="flex items-center gap-2 mb-3 pb-2.5 border-b border-surface-100">
                <div class="size-1.5 rounded-full bg-primary-500"></div>
                <h3 class="text-[10px] font-medium text-primary-600  tracking-wide">Review Information</h3>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
                <div>
                  <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Review Period</label>
                  <p class="text-sm font-medium text-surface-900">{{ selectedReview.review_period }}</p>
                </div>
                <div>
                  <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Reviewer</label>
                  <p class="text-sm font-medium text-surface-900">{{ selectedReview.reviewer_name }}</p>
                </div>
                <div>
                  <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Employee</label>
                  <p class="text-sm font-medium text-surface-900">{{ selectedReview.employee_name }}</p>
                </div>
                <div>
                  <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Review Date</label>
                  <p class="text-sm font-medium text-surface-900">{{ selectedReview.review_date | date:'MMM dd, yyyy' }}</p>
                </div>
              </div>
            </div>

            <!-- Feedback Card -->
            <div class="bg-white/80 backdrop-blur-xl border border-surface-200 rounded-xl p-4 md:p-5 shadow-sm">
              <div class="flex items-center gap-2 mb-3 pb-2.5 border-b border-surface-100">
                <div class="size-1.5 rounded-full bg-primary-500"></div>
                <h3 class="text-[10px] font-medium text-primary-600  tracking-wide">Performance Feedback</h3>
              </div>
              <div class="bg-surface-50/50 rounded-lg p-3.5 border border-surface-100">
                <p class="text-sm text-surface-700 leading-relaxed"
                   [class.text-surface-400]="!selectedReview.feedback">
                  "{{ selectedReview.feedback || 'No feedback provided for this appraisal.' }}"
                </p>
              </div>
            </div>

          </div>

          <div class="px-5 py-4 border-t border-surface-100 bg-surface-50/50 flex gap-3 rounded-b-2xl">
            <button (click)="closeDetails()" class="flex-1 px-4 py-2 bg-white border border-surface-200 text-surface-700 rounded-xl text-[11px] font-medium  tracking-wide hover:bg-surface-100 transition-all active:scale-[0.98]">Close</button>
            <button (click)="editDetails(selectedReview)" class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-xl text-[11px] font-medium  tracking-wide hover:bg-primary-700 transition-all shadow-sm active:scale-[0.98]">Edit Appraisal</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class EmployeePerformanceComponent implements OnInit {
  private employeeService = inject(EmployeeService);
  private toast = inject(ToastService);
  private router = inject(Router);

  reviews: any[] = [];
  loading = true;
  selectedReview: any = null;

  ngOnInit() {
    this.fetchReviews();
  }

  fetchReviews() {
    this.loading = true;
    this.employeeService.getAllPerformanceReviews().subscribe({
      next: (res) => {
        if (res.success) {
          this.reviews = res.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.show('Failed to fetch performance reviews', 'error');
        this.loading = false;
      }
    });
  }

  viewDetails(review: any) {
    this.selectedReview = review;
  }

  editDetails(review: any) {
    this.router.navigate(['/employees/performance', review.id]);
  }

  closeDetails() {
    this.selectedReview = null;
  }

  navigateToNew() {
    this.router.navigate(['/employees/performance/new']);
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
  }
}
