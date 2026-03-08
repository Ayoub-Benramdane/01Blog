import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environments';
import { LoginResponse } from '../models/login-response.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {
    const token = this.getAccessToken();
    const user = this.getUser();
    if (token && user) {
      this.currentUserSubject.next(user);
    }

    window.addEventListener('storage', (event: StorageEvent) => {
      if (event.key === 'token' && event.oldValue !== event.newValue) {
        this.router.navigate(['/login']);
      }
    });
  }

  login(credentials: { identifier: string; password: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, credentials).pipe(
      tap((response) => {
        if (!response.error && response.token) {
          this.saveAccessToken(response.token);
          if (response.user) {            
            localStorage.setItem('username', response.user.username);
            localStorage.setItem('user', JSON.stringify(response.user));
            this.currentUserSubject.next(response.user);
          }
        }
      }),
    );
  }

  register(data: FormData): Observable<any> {
    return this.http
      .post<any>(`${environment.apiUrl}/auth/register`, data, {
        headers: {},
      })
      .pipe(
        tap((response) => {
          console.log('Registration response:', response);
        }),
      );
  }

  logout(): void {
    localStorage.clear();
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  getAccessToken() {
    return localStorage.getItem('token');
  }

  saveAccessToken(token: string) {
    this.saveAccessTokenWithRedirect(token, false);
  }

  saveAccessTokenWithRedirect(token: string, redirectToLogin: boolean) {
    localStorage.setItem('token', token);
    if (redirectToLogin) {
      this.router.navigate(['/login']);
    }
  }

  getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  getCurrentUser() {
    return this.currentUser$;
  }
}
