import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Comment } from '../models/comment.model';
import { environment } from '../../environments/environments';

@Injectable({
  providedIn: 'root',
})

export class NotificationService {
    constructor(private http: HttpClient) {}

    getNotifications(page: number, size: number) {
        return this.http.get<any>(`${environment.apiUrl}/notifications?page=${page}&size=${size}`);
    }

    getUnreadCount() {
        return this.http.get<{ count: number }>(`${environment.apiUrl}/notifications/unread_count`);
    }

    markAsRead(notificationId: number) {
        return this.http.post(`${environment.apiUrl}/notifications/mark_as_read/${notificationId}`, {});
    }

    markAllAsRead() {
        return this.http.post(`${environment.apiUrl}/notifications/mark_all_as_read`, {});
    }
}