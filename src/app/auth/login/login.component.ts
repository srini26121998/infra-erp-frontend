import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { NavService } from '../../core/services/nav.service';
import { UserRole } from '../../core/models/navigation.model';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
      <!-- Animated Background Blobs -->
      <div class="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-400/20 rounded-full blur-[120px] animate-pulse"></div>
      <div class="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-400/20 rounded-full blur-[120px] animate-pulse" style="animation-delay: 2s"></div>
      <div class="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-teal-400/20 rounded-full blur-[100px] animate-pulse" style="animation-delay: 4s"></div>

      <!-- Glassmorphism Card -->
      <div class="relative z-10 w-full max-w-md p-6 sm:p-8 mx-4">
        <div class="bg-white/70 backdrop-blur-2xl border border-slate-200/50 rounded-3xl p-8 sm:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden group">
          <!-- Card Glow Gradient -->
          <div class="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-colors duration-700"></div>
          
          <div class="relative">
            <!-- Header -->
            <div class="text-center mb-10">
              <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-4 shadow-[0_0_30px_rgba(16,185,129,0.2)] mb-6 transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                 <svg class="text-white w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
              </div>
              <h1 class="text-3xl font-bold text-slate-900 tracking-tight mb-2">Login</h1>
              <p class="text-slate-500 text-sm font-medium">Welcome back! Please enter your details.</p>
            </div>

            <!-- Form -->
            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-6">
              <!-- Username/Email -->
              <div class="space-y-1.5">
                <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 block">Email or Username</label>
                <div class="relative group/input">
                  <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within/input:text-emerald-500 transition-colors">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                  </div>
                  <input 
                    type="text" 
                    formControlName="identifier"
                    placeholder="Enter email or username"
                    class="w-full bg-white/50 border border-slate-200/50 rounded-xl pl-12 pr-4 py-3.5 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 focus:bg-white transition-all hover:border-slate-300"
                    [ngClass]="{'border-red-500/50 focus:border-red-500 focus:ring-red-500/50': submitted && f['identifier'].errors}">
                </div>
                <div *ngIf="submitted && f['identifier'].errors" class="text-red-500 text-[10px] font-bold mt-1 ml-1 flex items-center gap-1">
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                  {{ f['identifier'].errors['required'] ? 'Field is required' : 'Enter a valid identifier' }}
                </div>
              </div>

              <!-- Password -->
              <div class="space-y-1.5">
                <div class="flex justify-between items-end px-1 mb-1.5">
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-0">Password</label>
                  <a *ngIf="showAdminControls()" routerLink="/auth/forgot-password" class="text-[10px] font-bold text-emerald-600 hover:text-emerald-500 transition-colors uppercase tracking-widest">Forgot?</a>
                </div>
                <div class="relative group/input">
                  <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within/input:text-emerald-500 transition-colors">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                  </div>
                  <input 
                    [type]="showPassword ? 'text' : 'password'" 
                    formControlName="password"
                    placeholder="••••••••"
                    class="w-full bg-white/50 border border-slate-200/50 rounded-xl pl-12 pr-12 py-3.5 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 focus:bg-white transition-all hover:border-slate-300"
                    [ngClass]="{'border-red-500/50 focus:border-red-500 focus:ring-red-500/50': submitted && f['password'].errors}">
                  <button 
                    type="button"
                    (click)="showPassword = !showPassword"
                    class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-emerald-500 transition-colors">
                    <svg *ngIf="!showPassword" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                    <svg *ngIf="showPassword" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/></svg>
                  </button>
                </div>
                <div *ngIf="submitted && f['password'].errors" class="text-red-500 text-[10px] font-bold mt-1 ml-1 flex items-center gap-1">
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                  {{ f['password'].errors['required'] ? 'Password is required' : 'Minimum 6 characters' }}
                </div>
              </div>
 
              <!-- Submit -->
              <div class="pt-6">
                <button 
                  type="submit"
                  [disabled]="loading"
                  class="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] transform hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed group flex items-center justify-center gap-3 tracking-widest text-[11px] uppercase">
                  <span *ngIf="!loading">SIGN IN</span>
                  <div *ngIf="loading" class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <svg *ngIf="!loading" class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                </button>
              </div>

              <div class="text-center mt-4">
                <p class="text-sm font-medium text-slate-500">
                  Don't have an account? 
                  <a routerLink="/auth/signup" class="text-emerald-600 font-bold hover:text-emerald-500 hover:underline underline-offset-4 tracking-tight ml-1 transition-colors">Sign up here</a>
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
export class LoginComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private toast = inject(ToastService);
  private navService = inject(NavService);
  private authService = inject(AuthService);

  loginForm: FormGroup;
  loading = false;
  submitted = false;
  showPassword = false;
  showAdminControls = signal<boolean>(false);

  constructor() {
    this.loginForm = this.fb.group({
      identifier: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    // Flow Flaw Fix: Redirect if already logged in
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }

    // Watch username/email value changes to conditionally show Forgot? and Sign Up controls
    this.loginForm.get('identifier')?.valueChanges.subscribe(val => {
      if (!val || val.length < 3) {
        this.showAdminControls.set(false);
        return;
      }

      const lowerVal = val.toLowerCase();
      // Quick local check for default seed users and keywords to ensure instant UI responsiveness
      if (lowerVal.includes('superadmin') || lowerVal.includes('admin') || lowerVal === 'superadmin@infraerp.com' || lowerVal === 'admin@infraerp.com') {
        this.showAdminControls.set(true);
        return;
      }

      // API check for database-backed users
      this.authService.checkRole(val).subscribe({
        next: (res) => {
          if (res.success && (res.data?.role === 'super-admin' || res.data?.role === 'admin')) {
            this.showAdminControls.set(true);
          } else {
            this.showAdminControls.set(false);
          }
        },
        error: () => {
          this.showAdminControls.set(false);
        }
      });
    });
  }

  get f() { return this.loginForm.controls; }

  onSubmit() {
    this.submitted = true;

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;

    this.authService.login(this.loginForm.value).subscribe({
      next: (response) => {
        this.loading = false;
        const role = response.data.user.role as UserRole;
        this.navService.setActualRole(role);
        this.toast.show(response.message || 'Login successful', 'success');
        
        let targetRoute = '/dashboard';
        if (role === 'employee') targetRoute = '/workflow/employee/dashboard';
        else if (role === 'company') targetRoute = '/workflow/company/dashboard';
        else if (role === 'helpdesk') targetRoute = '/workflow/helpdesk/dashboard';
        else if (role === 'manager') targetRoute = '/workflow/manager/dashboard';
        
        this.router.navigate([targetRoute]);
      },
      error: (error) => {
        this.loading = false;
        const errorMessage = error.error?.message || 'Login failed. Please check your credentials.';
        this.toast.show(errorMessage, 'error');
        console.error('Login error:', error);
      }
    });
  }
}





