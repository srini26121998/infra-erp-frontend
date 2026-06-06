import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, ButtonComponent],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden py-12">
      <!-- Animated Background Blobs -->
      <div class="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-400/20 rounded-full blur-[120px] animate-pulse"></div>
      <div class="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-400/20 rounded-full blur-[120px] animate-pulse" style="animation-delay: 2s"></div>
      <div class="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-teal-400/20 rounded-full blur-[100px] animate-pulse" style="animation-delay: 4s"></div>

      <!-- Glassmorphism Card -->
      <div class="relative z-10 w-full max-w-3xl p-6 sm:p-8 mx-4">
        <div class="bg-white/70 backdrop-blur-2xl border border-slate-200/50 rounded-3xl p-8 sm:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden group">
          <!-- Card Glow Gradient -->
          <div class="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-colors duration-700"></div>
          
          <div class="relative">
            <!-- Header -->
            <div class="text-center mb-10">
              <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-4 shadow-[0_0_30px_rgba(16,185,129,0.2)] mb-6 transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                 <svg class="text-white w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/></svg>
              </div>
              <h1 class="text-3xl font-bold text-slate-900 tracking-tight mb-2">Create Account</h1>
              <p class="text-slate-500 text-sm font-medium">Join IT Infra ERP and streamline your workflow.</p>
            </div>

            <!-- Form -->
            <form [formGroup]="signUpForm" (ngSubmit)="onSubmit()" class="space-y-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                <!-- Full Name -->
                <div class="space-y-1.5">
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 block">
                    Company / Full Name <span class="text-emerald-500">*</span>
                  </label>
                  <div class="relative group/input">
                    <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within/input:text-emerald-500 transition-colors">
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                    </div>
                    <input 
                      type="text" 
                      formControlName="name"
                      placeholder="Enter company or full name"
                      class="w-full bg-white/50 border border-slate-200/50 rounded-xl pl-12 pr-4 py-3.5 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 focus:bg-white transition-all hover:border-slate-300"
                      [ngClass]="{'border-red-500/50 focus:border-red-500 focus:ring-red-500/50': submitted && f['name'].errors}">
                  </div>
                  <div *ngIf="submitted && f['name'].errors" class="text-red-500 text-[10px] font-bold mt-1 ml-1">Name is required</div>
                </div>

                <!-- Username -->
                <div class="space-y-1.5">
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 block">
                    Username <span class="text-emerald-500">*</span>
                  </label>
                  <div class="relative group/input">
                    <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within/input:text-emerald-500 transition-colors">
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                    </div>
                    <input 
                      type="text" 
                      formControlName="username"
                      placeholder="Choose a unique username"
                      class="w-full bg-white/50 border border-slate-200/50 rounded-xl pl-12 pr-4 py-3.5 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 focus:bg-white transition-all hover:border-slate-300"
                      [ngClass]="{'border-red-500/50 focus:border-red-500 focus:ring-red-500/50': submitted && f['username'].errors}">
                  </div>
                  <div *ngIf="submitted && f['username'].errors" class="text-red-500 text-[10px] font-bold mt-1 ml-1">Min 3 characters</div>
                </div>

                <!-- Email -->
                <div class="space-y-1.5 md:col-span-2">
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 block">
                    Email Address <span class="text-emerald-500">*</span>
                  </label>
                  <div class="relative group/input">
                    <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within/input:text-emerald-500 transition-colors">
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                    </div>
                    <input 
                      type="email" 
                      formControlName="email"
                      placeholder="admin@company.com"
                      class="w-full bg-white/50 border border-slate-200/50 rounded-xl pl-12 pr-4 py-3.5 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 focus:bg-white transition-all hover:border-slate-300"
                      [ngClass]="{'border-red-500/50 focus:border-red-500 focus:ring-red-500/50': submitted && f['email'].errors}">
                  </div>
                  <div *ngIf="submitted && f['email'].errors" class="text-red-500 text-[10px] font-bold mt-1 ml-1">
                    <span *ngIf="f['email'].errors?.['required']">Email is required</span>
                    <span *ngIf="f['email'].errors?.['email']">Invalid email format</span>
                    <span *ngIf="f['email'].errors?.['notGmail']">Only Gmail addresses are allowed</span>
                  </div>
                </div>

                <!-- Interface Role -->
                <div class="space-y-1.5 md:col-span-2">
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 block">
                    Interface Role <span class="text-emerald-500">*</span>
                  </label>
                  <div class="relative group/input">
                    <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within/input:text-emerald-500 transition-colors">
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
                    </div>
                    <select 
                      formControlName="role"
                      class="w-full bg-white/50 border border-slate-200/50 rounded-xl pl-12 pr-10 py-3.5 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 focus:bg-white transition-all hover:border-slate-300 appearance-none cursor-pointer"
                      [ngClass]="{'border-red-500/50 focus:border-red-500 focus:ring-red-500/50': submitted && f['role'].errors}">
                      <option value="" disabled class="bg-white text-slate-500">Select a role</option>
                      <option *ngFor="let r of roles" [value]="r.value" class="bg-white text-slate-900">{{r.label}}</option>
                    </select>
                    <div class="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4"/></svg>
                    </div>
                  </div>
                  <div *ngIf="submitted && f['role'].errors" class="text-red-500 text-[10px] font-bold mt-1 ml-1">Role is required</div>
                </div>
                
                <!-- Password -->
                <div class="space-y-1.5">
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 block">
                    Password <span class="text-emerald-500">*</span>
                  </label>
                  <div class="relative group/input">
                    <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within/input:text-emerald-500 transition-colors">
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                    </div>
                    <input 
                      [type]="showPassword() ? 'text' : 'password'" 
                      formControlName="password"
                      placeholder="••••••••"
                      class="w-full bg-white/50 border border-slate-200/50 rounded-xl pl-12 pr-12 py-3.5 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 focus:bg-white transition-all hover:border-slate-300"
                      [ngClass]="{'border-red-500/50 focus:border-red-500 focus:ring-red-500/50': submitted && f['password'].errors}">
                    <button 
                      type="button" 
                      (click)="showPassword.set(!showPassword())"
                      class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-emerald-500 transition-colors">
                      <svg *ngIf="!showPassword()" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                      <svg *ngIf="showPassword()" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/></svg>
                    </button>
                  </div>
                  <div *ngIf="submitted && f['password'].errors" class="text-red-500 text-[10px] font-bold mt-1 ml-1">Min 6 characters</div>
                </div>

                <!-- Confirm Password -->
                <div class="space-y-1.5">
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 block">
                    Confirm Password <span class="text-emerald-500">*</span>
                  </label>
                  <div class="relative group/input">
                    <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within/input:text-emerald-500 transition-colors">
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                    </div>
                    <input 
                      [type]="showConfirmPassword() ? 'text' : 'password'" 
                      formControlName="confirmPassword"
                      placeholder="••••••••"
                      class="w-full bg-white/50 border border-slate-200/50 rounded-xl pl-12 pr-12 py-3.5 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 focus:bg-white transition-all hover:border-slate-300"
                      [ngClass]="{'border-red-500/50 focus:border-red-500 focus:ring-red-500/50': submitted && signUpForm.errors?.['mismatch']}">
                    <button 
                      type="button" 
                      (click)="showConfirmPassword.set(!showConfirmPassword())"
                      class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-emerald-500 transition-colors">
                      <svg *ngIf="!showConfirmPassword()" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                      <svg *ngIf="showConfirmPassword()" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/></svg>
                    </button>
                  </div>
                  <div *ngIf="submitted && signUpForm.errors?.['mismatch']" class="text-red-500 text-[10px] font-bold mt-1 ml-1">Passwords mismatch</div>
                </div>
              </div>

              <!-- Submit -->
              <div class="pt-6 md:col-span-2">
                <button 
                  type="submit"
                  [disabled]="loading"
                  class="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] transform hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed group flex items-center justify-center gap-3 tracking-widest text-[11px] uppercase">
                  <span *ngIf="!loading">CREATE ACCOUNT</span>
                  <div *ngIf="loading" class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <svg *ngIf="!loading" class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                </button>
              </div>

              <div class="text-center md:col-span-2 mt-4">
                <p class="text-sm font-medium text-slate-500">
                  Already have an account? 
                  <a routerLink="/auth/login" class="text-emerald-600 font-bold hover:text-emerald-500 hover:underline underline-offset-4 tracking-tight ml-1 transition-colors">Login here</a>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    
    /* Change autocomplete background color for light mode */
    input:-webkit-autofill,
    input:-webkit-autofill:hover, 
    input:-webkit-autofill:focus, 
    input:-webkit-autofill:active{
        -webkit-box-shadow: 0 0 0 30px #ffffff inset !important;
        -webkit-text-fill-color: #0f172a !important;
        transition: background-color 5000s ease-in-out 0s;
    }
  `]
})
export class SignUpComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private toast = inject(ToastService);
  private authService = inject(AuthService);

  signUpForm: FormGroup;
  loading = false;
  submitted = false;

  roles = [
    { value: 'super-admin', label: 'Super Admin' },
    { value: 'admin', label: 'Admin' },
    { value: 'hr', label: 'HR' },
    { value: 'manager', label: 'Manager' },
    { value: 'employee', label: 'Employee' },
    { value: 'company', label: 'Company' },
    { value: 'helpdesk', label: 'Helpdesk' }
  ];

  // Visibility states
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  constructor() {
    this.signUpForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email, this.gmailValidator]],
      role: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  get f() { return this.signUpForm.controls; }

  gmailValidator(control: any) {
    const email = control.value;
    if (email && email.indexOf('@') !== -1) {
      const [_, domain] = email.split('@');
      if (domain !== 'gmail.com') {
        return { notGmail: true };
      }
    }
    return null;
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value ? null : { mismatch: true };
  }

  onSubmit() {
    this.submitted = true;
    if (this.signUpForm.invalid) return;

    this.loading = true;

    // Prepare data for API (exclude confirmPassword)
    const { confirmPassword, ...signupData } = this.signUpForm.value;

    this.authService.signup(signupData).subscribe({
      next: (response: any) => {
        this.loading = false;
        this.toast.show(response.message || 'Account created successfully! Please login.', 'success');
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        this.loading = false;
        const errorMessage = error.error?.message || 'Failed to create account. Please try again.';
        this.toast.show(errorMessage, 'error');
        console.error('Signup error:', error);
      }
    });
  }
}
