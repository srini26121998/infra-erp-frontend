import { Injectable, signal, computed } from '@angular/core';

/**
 * Global Loading Service
 * Tracks active HTTP requests to provide a centralized loading state.
 * Used by the LoadingInterceptor and consumed by UI components.
 */
@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private activeRequests = signal(0);

  /** True when at least one HTTP request is in flight */
  isLoading = computed(() => this.activeRequests() > 0);

  /** Current number of active requests */
  activeCount = computed(() => this.activeRequests());

  show() {
    this.activeRequests.update(count => count + 1);
  }

  hide() {
    this.activeRequests.update(count => Math.max(0, count - 1));
  }

  /** Force-reset loading state (useful for error recovery) */
  reset() {
    this.activeRequests.set(0);
  }
}
