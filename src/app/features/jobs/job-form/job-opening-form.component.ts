import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { StepperComponent, Step } from '../../../shared/ui/stepper/stepper.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { JobService } from '../../../core/services/job.service';
import { OrganizationService } from '../../../core/services/organization.service';

@Component({
  selector: 'app-job-opening-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    StepperComponent,
    InputComponent,
    ButtonComponent,
    ToastComponent
  ],
  template: `
    <app-toast></app-toast>
    <div class="space-y-5 p-6 lg:p-8 animate-in fade-in duration-700">
      <!-- Header Area -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-4">
          <button (click)="goBack()" class="size-10 rounded-xl bg-white border border-surface-200 flex items-center justify-center hover:bg-surface-50 transition-all active:scale-95 group shadow-sm">
            <svg class="size-5 group-hover:-translate-x-1 transition-transform text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div class="space-y-0.5">
            <h1 class="text-[1.2em] font-medium text-surface-900 tracking-tight leading-tight">
              <ng-container [ngSwitch]="true">
                <span *ngSwitchCase="isViewMode">Job Details</span>
                <span *ngSwitchCase="isEditMode">Edit Job Opening</span>
                <span *ngSwitchDefault>Post New Job Opening</span>
              </ng-container>
            </h1>
            <p class="text-[0.9em] text-surface-500 font-medium tracking-tight">
              <ng-container *ngIf="isViewMode; else formDesc">Complete job specification and recruitment analytics</ng-container>
              <ng-template #formDesc>Follow the steps to configure and publish a new job vacancy</ng-template>
            </p>
          </div>
        </div>
        <div *ngIf="isViewMode" class="flex flex-wrap items-center gap-3 bg-white p-2 rounded-xl border border-surface-100 shadow-sm">
            <app-button variant="secondary" (onClick)="isViewMode = false; isEditMode = true">
               Edit Opening
            </app-button>
        </div>
      </div>

      <!-- View Mode -->
      <div *ngIf="isViewMode" class="space-y-6 animate-in fade-in duration-700">
        <div class="bg-white rounded-xl border border-surface-100 shadow-sm p-6 lg:p-8">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Job Title</label>
              <p class="text-sm font-medium text-surface-900">{{job.title}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Department</label>
              <p class="text-sm font-medium text-surface-900">{{job.dept_name || job.department}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Position Type</label>
              <p class="text-sm font-medium text-surface-900">{{job.type || job.job_type}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Location</label>
              <p class="text-sm font-medium text-surface-900">{{job.location}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Compensation</label>
              <p class="text-sm font-medium text-surface-900">{{job.salaryRange || 'As per norms'}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Deadline</label>
              <p class="text-sm font-medium text-surface-900">{{job.deadline | date:'mediumDate'}}</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Openings</label>
              <p class="text-sm font-medium text-surface-900">{{job.openings || 1}} Position(s)</p>
            </div>
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Status</label>
              <div class="pt-1">
                <span class="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-medium  tracking-wide rounded border border-emerald-100">{{job.status}}</span>
              </div>
            </div>
          </div>

          <div class="mt-8 pt-8 border-t border-surface-100 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div class="space-y-2">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Job Description</label>
              <p class="text-sm text-surface-600 leading-relaxed">{{job.description}}</p>
            </div>
            <div class="space-y-2">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Requirements</label>
              <p class="text-sm text-surface-600 leading-relaxed whitespace-pre-line">{{job.requirements}}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Protocol Initialization Hub -->
      <app-stepper *ngIf="!isViewMode" [steps]="steps" [(activeIndex)]="currentStepIndex" (complete)="save()">
        
        <!-- Step 1: Core Identification -->
        <div *ngIf="currentStepIndex === 0" class="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500 py-6">
          <div class="bg-white rounded-xl p-6 md:p-8 border border-surface-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
            <app-input
              label="Job Title"
              placeholder="e.g. Senior Frontend Developer"
              [(ngModel)]="job.title"
              name="title"
              [required]="true"
              (ngModelChange)="validateStep(0)"
              class="col-span-full">
            </app-input>

            <app-input
              label="Department"
              [(ngModel)]="job.departmentId"
              name="departmentId"
              type="select"
              [options]="departmentOptions"
              [required]="true"
              (ngModelChange)="validateStep(0)">
            </app-input>

            <app-input
              label="Designation"
              [(ngModel)]="job.designationId"
              name="designationId"
              type="select"
              [options]="designationOptions"
              [required]="true"
              (ngModelChange)="onDesignationChange()">
            </app-input>
          </div>
        </div>

        <!-- Step 2: Deployment Metrics -->
        <div *ngIf="currentStepIndex === 1" class="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500 py-6">
          <div class="bg-white rounded-xl p-6 md:p-8 border border-surface-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
            <app-input
              label="Employment Type"
              [(ngModel)]="job.type"
              name="type"
              type="select"
              [options]="jobTypeOptions"
              [required]="true"
              (ngModelChange)="validateStep(1)">
            </app-input>

            <app-input
              label="Work Location"
              placeholder="e.g. Remote, New York, etc."
              [(ngModel)]="job.location"
              name="location"
              [required]="true"
              (ngModelChange)="validateStep(1)">
            </app-input>

            <app-input
              label="Compensation Range"
              placeholder="e.g. $80k - $120k"
              [(ngModel)]="job.salaryRange"
              name="salaryRange"
              [required]="true"
              (ngModelChange)="validateStep(1)">
            </app-input>

            <app-input
              label="Application Deadline"
              [(ngModel)]="job.deadline"
              name="deadline"
              type="date"
              [required]="true"
              (ngModelChange)="validateStep(1)">
            </app-input>

            <app-input
              label="Number of Openings"
              [(ngModel)]="job.openings"
              name="openings"
              type="number"
              [required]="true"
              (ngModelChange)="validateStep(1)">
            </app-input>
          </div>
        </div>

        <!-- Step 3: Intelligence Content -->
        <div *ngIf="currentStepIndex === 2" class="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500 py-6">
          <div class="bg-white rounded-xl p-6 md:p-8 border border-surface-100 shadow-sm space-y-6">
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Job Description</label>
              <textarea
                [(ngModel)]="job.description"
                name="description"
                rows="4"
                placeholder="Provide a detailed overview of the role..."
                class="w-full bg-surface-50 border border-surface-200 rounded-xl p-4 text-sm font-medium focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none resize-none">
              </textarea>
            </div>
            
            <div class="space-y-1">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Requirements</label>
              <textarea
                [(ngModel)]="job.requirements"
                name="requirements"
                rows="4"
                placeholder="Skills, experience, and educational background required..."
                class="w-full bg-surface-50 border border-surface-200 rounded-xl p-4 text-sm font-medium focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none resize-none">
              </textarea>
            </div>
          </div>
        </div>

        <!-- Step 4: Final Verification -->
        <div *ngIf="currentStepIndex === 3" class="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500 py-6">
           <div class="bg-white rounded-xl border border-surface-100 shadow-sm p-6 md:p-8 space-y-8">
               <div class="flex flex-col md:flex-row items-center gap-6">
                   <div class="size-16 rounded-xl bg-primary-600 text-white flex items-center justify-center font-medium shadow-sm">
                       <span class="text-2xl">JO</span>
                   </div>
                   <div class="text-center md:text-left space-y-1">
                       <h3 class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{job.title}}</h3>
                       <p class="text-xs font-medium text-primary-600  tracking-wide leading-none">{{job.dept_name}} Department</p>
                   </div>
               </div>

               <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-8 border-t border-surface-100">
                   <div class="space-y-1">
                       <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Position Type</label>
                       <p class="text-lg font-medium text-surface-900 tracking-tight">{{job.type}}</p>
                   </div>
                   <div class="space-y-1">
                       <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Work Location</label>
                       <p class="text-lg font-medium text-surface-900 tracking-tight">{{job.location}}</p>
                   </div>
                   <div class="space-y-1">
                       <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1">Current Status</label>
                       <div class="pt-1">
                        <span class="inline-block px-4 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-[10px] font-medium  tracking-wide shadow-sm">{{job.status}}</span>
                       </div>
                   </div>
               </div>
           </div>

           <div class="bg-white rounded-xl p-6 md:p-8 flex items-center gap-4 shadow-sm border border-surface-100">
               <div class="size-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 shadow-sm">
                 <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
               </div>
               <p class="text-sm text-surface-600 font-medium leading-relaxed italic">
                 "Please review the information carefully before publishing. Once confirmed, the job opening will be visible in the recruitment portal."
               </p>
           </div>
        </div>
      </app-stepper>
    </div>
  `,
  styles: [`
    :host { 
      display: block; 
      min-height: 100vh;
    }
  `]
})
export class JobOpeningFormComponent implements OnInit {
  private jobService = inject(JobService);
  private orgService = inject(OrganizationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  isEditMode = false;
  isViewMode = false;
  currentStepIndex = 0;

  departments: any[] = [];
  designations: any[] = [];

  departmentOptions: any[] = [];
  designationOptions: any[] = [];
  jobTypeOptions = [
    { label: 'Full-time', value: 'Full-time' },
    { label: 'Part-time', value: 'Part-time' },
    { label: 'Contract', value: 'Contract' },
    { label: 'Freelance', value: 'Freelance' },
    { label: 'Internship', value: 'Internship' }
  ];

  job: any = {
    title: '',
    departmentId: '',
    designationId: '',
    type: '',
    openings: 1,
    location: '',
    salaryRange: '',
    deadline: '',
    description: '',
    requirements: '',
    status: 'Open'
  };

  steps: Step[] = [
    { label: 'Primary Intent', description: 'Core identity', isValid: false },
    { label: 'Deployment', description: 'Location & Finance', isValid: false },
    { label: 'Intelligence', description: 'Content & Logic', isValid: true },
    { label: 'Registry', description: 'Final confirmation', isValid: true }
  ];

  ngOnInit() {
    this.loadData();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      if (this.router.url.includes('/edit/')) {
        this.isEditMode = true;
      } else {
        this.isViewMode = true;
      }
      this.loadJob(id);
    }
  }

