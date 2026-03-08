import { HttpClient } from '@angular/common/http';
import { Injectable, signal, WritableSignal } from '@angular/core';
import { environment } from '../../environments/environments';
import { User } from '../models/user.model';
import { tap } from 'rxjs/internal/operators/tap';
import { UpdateUserInfoResponse } from '../models/update.user.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  private _currentUser = signal<User | null>(null);
  currentUser = this._currentUser.asReadonly();

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  setCurrentUser(user: User | null) {
    if (user && user.avatar && !user.avatar.startsWith('http')) {
      if (user.avatar) {
        user.avatar = environment.apiUrl.substring(0, environment.apiUrl.length - 3) + user.avatar;
      }
      if (user.cover) {
        user.cover = environment.apiUrl.substring(0, environment.apiUrl.length - 3) + user.cover;
      }
    }
    this._currentUser.set(user);
  }

  clearUser() {
    this._currentUser.set(null);
  }

  getUserByUsername(username: string) {
    return this.http.get<User>(`${environment.apiUrl}/profile/${username}`);
  }

  updateProfile(data: FormData) {
    return this.http
      .put<UpdateUserInfoResponse>(`${environment.apiUrl}/profile/update-info`, data)
      .pipe(
        tap((updatedUser) => {
          if (updatedUser) {
            if (updatedUser.token) {
              this.authService.saveAccessTokenWithRedirect(updatedUser.token, true);
            }
            if (updatedUser.user) {
              localStorage.setItem('username', updatedUser.user.username);
              localStorage.setItem('user', JSON.stringify(updatedUser.user));
              // Update the currentUser signal to reflect changes in navbar and other components
              this.setCurrentUser(updatedUser.user);
            }
          }
        }),
      );
  }

  updatePassword(newPassword: string) {
    return this.http.put<string>(`${environment.apiUrl}/profile/update-password`, { newPassword }, {
      headers: { 'Content-Type': 'text/plain' },
      responseType: 'text' as 'json',
    });
  }

  updateEmail(newEmail: string) {
    return this.http
      .put<UpdateUserInfoResponse>(`${environment.apiUrl}/profile/update-email`, { newEmail })
      .pipe(
        tap((updatedUser) => {
          if (updatedUser) {
            if (updatedUser.user) {
              localStorage.setItem('user', JSON.stringify(updatedUser.user));
              this.setCurrentUser(updatedUser.user);
            }
          }
        }),
      );
  }

  deleteAccount() {
    return this.http
      .put<string>(`${environment.apiUrl}/profile/delete`, '', {
        headers: { 'Content-Type': 'text/plain' },
        responseType: 'text' as 'json',
      })
      .pipe(
        tap(() => {
          this.authService.logout();
        }),
      );
  }

  followUser(userId: String) {
    return this.http.post(`${environment.apiUrl}/profile/follow/${userId}`, {}).pipe(
      tap(() => {
        this._currentUser.update((user) => {
          if (user && user.followingCount !== undefined) {
            user.followingCount++;
          }
          return user;
        });
      }),
    );
  }

  unfollowUser(userId: String) {
    return this.http.post(`${environment.apiUrl}/profile/unfollow/${userId}`, {}).pipe(
      tap(() => {
        this._currentUser.update((user) => {
          if (user && user.followingCount !== undefined) {
            user.followingCount--;
          }
          return user;
        });
      }),
    );
  }

  getFollowers(username: string) {
    return this.http.get<User[]>(`${environment.apiUrl}/profile/${username}/followers`);
  }

  getFollowing(username: string) {
    return this.http.get<User[]>(`${environment.apiUrl}/profile/${username}/following`);
  }

  searchUsers(query: string) {
    return this.http.get<User[]>(`${environment.apiUrl}/profile/users/search?q=${encodeURIComponent(query)}`);
  }

  reportUser(userId: string, reason: string) {
    return this.http.post<string>(`${environment.apiUrl}/profile/report`, { userId, reason }, {
      headers: { 'Content-Type': 'application/json' },
      responseType: 'text' as 'json',
    });
  }
}
