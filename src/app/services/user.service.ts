import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiUrl = 'http://localhost:8080/api/users/me';

  constructor(private http: HttpClient) { }

  getUser() {
    return this.http.get<User>(this.apiUrl);
  }
}
