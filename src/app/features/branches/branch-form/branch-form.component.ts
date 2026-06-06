import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { BranchService, Branch } from '../../../core/services/branch.service';

@Component({
    selector: 'app-branch-form',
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
              <h1 class="text-[22px] font-medium text-surface-900" style="letter-spacing:-0.01em;">{{isEditMode ? 'Edit Branch' : 'New Branch'}}</h1>
              <p class="text-[12px] text-surface-400 mt-0.5">{{isEditMode ? 'Update branch details' : 'Add a new branch location'}}</p>
            </div>
            <app-button variant="secondary" (onClick)="cancel()">Cancel</app-button>
          </div>

      <app-card>
        <!-- Stepper Progress Header -->
        <div class="flex flex-wrap items-center justify-center gap-4 sm:gap-8 px-4 mb-8">
            <div *ngFor="let step of [1,2,3]; let i = index" class="flex items-center gap-3">
                <div class="flex items-center gap-2">
                    <div [class.bg-surface-900]="currentStep >= step" 
                            [class.text-white]="currentStep >= step"
                            [class.bg-surface-200]="currentStep < step"
                            [class.text-surface-500]="currentStep < step"
                            class="size-8 sm:size-9 rounded-xl flex items-center justify-center text-xs font-medium transition-all duration-300 shadow-sm border-4 border-white shrink-0">
                        {{step}}
                    </div>
                    <span class="text-[10px] font-medium  tracking-wide transition-all whitespace-nowrap"
                            [class.text-surface-900]="currentStep >= step"
                            [class.text-surface-400]="currentStep < step">
                        {{step === 1 ? 'Identity' : step === 2 ? 'Geodata' : 'Protocol'}}
                    </span>
                </div>
                <div *ngIf="step < 3" class="hidden sm:block w-8 h-px bg-surface-200"></div>
            </div>
        </div>

        <div class="bg-white rounded-xl p-6 border border-surface-200 mb-6">
            
            <!-- Step 1: Basic Info -->
            <div *ngIf="currentStep === 1" class="space-y-5">
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                    <app-input label="Branch Designation" placeholder="e.g. Headquarters" [(ngModel)]="currentBranch.name" name="name" [required]="true"></app-input>
                    <app-input label="Protocol Code" placeholder="e.g. BR-001" [(ngModel)]="currentBranch.code" name="code" [required]="true"></app-input>
                    <app-input label="Primary Contact" placeholder="+1 234 567 890" [(ngModel)]="currentBranch.phone" name="phone" [required]="true"></app-input>
                    <app-input label="Secure Email" placeholder="branch@erp.com" [(ngModel)]="currentBranch.email" name="email" [required]="true"></app-input>
                </div>
            </div>

            <!-- Step 2: Location -->
            <div *ngIf="currentStep === 2" class="space-y-5">
                <div class="space-y-2">
                    <label class="block text-[10px] font-medium text-surface-400  tracking-wide pl-1">Full Physical Address</label>
                    <textarea [(ngModel)]="currentBranch.address" name="address" rows="3" class="w-full bg-white border border-surface-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all placeholder:text-surface-300" placeholder="Provide complete navigational address..."></textarea>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                    <app-input label="Regional Location" placeholder="City, State" [(ngModel)]="currentBranch.location" name="location" [required]="true"></app-input>
                    
                    <div class="space-y-2">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide pl-1">Coordinate Mapping</label>
                        <div class="flex gap-2">
                            <input type="text" [(ngModel)]="currentBranch.coordinates" name="coordinates" placeholder="Lat, Long" class="flex-1 bg-white border border-surface-200 rounded-xl h-[48px] px-3 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none" readonly>
                            <button type="button" (click)="detectLocation()" class="h-[48px] px-4 bg-white border border-surface-200 rounded-xl text-[10px] font-medium  tracking-wide text-surface-900 transition-all hover:bg-surface-50 active:scale-95 flex items-center justify-center gap-2">
                                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                Detect
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Step 3: Management -->
            <div *ngIf="currentStep === 3" class="space-y-5">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <app-input label="Appointed Manager" placeholder="Search employee..." [(ngModel)]="currentBranch.manager" name="manager" [required]="true"></app-input>
                    
                    <div class="space-y-2">
                        <label class="block text-[10px] font-medium text-surface-400  tracking-wide pl-1">Operational Status</label>
                        <select [(ngModel)]="currentBranch.status" name="status" class="w-full bg-white border border-surface-200 rounded-xl h-[48px] px-4 text-sm font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all appearance-none cursor-pointer">
                            <option value="Active">Active / Operational</option>
                            <option value="Inactive">Inactive / Suspended</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>

        <div class="flex justify-between items-center w-full pt-2">
            <app-button variant="secondary" (onClick)="cancel()">Cancel</app-button>
            <div class="flex gap-3">
                <app-button *ngIf="currentStep > 1" variant="secondary" (onClick)="prevStep()">Previous</app-button>
                <app-button *ngIf="currentStep < 3" (onClick)="nextStep()">Continue</app-button>
                <app-button *ngIf="currentStep === 3" variant="primary" (onClick)="saveBranch()">{{isEditMode ? 'Update' : 'Create'}} Branch</app-button>
            </div>
        </div>
      </app-card>

        </div>
      </div>
    </div>
  `
})
export class BranchFormComponent implements OnInit {
    private branchService = inject(BranchService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private toast = inject(ToastService);

    currentStep = 1;
    isEditMode = false;
    currentBranch: Partial<Branch> = {
        status: 'Active'
    };

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode = true;
            this.branchService.getBranchById(id).subscribe({
                next: (branch) => {
                    if (branch) {
                        this.currentBranch = { ...branch };
                    }
                },
                error: (err) => {
                    this.toast.show('Branch not found', 'error');
                    this.router.navigate(['/branches']);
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
            if (!this.currentBranch.name || !this.currentBranch.code || !this.currentBranch.phone || !this.currentBranch.email) {
                this.toast.show('Please fill in branches basic info', 'error');
                return false;
            }
        } else if (step === 2) {
            if (!this.currentBranch.location) {
                this.toast.show('Please provide location details', 'error');
                return false;
            }
        }
        return true;
    }

    saveBranch() {
        if (this.isEditMode && this.currentBranch.id) {
            this.branchService.updateBranch(this.currentBranch.id, this.currentBranch).subscribe(() => {
                this.toast.show('Branch updated successfully', 'success');
                this.router.navigate(['/branches']);
            });
        } else {
            this.branchService.addBranch(this.currentBranch).subscribe(() => {
                this.toast.show('Branch created successfully', 'success');
                this.router.navigate(['/branches']);
            });
        }
    }

    cancel() {
        this.router.navigate(['/branches']);
    }

    async detectLocation() {
        if (navigator.geolocation) {
            this.toast.show('Fetching location...', 'success');
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const latin = position.coords.latitude;
                    const long = position.coords.longitude;
                    const coords = `${latin.toFixed(6)}, ${long.toFixed(6)}`;
                    this.currentBranch.coordinates = coords;

                    try {
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latin}&lon=${long}`);
                        const data = await response.json();

                        if (data && data.address) {
                            const city = data.address.city || data.address.town || data.address.village || '';
                            if (city) this.currentBranch.location = city;
                            this.currentBranch.address = data.display_name;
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


