import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.prod';
import { LoginResponse } from '../models/auth.model';
import { tap, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private _isLoggedIn = signal<boolean>(this.checkToken());
  private _currentUser = signal<any>(this.getUserFromStorage());

  isLoggedIn = computed(() => this._isLoggedIn());
  currentUser = computed(() => this._currentUser());

  constructor() { }

  private checkToken(): boolean {
    return !!localStorage.getItem('accessToken');
  }

  private getUserFromStorage(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  signup(data: any) {
    return this.http.post(`${environment.apiBaseUrl}/auth/signup`, data);
  }

  login(credentials: any) {
    return this.http.post<LoginResponse>(`${environment.apiBaseUrl}/auth/login`, credentials).pipe(
      tap(response => {
        if (response.success) {
          localStorage.setItem('accessToken', response.data.accessToken);
          localStorage.setItem('refreshToken', response.data.refreshToken);
          localStorage.setItem('user', JSON.stringify(response.data.user));
          this._isLoggedIn.set(true);
          this._currentUser.set(response.data.user);
        }
      })
    );
  }

  refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post<LoginResponse>(`${environment.apiBaseUrl}/auth/refresh`, { refreshToken }).pipe(
      tap(response => {
        if (response.success) {
          localStorage.setItem('accessToken', response.data.accessToken);
          localStorage.setItem('refreshToken', response.data.refreshToken);
          this._isLoggedIn.set(true);
        }
      })
    );
  }

  logout() {
    this.clearStorage();
    return of(true);
  }

  forgotPassword(email: string) {
    return this.http.post(`${environment.apiBaseUrl}/auth/forgot-password`, { email });
  }

  verifyOtp(data: { email: string; otp: string; type: string }) {
    return this.http.post(`${environment.apiBaseUrl}/auth/verify-otp`, data);
  }

  sendOtp(data: { email: string; type: string }) {
    return this.http.post(`${environment.apiBaseUrl}/auth/send-otp`, data);
  }

  resetPassword(data: { email: string; resetToken: string; newPassword: string }) {
    return this.http.post(`${environment.apiBaseUrl}/auth/reset-password`, data);
  }

  checkRole(identifier: string) {
    return this.http.get<any>(`${environment.apiBaseUrl}/auth/check-role`, {
      params: { identifier }
    });
  }

  getProfile() {
    return this.http.get<any>(`${environment.apiBaseUrl}/auth/profile`);
  }

  clearStorage() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('isLoggedIn');
    this._isLoggedIn.set(false);
    this._currentUser.set(null);
  }
}
