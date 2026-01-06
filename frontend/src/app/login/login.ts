import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import {
  FormBuilder,
  Validators,
  ReactiveFormsModule,
  FormGroup
} from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { form } from '@angular/forms/signals';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {

  loginForm: FormGroup;
  errorMessage = '';

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      return;
    }

    const formData = new FormData();

    Object.entries(this.loginForm.value).forEach(([key, value]) => {
      formData.append(key, value as string);
    });

    this.http.post<any>(
      'http://localhost:8080/api/auth/login',
      formData
    ).subscribe({
      next: (res) => {
        console.log('Login success', res);
        // localStorage.setItem('token', res.token);
        this.navigateToHome();
      },
      error: (err) => {
        this.errorMessage = 'Invalid username or password';
        console.error(err);
      }
    });
  }

  navigateToHome() {
    this.router.navigate(['/']);
  }
}