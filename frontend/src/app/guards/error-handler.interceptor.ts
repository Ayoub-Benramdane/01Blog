import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../services/auth.service';
import { ErrorMessage } from '../models/error.model';



@Injectable()
export class ErrorHandlerInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        const errorInfo = this.handleError(error, req.url);

        // Show snackbar if needed
        if (errorInfo.shouldShowSnackBar) {
          this.snackBar.open(errorInfo.message, '', {
            duration: 4000,
            panelClass: ['error-snackbar'],
          });
        }

        // Navigate if needed
        if (errorInfo.shouldNavigate && errorInfo.navigateTo) {
          this.router.navigate([errorInfo.navigateTo]);
        }

        return throwError(() => error);
      }),
    );
  }

  /**
   * Centralized error handling logic
   * Returns an object with user-friendly messages and navigation instructions
   */
  private handleError(error: HttpErrorResponse, requestUrl?: string): ErrorMessage {
    const status = error.status;
    const errorBody = error.error;

    // 400 Bad Request
    if (status === 400) {
      return {
        message: errorBody?.message || 'Invalid request. Please check your input.',
        statusCode: 400,
        shouldShowSnackBar: true,
      };
    }

    // 401 Unauthorized - Token expired or missing
    if (status === 401) {
      const rawError = typeof errorBody === 'string' ? errorBody : errorBody?.message;
      const isInactiveAccount =
        typeof rawError === 'string' && rawError.includes('ACCOUNT_INACTIVE');

      this.authService.logout();
      return {
        message: isInactiveAccount
          ? 'Your account is not active. Please contact support.'
          : 'Your session has expired. Please login again.',
        statusCode: 401,
        shouldNavigate: true,
        navigateTo: '/login',
        shouldShowSnackBar: true,
      };
    }

    // 403 Forbidden - User doesn't have permission
    if (status === 403) {
      // Check if it's a follow requirement error (custom error for posts)
      if (errorBody?.author !== undefined && errorBody?.name !== undefined) {
        return {
          message: `You must follow ${errorBody.name} to view their posts.`,
          statusCode: 403,
          shouldShowSnackBar: true,
        };
      }
      
      return {
        message: 'You do not have permission to access this resource.',
        statusCode: 403,
        shouldShowSnackBar: true,
      };
    }

    // 404 Not Found
    if (status === 404) {
      // Avoid navigating to a global not-found page for auth-related endpoints
      const isAuthRequest = !!requestUrl && requestUrl.includes('/auth');
      const shouldNavigate = !isAuthRequest;
      return {
        message: errorBody?.message || 'The requested resource was not found.',
        statusCode: 404,
        shouldNavigate,
        navigateTo: shouldNavigate ? '/not-found' : undefined,
        shouldShowSnackBar: false,
      };
    }

    // 429 Too Many Requests - Rate limiting
    if (status === 429) {
      return {
        message: 'Too many requests. Please try again later.',
        statusCode: 429,
        shouldShowSnackBar: true,
      };
    }

    // 500 Internal Server Error
    if (status === 500) {
      return {
        message: 'Server error occurred. Please try again later.',
        statusCode: 500,
        shouldNavigate: true,
        navigateTo: '/server-error',
        shouldShowSnackBar: true,
      };
    }

    // 503 Service Unavailable
    if (status === 503) {
      return {
        message: 'Server is temporarily unavailable. Please try again later.',
        statusCode: 503,
        shouldNavigate: true,
        navigateTo: '/server-error',
        shouldShowSnackBar: true,
      };
    }

    // Network error (status 0)
    if (status === 0) {
      return {
        message: 'Network error. Please check your connection.',
        statusCode: 0,
        shouldShowSnackBar: true,
      };
    }

    // Generic error handling for any other status codes
    return {
      message: errorBody?.message || 'An unexpected error occurred.',
      statusCode: status,
      shouldShowSnackBar: true,
    };
  }
}
