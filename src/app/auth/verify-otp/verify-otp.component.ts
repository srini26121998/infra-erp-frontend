import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-surface-50 relative overflow-hidden">
      <!-- Animated Background Blobs -->
      <div class="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-emerald-200/40 rounded-full blur-3xl animate-pulse"></div>
      <div class="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-blue-100/40 rounded-full blur-3xl animate-pulse animation-delay-2000"></div>

      <!-- Glassmorphism Card -->
      <div class="relative z-10 w-full max-w-md p-6 sm:p-8 mx-4">
        <div class="bg-white/80 backdrop-blur-2xl border border-white rounded-2xl p-6 sm:p-8 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden group">
          <div class="relative">
            <!-- Header -->
            <div class="text-center mb-8">
              <div class="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-primary p-4 shadow-lg mb-4">
                 <svg class="text-white w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
              </div>
              <h1 class="text-2xl font-medium text-surface-900 tracking-tight">Verify OTP</h1>
              <p class="text-surface-400 mt-2 text-sm font-medium">Please enter the 6-digit code sent to<br><span class="text-surface-900 font-medium">{{email}}</span></p>
            </div>

            <!-- Form -->
            <form [formGroup]="otpForm" (ngSubmit)="onSubmit()" class="space-y-6">
              <div class="space-y-2">
                <label class="text-[11px] font-medium text-surface-400  tracking-wide ml-1">One-Time Password</label>
                <div class="flex justify-center gap-2">
                  <input type="text" formControlName="otp" placeholder="123456" maxlength="6"
                    class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-4 text-center text-2xl font-medium tracking-[0.5em] text-surface-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none"
                    [ngClass]="{'border-red-500/50': submitted && f['otp'].errors}">
                </div>
                <div *ngIf="submitted && f['otp'].errors" class="text-red-400 text-[10px] font-medium mt-1 text-center">Please enter a valid 6-digit OTP</div>
              </div>

              <button type="submit" [disabled]="loading"
                class="w-full bg-gradient-primary text-white font-medium py-4 rounded-xl shadow-lg transform active:scale-[0.98] transition-all disabled:opacity-70 group flex items-center justify-center gap-2">
                <span *ngIf="!loading">VERIFY & PROCEED</span>
                <div *ngIf="loading" class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <svg *ngIf="!loading" class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
              </button>

              <div class="text-center mt-6">
                <p class="text-[13px] font-medium text-surface-400">
                  Didn't receive code? 
                  <button type="button" (click)="resendOtp()" [disabled]="resending || countdown() > 0"
                    class="text-emerald-600 font-medium hover:underline underline-offset-4 tracking-tight ml-1 disabled:opacity-50 disabled:no-underline">
                    {{ resending ? 'Sending...' : 'Resend OTP' }}
                  </button>
                  <span *ngIf="countdown() > 0" class="ml-2 text-surface-400 font-mono text-xs">
                    ({{ countdown() }}s)
                  </span>
                </p>
              </div>

              <div class="text-center mt-4">
                <a routerLink="/auth/forgot-password" class="text-xs font-medium text-surface-400 hover:text-emerald-600 transition-colors">
                  Try another email
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class VerifyOtpComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private toast = inject(ToastService);
  private authService = inject(AuthService);

  otpForm: FormGroup;
  loading = false;
  resending = false;
  submitted = false;
  email = '';
  type = 'forgot_password';

  // Timer logic
  countdown = signal(60);
  private timerInterval: any;

  constructor() {
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]]
    });

    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.email = navigation.extras.state['email'];
      this.type = navigation.extras.state['type'] || 'forgot_password';
    }
  }

  ngOnInit() {
    if (!this.email) {
      this.toast.show('Invalid session. Please start again.', 'error');
      this.router.navigate(['/auth/forgot-password']);
      return;
    }
    this.startTimer();
  }

  ngOnDestroy() {
    this.clearTimer();
  }

  private startTimer() {
    this.countdown.set(60);
    this.clearTimer();
    this.timerInterval = setInterval(() => {
      if (this.countdown() > 0) {
        this.countdown.update(v => v - 1);
      } else {
        this.clearTimer();
      }
    }, 1000);
  }

  private clearTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  get f() { return this.otpForm.controls; }

  onSubmit() {
    this.submitted = true;
    if (this.otpForm.invalid) return;

    this.loading = true;
    const otp = this.otpForm.value.otp;

    this.authService.verifyOtp({ email: this.email, otp, type: this.type }).subscribe({
      next: (response: any) => {
        this.loading = false;
        this.toast.show(response.message || 'OTP verified successfully.', 'success');
        if (this.type === 'forgot_password') {
          const resetToken = response.data?.resetToken;
          this.router.navigate(['/auth/reset-password'], { state: { email: this.email, resetToken } });
        } else {
          this.router.navigate(['/auth/login']);
        }
      },
      error: (error) => {
        this.loading = false;
        const errorMessage = error.error?.message || 'Invalid OTP. Please try again.';
        this.toast.show(errorMessage, 'error');
      }
    });
  }

  resendOtp() {
    if (this.countdown() > 0) return;

    this.resending = true;
    this.authService.sendOtp({ email: this.email, type: this.type }).subscribe({
      next: (response: any) => {
        this.resending = false;
        this.toast.show('OTP resent successfully.', 'success');
        this.startTimer();
      },
      error: (error) => {
        this.resending = false;
        const errorMessage = error.error?.message || 'Failed to resend OTP.';
        this.toast.show(errorMessage, 'error');
      }
    });
  }
}
