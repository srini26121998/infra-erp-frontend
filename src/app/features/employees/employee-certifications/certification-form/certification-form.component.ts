import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { EmployeeService } from '../../../../core/services/employee.service';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { InputComponent } from '../../../../shared/ui/input/input.component';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';

@Component({
  selector: 'app-certification-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, InputComponent, ButtonComponent],
  template: `
    <div class="p-6 w-full">
      <div class="flex items-center gap-3 mb-6">
        <button (click)="goBack()" class="p-1.5 rounded-xl hover:bg-surface-100 transition-all text-surface-400">
          <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </button>
        <div>
          <h1 class="text-xl font-medium text-surface-900">{{ isEdit ? 'Edit Certification' : 'Add New Certification' }}</h1>
          <p class="text-sm text-surface-500 font-medium">{{ isEdit ? 'Update existing certification details.' : 'Log professional training or certificate for an employee.' }}</p>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-surface-200 p-8">
        <form [formGroup]="certForm" (ngSubmit)="onSubmit()" class="space-y-4">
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

            <app-input label="Certification Name" formControlName="name" placeholder="e.g. AWS Solutions Architect" [required]="true"></app-input>
            <app-input label="Issuing Authority" formControlName="authority" placeholder="e.g. Amazon Web Services" [required]="true"></app-input>
            <app-input label="Issued Date" formControlName="issuedDate" type="date" [required]="true"></app-input>
            <app-input label="Expiry Date" formControlName="expiryDate" type="date"></app-input>
            
            <app-input 
              label="Status" 
              formControlName="status" 
              type="select" 
              [options]="[
                {label: 'Active', value: 'Active'},
                {label: 'Expired', value: 'Expired'},
                {label: 'Pending', value: 'Pending'}
              ]" 
              [required]="true"
              [disabled]="true">
            </app-input>
          </div>

          <app-input label="Certificate URL / Link" formControlName="certificateUrl" placeholder="https://..."></app-input>

          <div class="flex justify-end gap-3 pt-4 border-t border-surface-100">
            <app-button variant="secondary" (onClick)="goBack()">Cancel</app-button>
            <app-button type="submit" [disabled]="certForm.invalid || loading">
              {{ loading ? 'Saving...' : (isEdit ? 'Update Certification' : 'Add Certification') }}
            </app-button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class CertificationFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private employeeService = inject(EmployeeService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  certForm: FormGroup;
  employees: any[] = [];
  employeeOptions: { label: string, value: any }[] = [];
  loading = false;
  isEdit = false;
  certId: string | null = null;

  /** Calculate status based on expiry date */
  private calculateStatus(expiryDate: string): string {
    if (!expiryDate) return 'Active';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    return expiry < today ? 'Expired' : 'Active';
  }

  constructor() {
    const initialStatus = this.calculateStatus('');
    this.certForm = this.fb.group({
      employeeId: ['', Validators.required],
      name: ['', Validators.required],
      authority: ['', Validators.required],
      issuedDate: [new Date().toISOString().split('T')[0], Validators.required],
      expiryDate: [''],
      status: [{ value: initialStatus, disabled: true }, Validators.required],
      certificateUrl: ['']
    });

    // Auto-calculate status when expiry date changes
    this.certForm.get('expiryDate')?.valueChanges.subscribe(expiry => {
      const newStatus = this.calculateStatus(expiry);
      this.certForm.patchValue({ status: newStatus }, { emitEvent: false });
    });
  }

  ngOnInit() {
    this.loadEmployees();
    this.certId = this.route.snapshot.paramMap.get('id');
    if (this.certId && this.certId !== 'new') {
      this.isEdit = true;
      this.loadCertDetails(this.certId);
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

  loadCertDetails(id: string) {
    this.employeeService.getCertificationById(id).subscribe({
      next: (res) => {
        if (res.success) {
          const data = res.data;
          const expiryDate = data.expiry_date ? new Date(data.expiry_date).toISOString().split('T')[0] : '';
          this.certForm.patchValue({
            employeeId: data.employee_id,
            name: data.name,
            authority: data.authority,
            issuedDate: data.issued_date ? new Date(data.issued_date).toISOString().split('T')[0] : '',
            expiryDate: expiryDate,
            status: this.calculateStatus(expiryDate),
            certificateUrl: data.certificate_url
          });
        }
      }
    });
  }

  onSubmit() {
    if (this.certForm.invalid) return;

    this.loading = true;
    const { employeeId, ...formData } = this.certForm.getRawValue();
    // Transform camelCase form fields to snake_case for the API
    const data = {
      name: formData.name,
      authority: formData.authority,
      issued_date: formData.issuedDate,
      expiry_date: formData.expiryDate || null,
      status: formData.status,
      certificate_url: formData.certificateUrl || null
    };
    
    const request = this.isEdit 
      ? this.employeeService.updateCertification(employeeId, this.certId!, data)
      : this.employeeService.addCertification(employeeId, data);

    request.subscribe({
      next: (res) => {
        if (res.success) {
          this.toast.show(`Certification ${this.isEdit ? 'updated' : 'added'} successfully`, 'success');
          this.router.navigate(['/employees/certifications']);
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.show(`Failed to ${this.isEdit ? 'update' : 'add'} certification`, 'error');
        this.loading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/employees/certifications']);
  }
}
