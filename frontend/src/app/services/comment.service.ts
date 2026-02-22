import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Comment } from '../models/comment.model';
import { environment } from '../../environments/environments';

@Injectable({
  providedIn: 'root',
})
export class CommentService {
  constructor(private http: HttpClient) {}

  getComments(postId: string) {
    return this.http.get<Comment[]>(`${environment.apiUrl}/comments/post/${postId}`);
  }

  addComment(authorId: string, postId: string, content: string) {
    return this.http.post<Comment>(`${environment.apiUrl}/comments/add_comment`, { authorId, postId, content });
  }

  deleteComment(commentId: number) {
    return this.http.delete<String>(`${environment.apiUrl}/comments/delete_comment/${commentId}`, {
      headers: { 'Content-Type': 'text/plain' },
      responseType: 'text' as 'json',
    });
  }
}
