import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { Router } from '@angular/router';

/**
 * Global HTTP Error Interceptor
 * Catches all HTTP errors and shows user-friendly toast notifications.
 * Handles network errors, server errors, and validation errors gracefully.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Skip if the auth interceptor will handle 401s
      if (error.status === 401) {
        return throwError(() => error);
      }

      let message = 'An unexpected error occurred';

      if (error.status === 0) {
        // Network error / server unreachable
        message = 'Unable to connect to server. Please check your network connection.';
        toast.show(message, 'error');
      } else if (error.status === 403) {
        message = 'You do not have permission to perform this action.';
        toast.show(message, 'error');
      } else if (error.status === 404) {
        message = error.error?.message || 'The requested resource was not found.';
        toast.show(message, 'error');
      } else if (error.status === 409) {
        message = error.error?.message || 'A conflict occurred. The resource may already exist.';
        toast.show(message, 'error');
      } else if (error.status === 422 || error.status === 400) {
        // Validation errors
        if (error.error?.errors && Array.isArray(error.error.errors)) {
          const validationMessages = error.error.errors.map((e: any) => e.msg || e.message).join(', ');
          message = `Validation failed: ${validationMessages}`;
        } else {
          message = error.error?.message || 'Invalid data submitted. Please check your inputs.';
        }
        toast.show(message, 'error');
      } else if (error.status === 429) {
        message = 'Too many requests. Please wait a moment and try again.';
        toast.show(message, 'error');
      } else if (error.status >= 500) {
        message = 'A server error occurred. Our team has been notified.';
        toast.show(message, 'error');
        // Log server errors for debugging
        console.error('[Server Error]', {
          url: req.url,
          method: req.method,
          status: error.status,
          message: error.error?.message,
          timestamp: new Date().toISOString()
        });
      }

      return throwError(() => error);
    })
  );
};
