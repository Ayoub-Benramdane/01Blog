import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environments';
import { Post } from '../models/post.model';

export interface AdminDashboardStats {
  totalUsers: number;
  newUsers: number;
  totalPosts: number;
  newPosts: number;
  pendingReports: number;
  bannedUsers: number;
  bannedUsersPercent: number;
}

export interface AdminDashboardUser {
  id: string;
  username: string;
  email: string;
  firstname: string;
  lastname: string;
  avatar?: string;
  status: 'ACTIVE' | 'BANNED' | string;
  createdAt: string;
  postsCount: number;
}

export interface AdminDashboardReport {
  id: number;
  reporter: {
    id: string;
    username: string;
    firstname: string;
    lastname: string;
    avatar?: string;
  };
  reportedUser: {
    id: string;
    username: string;
    firstname: string;
    lastname: string;
  };
  reason: string;
  status: 'PENDING' | 'RESOLVED' | string;
  createdAt: string;
  postId: string;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly baseUrl = `${environment.apiUrl}/admin/dashboard`;
  private readonly hostUrl = environment.apiUrl.replace(/\/api\/?$/, '');

  constructor(private http: HttpClient) {}

  getStats(): Observable<AdminDashboardStats> {
    return this.http.get<AdminDashboardStats>(`${this.baseUrl}/stats`);
  }

  getUsers(status: string = 'all', search: string = ''): Observable<AdminDashboardUser[]> {
    let params = new HttpParams().set('status', status);
    const normalizedSearch = search.trim();
    if (normalizedSearch) {
      params = params.set('search', normalizedSearch);
    }
    return this.http.get<AdminDashboardUser[]>(`${this.baseUrl}/users`, { params });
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
