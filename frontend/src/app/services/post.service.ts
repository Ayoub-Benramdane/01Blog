import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FeedResponse, Post } from '../models/post.model';
import { environment } from '../../environments/environments';

@Injectable({
  providedIn: 'root',
})
export class PostService {
  constructor(private http: HttpClient) {}

  createPost(data: FormData) {
    return this.http.post<Post>(`${environment.apiUrl}/posts/create_post`, data);
  }

  updatePost(data: FormData) {
    return this.http.put<Post>(`${environment.apiUrl}/posts/edit`, data);
  }

  getAllPosts(user: string, lastCreatedAt?: string, size?: number) {
    const params: any = { user };

    if (lastCreatedAt) params.lastCreatedAt = lastCreatedAt;
    if (size) params.size = size.toString();

    return this.http.get<FeedResponse>(`${environment.apiUrl}/home/feed`, { params });
  }

  getExplorePosts(params: {
    lastCreatedAt?: string;
    size: number;
    filter?: string;
    category?: number | null;
  }) {
    const httpParams: any = {};
    if (params.lastCreatedAt) httpParams.lastCreatedAt = params.lastCreatedAt;
    httpParams.size = params.size.toString();
    if (params.filter) httpParams.filter = params.filter;
    if (params.category !== undefined && params.category !== null)
      httpParams.category = params.category.toString();
    return this.http.get<FeedResponse>(`${environment.apiUrl}/posts/explore`, {
      params: httpParams,
    });
  }

  getUserPosts(userId: string, lastCreatedAt?: string, size: number = 10) {
    const params: any = { userId };
    if (lastCreatedAt) params.lastCreatedAt = lastCreatedAt;
    if (size) params.size = size.toString();

    return this.http.get<FeedResponse>(`${environment.apiUrl}/profile/posts`, { params });
  }

  getPostById(postId: string, userId: string) {
    return this.http.get<Post>(`${environment.apiUrl}/posts/post/${postId}`, {
      params: { userId },
    });
  }

  likePost(postId: string, userId: string) {
    return this.http.post(`${environment.apiUrl}/posts/like`, { postId, userId });
  }

  bookmarkPost(postId: string) {
    return this.http.post(`${environment.apiUrl}/posts/bookmark`, JSON.stringify(postId), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  deletePost(postId: string) {
    return this.http.delete(`${environment.apiUrl}/posts/delete/${postId}`, {
      headers: { 'Content-Type': 'text/plain' },
      responseType: 'text' as 'json',
    });
  }

  reportPost(postId: string, reason: string) {
    return this.http.post(`${environment.apiUrl}/posts/report`, JSON.stringify({ postId, reason }), {
      headers: { 'Content-Type': 'application/json' },
      responseType: 'text' as 'json',
    });
  }

  getLikedPosts(userId: string, lastCreatedAt?: string, size: number = 10) {
    const params: any = { userId, size: size.toString() };
    if (lastCreatedAt) params.lastCreatedAt = lastCreatedAt;
    return this.http.get<FeedResponse>(`${environment.apiUrl}/profile/likes`, {
      params,
    });
  }

  getBookmarkedPosts(userId: string, lastCreatedAt?: string, size: number = 10) {
    const params: any = { userId, size: size.toString() };
    if (lastCreatedAt) params.lastCreatedAt = lastCreatedAt;
    return this.http.get<FeedResponse>(`${environment.apiUrl}/profile/bookmarks`, {
      params,
    });
  }
}
