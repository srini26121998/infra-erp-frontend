import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { EmployeeService } from '../../../../core/services/employee.service';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { InputComponent } from '../../../../shared/ui/input/input.component';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';

@Component({
  selector: 'app-performance-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, InputComponent, ButtonComponent],
  template: `
    <div class="p-6 w-full">
      <div class="flex items-center gap-3 mb-6">
        <button (click)="goBack()" class="p-1.5 rounded-xl hover:bg-surface-100 transition-all text-surface-400">
          <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </button>
        <div>
          <h1 class="text-xl font-medium text-surface-900">{{ isEdit ? 'Edit Performance Appraisal' : 'New Performance Appraisal' }}</h1>
          <p class="text-sm text-surface-500 font-medium">{{ isEdit ? 'Update existing review details.' : 'Log a new performance review for an employee.' }}</p>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-surface-200 p-8">
        <form [formGroup]="performanceForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <app-input 
              label="Select Employee" 
              formControlName="employeeId" 
              type="select" 
              [options]="employeeOptions"
              [required]="true"
              [disabled]="isEdit"
              placeholder="Choose an employee">
            </app-input>

            <app-input label="Review Period" formControlName="reviewPeriod" placeholder="e.g. Q4 2025" [required]="true"></app-input>
            <app-input label="Reviewer Name" formControlName="reviewerName" [required]="true"></app-input>
            <app-input label="Review Date" formControlName="reviewDate" type="date" [required]="true"></app-input>
            
            <div class="mb-8">
              <label class="text-[10px] font-medium text-surface-400  tracking-wide mb-3 block">
                Performance Rating <span class="text-red-400">*</span>
              </label>
              <div class="flex items-center gap-2 bg-surface-50 p-2.5 rounded-xl border border-surface-200 w-fit">
                <button type="button" *ngFor="let star of [1,2,3,4,5]" 
                        (click)="onStarClick(star)"
                        class="focus:outline-none transition-transform hover:scale-110">
                  <svg class="w-6 h-6" [ngClass]="star <= performanceForm.get('rating')?.value ? 'text-amber-400' : 'text-surface-200'" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </button>
              </div>
            </div>

            <app-input 
              label="Status" 
              formControlName="status" 
              type="select" 
              [options]="[
                {label: 'Draft', value: 'Draft'},
                {label: 'Submitted', value: 'Submitted'},
                {label: 'Completed', value: 'Completed'},
                {label: 'Acknowledged', value: 'Acknowledged'}
              ]" 
              [required]="true">
            </app-input>
          </div>

          <app-input label="Feedback & Notes" formControlName="feedback" type="textarea" [required]="true" placeholder="Provide detailed feedback..."></app-input>

          <div class="flex justify-end gap-3 pt-4 border-t border-surface-100">
            <app-button variant="secondary" (onClick)="goBack()">Cancel</app-button>
            <app-button type="submit" [disabled]="performanceForm.invalid || loading">
              {{ loading ? 'Saving...' : (isEdit ? 'Update Appraisal' : 'Save Appraisal') }}
            </app-button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class PerformanceFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private employeeService = inject(EmployeeService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  performanceForm: FormGroup;
  employees: any[] = [];
  employeeOptions: { label: string, value: any }[] = [];
  loading = false;
  isEdit = false;
  reviewId: string | null = null;

  constructor() {
    this.performanceForm = this.fb.group({
      employeeId: ['', Validators.required],
      reviewerName: ['', Validators.required],
      reviewPeriod: ['', Validators.required],
      reviewDate: [new Date().toISOString().split('T')[0], Validators.required],
      rating: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
      feedback: ['', Validators.required],
      status: ['Draft', Validators.required]
    });
  }

  ngOnInit() {
    this.loadEmployees();
    this.reviewId = this.route.snapshot.paramMap.get('id');
    if (this.reviewId && this.reviewId !== 'new') {
      this.isEdit = true;
      this.loadReviewDetails(this.reviewId);
    }
  }

  loadEmployees() {
    this.employeeService.listEmployees().subscribe({
      next: (res) => {
        if (res.success) {
          this.employees = res.data;
          this.employeeOptions = res.data.map((emp: any) => ({
            label: `${emp.name} (${emp.employee_id})`,
            value: emp.id
          }));
        }
      }
    });
  }

  loadReviewDetails(id: string) {
    this.employeeService.getPerformanceReviewById(id).subscribe({
      next: (res) => {
        if (res.success) {
          const data = res.data;
          this.performanceForm.patchValue({
            employeeId: data.employee_id,
            reviewerName: data.reviewer_name,
            reviewPeriod: data.review_period,
            reviewDate: data.review_date ? new Date(data.review_date).toISOString().split('T')[0] : '',
            rating: data.rating,
            feedback: data.feedback,
            status: data.status
          });
        }
      }
    });
  }

  onSubmit() {
    if (this.performanceForm.invalid) return;

    this.loading = true;
    const { employeeId, ...data } = this.performanceForm.value;

    const request = this.isEdit
      ? this.employeeService.updatePerformanceReview(employeeId, this.reviewId!, data)
      : this.employeeService.addPerformanceReview(employeeId, data);

    request.subscribe({
      next: (res) => {
        if (res.success) {
          this.toast.show(`Performance appraisal ${this.isEdit ? 'updated' : 'added'} successfully`, 'success');
          this.router.navigate(['/employees/performance']);
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.show(`Failed to ${this.isEdit ? 'update' : 'add'} appraisal`, 'error');
        this.loading = false;
      }
    });
  }

  onStarClick(star: number) {
    const currentRating = this.performanceForm.get('rating')?.value;
    if (currentRating === star) {
      this.performanceForm.patchValue({ rating: star - 1 });
    } else {
      this.performanceForm.patchValue({ rating: star });
    }
  }

  goBack() {
    this.router.navigate(['/employees/performance']);
  }
}