  loadData() {
    this.orgService.getDepartments().subscribe(depts => {
      this.departments = depts;
      this.departmentOptions = depts.map((d: any) => ({ label: d.name, value: d.id }));
    });
    this.orgService.getDesignations().subscribe(desigs => {
      this.designations = desigs;
      this.designationOptions = desigs.map((d: any) => ({ label: d.name, value: d.id }));
    });
  }

  loadJob(id: string) {
    this.jobService.getJob(id).subscribe({
      next: (data) => {
        this.job = {
          ...data,
          departmentId: data.department_id,
          designationId: data.designation_id,
          type: data.job_type,
          salaryRange: data.salary_range,
          status: data.status
        };
        if (data.deadline) {
          this.job.deadline = new Date(data.deadline).toISOString().split('T')[0];
        }
        this.steps.forEach(s => s.isValid = true);
      },
      error: () => this.toast.show('Failed to load job protocol', 'error')
    });
  }

  onDesignationChange() {
    if (this.job.designationId && !this.job.title) {
      const selectedDesig = this.designations.find(d => d.id === this.job.designationId);
      if (selectedDesig) {
        this.job.title = selectedDesig.name;
      }
    }
    this.validateStep(0);
  }

  goBack() {
    this.router.navigate(['/jobs']);
  }

  validateStep(index: number) {
    if (index === 0) {
      this.steps[0].isValid = !!(this.job.title && this.job.departmentId && this.job.designationId);
    } else if (index === 1) {
      this.steps[1].isValid = !!(this.job.location && this.job.type && this.job.deadline && this.job.openings);
    }
  }

  save() {
    const obs = this.isEditMode
      ? this.jobService.updateJob(this.job.id, this.job)
      : this.jobService.createJob(this.job);

    obs.subscribe({
      next: () => {
        this.toast.show(this.isEditMode ? 'Job protocol updated' : 'Job node initialized', 'success');
        this.goBack();
      },
      error: () => this.toast.show('Protocol execution failed', 'error')
    });
  }
}
