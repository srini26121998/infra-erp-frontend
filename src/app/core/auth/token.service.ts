import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Token Service
 * Provides JWT decoding, expiry detection, and auto-refresh scheduling.
 * Manages token lifecycle to prevent session expiry during active use.
 */
@Injectable({
  providedIn: 'root'
})
export class TokenService {
  private refreshTimer: any = null;

  constructor(private router: Router) {}

  /**
   * Decode a JWT token payload without verification (client-side only).
   */
  decodeToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decoded);
    } catch {
      return null;
    }
  }

  /**
   * Get the current access token from localStorage.
   */
  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  /**
   * Get the current refresh token from localStorage.
   */
  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  /**
   * Check if the current access token is expired.
   */
  isTokenExpired(): boolean {
    const token = this.getAccessToken();
    if (!token) return true;

    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) return true;

    // Add 30 second buffer to prevent edge-case expiry during request
    const expiresAt = decoded.exp * 1000;
    return Date.now() >= (expiresAt - 30000);
  }

  /**
   * Get remaining time until token expires (in milliseconds).
   */
  getTokenRemainingTime(): number {
    const token = this.getAccessToken();
    if (!token) return 0;

    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) return 0;

    return Math.max(0, (decoded.exp * 1000) - Date.now());
  }

  /**
   * Get the user info from the current token.
   */
  getTokenUser(): { id: string; role: string; email: string } | null {
    const token = this.getAccessToken();
    if (!token) return null;

    const decoded = this.decodeToken(token);
    if (!decoded) return null;

    return {
      id: decoded.id,
      role: decoded.role,
      email: decoded.email
    };
  }

  /**
   * Schedule an automatic token refresh before the current token expires.
   * Calls the provided refreshFn when it's time to refresh.
   */
  scheduleAutoRefresh(refreshFn: () => void): void {
    this.cancelAutoRefresh();

    const remaining = this.getTokenRemainingTime();
    if (remaining <= 0) return;

    // Refresh 2 minutes before expiry, or halfway if token life is short
    const refreshBefore = Math.min(120000, remaining / 2);
    const delay = remaining - refreshBefore;

    this.refreshTimer = setTimeout(() => {
      refreshFn();
    }, delay);
  }

  /**
   * Cancel any scheduled auto-refresh.
   */
  cancelAutoRefresh(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  /**
   * Clear all tokens and cancel refresh timer.
   */
  clearTokens(): void {
    this.cancelAutoRefresh();
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }
}
