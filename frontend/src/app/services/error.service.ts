import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

/**
 * ErrorService provides utilities for handling HTTP errors in components.
 * While the ErrorHandlerInterceptor handles most errors globally,
 * this service can be used for component-specific error handling logic.
 */
@Injectable({
  providedIn: 'root',
})
export class ErrorService {
  constructor(
    private snackBar: MatSnackBar,
    private router: Router,
  ) {}

  /**
   * Show an error message via snackbar
   */
  showError(message: string, duration: number = 4000): void {
    this.snackBar.open(message, '', {
      duration,
      panelClass: ['error-snackbar'],
    });
  }

  /**
   * Show a success message via snackbar
   */
  showSuccess(message: string, duration: number = 3000): void {
    this.snackBar.open(message, '', {
      duration,
      panelClass: ['success-snackbar'],
    });
  }

  /**
   * Show an info message via snackbar
   */
  showInfo(message: string, duration: number = 3000): void {
    this.snackBar.open(message, '', {
      duration,
      panelClass: ['info-snackbar'],
    });
  }

  /**
   * Check if error is a follow requirement error (403 with author data)
   */
  isFollowRequirementError(error: HttpErrorResponse): boolean {
    return (
      error.status === 403 &&
      error.error?.author !== undefined &&
      error.error?.name !== undefined
    );
  }

  /**
   * Get the follow requirement error details
   */
  getFollowRequirementInfo(error: HttpErrorResponse): { authorId: string; name: string } | null {
    if (this.isFollowRequirementError(error)) {
      return {
        authorId: error.error.author,
        name: error.error.name,
      };
    }
    return null;
  }

  /**
   * Check if error is an authentication error
   */
  isAuthenticationError(error: HttpErrorResponse): boolean {
    return error.status === 401;
  }

  /**
   * Check if error is an authorization error (without follow requirement)
   */
  isAuthorizationError(error: HttpErrorResponse): boolean {
    return error.status === 403 && !this.isFollowRequirementError(error);
  }

  /**
   * Check if error is a not found error
   */
  isNotFoundError(error: HttpErrorResponse): boolean {
    return error.status === 404;
  }

  /**
   * Check if error is a validation/bad request error
   */
  isBadRequestError(error: HttpErrorResponse): boolean {
    return error.status === 400;
  }

  /**
   * Check if error is a rate limiting error
   */
  isRateLimitError(error: HttpErrorResponse): boolean {
    return error.status === 429;
  }

  /**
   * Check if error is a server error
   */
  isServerError(error: HttpErrorResponse): boolean {
    return error.status === 500 || error.status === 503;
  }

  /**
   * Check if error is a network error
   */
  isNetworkError(error: HttpErrorResponse): boolean {
    return error.status === 0;
  }

  /**
   * Get user-friendly error message from error response
   */
  getUserFriendlyMessage(error: HttpErrorResponse): string {
    if (error.error?.message) {
      return error.error.message;
    }

    switch (error.status) {
      case 400:
        return 'Invalid request. Please check your input.';
      case 401:
        return 'Your session has expired. Please login again.';
      case 403:
        if (this.isFollowRequirementError(error)) {
          return `You must follow ${error.error.name} to view their posts.`;
        }
        return 'You do not have permission to access this resource.';
      case 404:
        return 'The requested resource was not found.';
      case 429:
        return 'Too many requests. Please try again later.';
      case 500:
        return 'Server error occurred. Please try again later.';
      case 503:
        return 'Server is temporarily unavailable. Please try again later.';
      case 0:
        return 'Network error. Please check your connection.';
      default:
        return 'An unexpected error occurred.';
    }
  }

  /**
   * Determine if error should trigger automatic navigation
   */
  shouldNavigateAutomatically(error: HttpErrorResponse): boolean {
    return (
      error.status === 401 ||
      error.status === 404 ||
      error.status === 500 ||
      error.status === 503
    );
  }

  /**
   * Get the route to navigate to based on error type
   */
  getNavigationRoute(error: HttpErrorResponse): string | null {
    switch (error.status) {
      case 401:
        return '/login';
      case 404:
        return '/not-found';
      case 500:
      case 503:
        return '/server-error';
      default:
        return null;
    }
  }

  /**
   * Log error to console in development mode
   */
  logError(error: HttpErrorResponse, context?: string): void {
    const prefix = context ? `[${context}]` : '[HTTP Error]';
    console.error(`${prefix}`, {
      status: error.status,
      statusText: error.statusText,
      message: error.error?.message || error.message,
      url: error.url,
      body: error.error,
    });
  }
}
