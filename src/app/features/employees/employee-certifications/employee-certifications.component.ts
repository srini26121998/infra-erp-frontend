import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EmployeeService } from '../../../core/services/employee.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';

@Component({
  selector: 'app-employee-certifications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6 lg:p-8 w-full space-y-5">
      <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6'>
        <div>
          <h1 class="text-2xl font-medium text-surface-900">Training & Certifications</h1>
          <p class="text-sm text-surface-500 mt-1">Track and manage employee skills, courses, and professional certificates.</p>
        </div>
        <button (click)="navigateToNew()" class="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-all duration-200 shadow-sm flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          Add Certification
        </button>
      </div>

      <div *ngIf="loading" class="text-center p-8 text-surface-500 font-medium">Loading certifications...</div>
      
      <div *ngIf="!loading && certifications.length === 0" class="text-center p-8 bg-white rounded-xl shadow-sm border border-surface-200 text-surface-500 font-medium">
        No certifications found.
      </div>

      <div *ngIf="!loading && certifications.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div *ngFor="let cert of certifications" class="bg-white rounded-xl shadow-sm border border-surface-200 p-5 hover:shadow-md transition-all duration-300">
          <div class="flex items-start justify-between mb-4">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>
            </div>
            <span class="px-2 py-1 text-[10px] font-medium  tracking-wide rounded-md border" [ngClass]="{
              'bg-emerald-50 text-emerald-700 border-emerald-200': cert.status === 'Active',
              'bg-rose-50 text-rose-700 border-rose-200': cert.status === 'Expired'
            }">{{ cert.status }}</span>
          </div>
          <h3 class="text-base font-medium text-surface-900 leading-tight">{{ cert.name }}</h3>
          <p class="text-xs text-surface-500 mt-1 mb-4">{{ cert.authority }}</p>
          
          <div class="space-y-2 mb-4">
            <div class="flex justify-between text-xs">
              <span class="text-[10px] font-medium text-surface-400  tracking-wide">Employee</span>
              <span class="font-medium text-surface-900">{{ cert.employee_name }} ({{ cert.emp_code }})</span>
            </div>
            <div class="flex justify-between text-xs">
              <span class="text-[10px] font-medium text-surface-400  tracking-wide">Issued</span>
              <span class="font-medium text-surface-900">{{ cert.issued_date | date:'MMM d, y' }}</span>
            </div>
            <div class="flex justify-between text-xs">
              <span class="text-[10px] font-medium text-surface-400  tracking-wide">Expires</span>
              <span class="font-medium text-surface-900">{{ cert.expiry_date ? (cert.expiry_date | date:'MMM d, y') : 'N/A' }}</span>
            </div>
          </div>
          <div class="pt-4 border-t border-surface-100 flex justify-end">
            <button (click)="viewDetails(cert)" class="text-primary-600 hover:text-primary-700 text-xs font-medium transition-colors">View Details</button>
          </div>
        </div>
      </div>
    </div>

    <!-- View Details Side Panel -->
    <div *ngIf="selectedCert" class="fixed inset-0 z-50 overflow-hidden">
      <div class="absolute inset-0 bg-surface-900/50 backdrop-blur-sm transition-opacity" (click)="closeDetails()"></div>
      <div class="absolute inset-y-0 right-0 max-w-lg w-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div class="p-6 border-b border-surface-200 flex items-center justify-between">
          <h2 class="text-lg font-medium text-surface-900">Certification Details</h2>
          <button (click)="closeDetails()" class="p-2 hover:bg-surface-50 rounded-xl transition-colors">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        
        <div class="flex-1 overflow-y-auto p-6 space-y-8">
          <!-- Cert Badge & Name -->
          <div class="flex flex-col items-center text-center bg-white p-6 rounded-xl border border-surface-200 shadow-sm">
            <div class="w-16 h-16 rounded-xl bg-white shadow-sm flex items-center justify-center text-primary-600 mb-4 border border-surface-200">
              <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>
            </div>
            <h3 class="text-xl font-medium text-surface-900 leading-tight">{{ selectedCert.name }}</h3>
            <p class="text-sm font-medium text-surface-500 mt-1  tracking-wide">{{ selectedCert.authority }}</p>
          </div>

          <div class="space-y-6">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div class="flex flex-col">
                <span class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Status</span>
                <span class="px-2 py-1 text-[10px] font-medium  tracking-wide rounded-md border inline-block w-fit" [ngClass]="{
                  'bg-emerald-50 text-emerald-700 border-emerald-200': selectedCert.status === 'Active',
                  'bg-rose-50 text-rose-700 border-rose-200': selectedCert.status === 'Expired'
                }">{{ selectedCert.status }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Employee</span>
                <span class="text-sm font-medium text-surface-900">{{ selectedCert.employee_name }}</span>
                <span class="text-[10px] font-medium text-surface-500 ">{{ selectedCert.emp_code }}</span>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 pt-4 border-t border-surface-100">
              <div class="flex flex-col">
                <span class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Issued Date</span>
                <span class="text-sm font-medium text-surface-700">{{ selectedCert.issued_date | date:'MMM d, y' }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Expiry Date</span>
                <span class="text-sm font-medium text-surface-700">{{ selectedCert.expiry_date ? (selectedCert.expiry_date | date:'MMM d, y') : 'No Expiry' }}</span>
              </div>
            </div>

            <div *ngIf="selectedCert.certificate_url" class="pt-6 border-t border-surface-100">
               <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-3">Verification Link</p>
               <a [href]="selectedCert.certificate_url" target="_blank" class="flex items-center gap-2 p-4 rounded-xl border border-primary-100 bg-primary-50/30 text-primary-700 hover:bg-primary-50 transition-colors group">
                 <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                 <span class="text-sm font-medium">Open Official Certificate</span>
               </a>
            </div>
          </div>
        </div>

        <div class="p-6 border-t border-surface-200 bg-surface-50 flex gap-3">
          <button (click)="closeDetails()" class="flex-1 px-4 py-2.5 bg-white border border-surface-200 text-surface-700 rounded-xl text-sm font-medium hover:bg-surface-100 transition-all">Close View</button>
          <button (click)="editDetails(selectedCert)" class="flex-1 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-all shadow-sm">Edit Details</button>
        </div>
      </div>
    </div>
  `
})
export class EmployeeCertificationsComponent implements OnInit {
  private employeeService = inject(EmployeeService);
  private toast = inject(ToastService);
  private router = inject(Router);

  certifications: any[] = [];
  loading = true;
  selectedCert: any = null;

  ngOnInit() {
    this.fetchCertifications();
  }

  fetchCertifications() {
    this.loading = true;
    this.employeeService.getAllCertifications().subscribe({
      next: (res) => {
        if (res.success) {
          this.certifications = res.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.show('Failed to fetch certifications', 'error');
        this.loading = false;
      }
    });
  }

  viewDetails(cert: any) {
    this.selectedCert = cert;
  }

  editDetails(cert: any) {
    this.router.navigate(['/employees/certifications', cert.id]);
  }

  closeDetails() {
    this.selectedCert = null;
  }

  navigateToNew() {
    this.router.navigate(['/employees/certifications/new']);
  }
}
