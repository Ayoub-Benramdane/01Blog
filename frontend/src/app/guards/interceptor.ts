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
import { AuthService } from '../services/auth.service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const isAuthEndpoint = req.url.includes('/auth/login') || req.url.includes('/auth/register');

    if (isAuthEndpoint) {
      return next.handle(req);
    }

    const token = this.authService.getAccessToken();
    let clonedReq = req;

    if (token) {
      if (req.body instanceof FormData) {
        clonedReq = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        });
      } else {
        clonedReq = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    }

    return next.handle(clonedReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // Token expired - redirect to login (unauthorized)
        if (error.status === 401 && error.error === 'TOKEN_EXPIRED') {
          this.authService.logout();
          return throwError(() => error);
        }

        // Unauthorized - missing or invalid token
        if (error.status === 401) {
          this.authService.logout();
          return throwError(() => error);
        }

        // Forbidden access - user doesn't have permission
        if (error.status === 403) {
          return throwError(() => error);
        }

        // Not found - resource doesn't exist
        if (error.status === 404) {
          return throwError(() => error);
        }

        // Server error - database not initialized or other server issues
        if (error.status === 500 || error.status === 503) {
          return throwError(() => error);
        }

        // Generic error handling
        return throwError(() => error);
      }),
    );
  }
}
