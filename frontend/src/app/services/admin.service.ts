import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environments';
import { Post } from '../models/post.model';
import { AdminDashboardStats, AdminDashboardReport } from '../models/admin.model';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly baseUrl = `${environment.apiUrl}/admin/dashboard`;
  private readonly hostUrl = environment.apiUrl.replace(/\/api\/?$/, '');

  constructor(private http: HttpClient) {}

  getStats(): Observable<AdminDashboardStats> {
    return this.http.get<AdminDashboardStats>(`${this.baseUrl}/stats`);
  }

  getUsers(status: string = 'all', search: string = ''): Observable<User[]> {
    let params = new HttpParams().set('status', status);
    const normalizedSearch = search.trim();
    if (normalizedSearch) {
      params = params.set('search', normalizedSearch);
    }
    return this.http.get<User[]>(`${this.baseUrl}/users`, { params });
  }

  getPosts(search: string = ''): Observable<Post[]> {
    let params = new HttpParams();
    const normalizedSearch = search.trim();
    if (normalizedSearch) {
      params = params.set('search', normalizedSearch);
    }
    return this.http.get<Post[]>(`${this.baseUrl}/posts`, { params });
  }

  getReports(status: string = 'all'): Observable<AdminDashboardReport[]> {
    const params = new HttpParams().set('status', status);
    return this.http.get<AdminDashboardReport[]>(`${this.baseUrl}/reports`, { params });
  }

  banUser(userId: string): Observable<string> {
    return this.http.put<string>(`${this.baseUrl}/users/${userId}/ban`, '', {
      responseType: 'text' as 'json',
    });
  }

  unbanUser(userId: string): Observable<string> {
    return this.http.put<string>(`${this.baseUrl}/users/${userId}/unban`, '', {
      responseType: 'text' as 'json',
    });
  }

  deleteUser(userId: string): Observable<string> {
    return this.http.put<string>(`${this.baseUrl}/users/${userId}/delete`, '', {
      responseType: 'text' as 'json',
    });
  }

  hidePost(postId: string): Observable<string> {
    return this.http.put<string>(`${this.baseUrl}/posts/${postId}/hide`, '', {
      responseType: 'text' as 'json',
    });
  }

  deletePost(postId: string): Observable<string> {
    return this.http.delete<string>(`${this.baseUrl}/posts/${postId}`, {
      responseType: 'text' as 'json',
    });
  }

  resolveReport(reportId: number): Observable<string> {
    return this.http.put<string>(`${this.baseUrl}/reports/${reportId}/resolve`, '', {
      responseType: 'text' as 'json',
    });
  }

  getAssetUrl(path?: string | null, fallback: string = '/ui/default-avatar.png'): string {
    if (!path || path === 'null') {
      return fallback;
    }

    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }

    if (path.startsWith('/')) {
      return `${this.hostUrl}${path}`;
    }

    return `${this.hostUrl}/${path}`;
  }
}
