import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { CompanyService, Company } from '../../../core/services/company.service';

@Component({
    selector: 'app-company-form',
    standalone: true,
    imports: [CommonModule, FormsModule, ButtonComponent, InputComponent, CardComponent],
    template: `
    <div class="min-h-screen font-sans pb-10" style="font-family:Inter, 'system-ui', sans-serif;">
      <!-- PAGE CONTAINER -->
      <div class="w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div class="space-y-5">

          <!-- PAGE HEADER -->
          <div class="flex items-center justify-between gap-3">
            <div>
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">{{isEditMode ? 'Edit Company' : 'New Client Company'}}</h1>
            </div>
            <app-button variant="secondary" (onClick)="cancel()">Cancel</app-button>
          </div>

          <app-card>
            <!-- Stepper Progress Header -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-4 mb-8">
                <div *ngFor="let step of [1,2,3]; let i = index" class="flex items-center flex-1">
                    <div class="flex flex-col items-center">
                    <div [class.bg-surface-900]="currentStep >= step" 
                            [class.text-white]="currentStep >= step"
                            [class.bg-surface-200]="currentStep < step"
                            [class.text-surface-500]="currentStep < step"
                            class="size-8 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300 shadow-sm border-4 border-white">
                        {{step}}
                    </div>
                    <span class="text-[9px] font-medium text-surface-400  tracking-wide mt-2"
                            [class.text-surface-900]="currentStep === step">
                        {{step === 1 ? 'Basic Info' : step === 2 ? 'Contact & Location' : 'Subscription'}}
                    </span>
                    </div>
                    <div *ngIf="step < 3" class="h-0.5 flex-1 mx-4 rounded-full bg-surface-100">
                    <div class="h-full bg-surface-900 transition-all duration-500" [style.width]="currentStep > step ? '100%' : '0%'"></div>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-xl p-6 border border-surface-200 mb-6">
                
                <!-- Step 1: Basic Info -->
                <div *ngIf="currentStep === 1" class="space-y-5">
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <app-input label="Company Name" placeholder="e.g. Acme Corp" [(ngModel)]="currentCompany.name" name="name" [required]="true"></app-input>
                        <app-input label="Industry" placeholder="e.g. Technology" [(ngModel)]="currentCompany.industry" name="industry" [required]="true"></app-input>
                        <app-input label="CEO / Head" placeholder="e.g. Jane Doe" [(ngModel)]="currentCompany.head" name="head"></app-input>
                        <div class="space-y-1">
                            <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1 ml-1">Status</label>
                            <select [(ngModel)]="currentCompany.status" name="status" class="w-full bg-white border border-surface-200 rounded-xl h-[48px] px-4 text-sm font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all">
                                <option value="Active">Active</option>
                                <option value="Pending">Pending</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Step 2: Contact & Location -->
                <div *ngIf="currentStep === 2" class="space-y-5">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <app-input label="Email Address" placeholder="contact@company.com" [(ngModel)]="currentCompany.email" name="email" [required]="true"></app-input>
                        <app-input label="Phone Number" placeholder="+1 234 567 890" [(ngModel)]="currentCompany.phone" name="phone" [required]="true"></app-input>
                    </div>

                    <div class="space-y-1">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide mb-1 ml-1">Full Address</label>
                        <textarea [(ngModel)]="currentCompany.address" name="address" rows="2" class="w-full bg-white border border-surface-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none placeholder-surface-400" placeholder="Enter full address"></textarea>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                        <app-input label="Location (City)" placeholder="City, Country" [(ngModel)]="currentCompany.location" name="location" [required]="true"></app-input>
                        
                        <div class="flex flex-col sm:flex-row gap-2 mb-[2px]">
                            <input type="text" [(ngModel)]="currentCompany.coordinates" name="coordinates" placeholder="Lat, Long" class="w-full sm:flex-1 bg-surface-50 border border-surface-200 rounded-xl h-[48px] px-3 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none" readonly>
                            <button type="button" (click)="detectLocation()" class="h-[48px] px-4 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  tracking-wide text-surface-900 transition-all hover:bg-surface-50 active:scale-95 cursor-pointer flex items-center justify-center gap-2">
                                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                Detect
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Step 3: Subscription & Financials -->
                <div *ngIf="currentStep === 3" class="space-y-5">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <app-input label="Subscription Plan" placeholder="e.g. Enterprise" [(ngModel)]="currentCompany.subscriptionPlan" name="subscriptionPlan"></app-input>
                        <app-input label="Billing Cycle" placeholder="e.g. Monthly" [(ngModel)]="currentCompany.billingCycle" name="billingCycle"></app-input>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <app-input label="Monthly Cost" type="number" placeholder="0.00" [(ngModel)]="currentCompany.monthlyCost" name="monthlyCost"></app-input>
                        <app-input label="Annual Cost" type="number" placeholder="0.00" [(ngModel)]="currentCompany.annualCost" name="annualCost"></app-input>
                        <app-input label="Total Spent" type="number" placeholder="0.00" [(ngModel)]="currentCompany.totalSpent" name="totalSpent"></app-input>
                    </div>
                </div>
            </div>

            <div class="flex justify-between items-center w-full">
                <app-button variant="secondary" (onClick)="cancel()">Cancel</app-button>
                <div class="flex gap-3">
                    <app-button *ngIf="currentStep > 1" variant="secondary" (onClick)="prevStep()">Previous</app-button>
                    <app-button *ngIf="currentStep < 3" (onClick)="nextStep()">Continue</app-button>
                    <app-button *ngIf="currentStep === 3" variant="primary" (onClick)="saveCompany()">{{isEditMode ? 'Update' : 'Create'}} Company</app-button>
                </div>
            </div>
          </app-card>
        </div>
      </div>
    </div>
  `
})
export class CompanyFormComponent implements OnInit {
    private companyService = inject(CompanyService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private toast = inject(ToastService);

    currentStep = 1;
    isEditMode = false;
    currentCompany: Partial<Company> = {
        status: 'Active'
    };

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode = true;
            this.companyService.getCompanyById(id).subscribe(company => {
                if (company) {
                    this.currentCompany = { ...company };
                } else {
                    this.toast.show('Company not found', 'error');
                    this.router.navigate(['/companies']);
                }
            });
        }
    }

    nextStep() {
        if (this.validateStep(this.currentStep)) {
            this.currentStep++;
        }
    }

    prevStep() {
        this.currentStep--;
    }

    validateStep(step: number): boolean {
        if (step === 1) {
            if (!this.currentCompany.name || !this.currentCompany.industry) {
                this.toast.show('Please fill in required basic info', 'error');
                return false;
            }
        } else if (step === 2) {
            if (!this.currentCompany.email || !this.currentCompany.phone || !this.currentCompany.location) {
                this.toast.show('Please fill in required contact details', 'error');
                return false;
            }
        }
        return true;
    }

    saveCompany() {
        if (this.isEditMode && this.currentCompany.id) {
            this.companyService.updateCompany(this.currentCompany.id, this.currentCompany).subscribe(() => {
                this.toast.show('Company updated successfully', 'success');
                this.router.navigate(['/companies']);
            });
        } else {
            this.companyService.addCompany(this.currentCompany).subscribe(() => {
                this.toast.show('Company created successfully', 'success');
                this.router.navigate(['/companies']);
            });
        }
    }

    cancel() {
        this.router.navigate(['/companies']);
    }

    async detectLocation() {
        if (navigator.geolocation) {
            this.toast.show('Fetching location...', 'success');
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const latin = position.coords.latitude;
                    const long = position.coords.longitude;
                    const coords = `${latin.toFixed(6)}, ${long.toFixed(6)}`;
                    this.currentCompany.coordinates = coords;

                    try {
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latin}&lon=${long}`);
                        const data = await response.json();

                        if (data && data.address) {
                            const city = data.address.city || data.address.town || data.address.village || '';
                            if (city) this.currentCompany.location = city;
                            this.currentCompany.address = data.display_name;
                            this.toast.show('Location detected successfully', 'success');
                        }
                    } catch (error) {
                        this.toast.show('Location detected, address fetch failed', 'error');
                    }
                },
                (error) => {
                    this.toast.show('Failed to get location', 'error');
                }
            );
        } else {
            this.toast.show('Geolocation not supported', 'error');
        }
    }
}


