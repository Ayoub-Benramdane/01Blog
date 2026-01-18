import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {

  loginForm: FormGroup;
  errorMessage: string = '';
  submitted: boolean = false;
  loading: boolean = false;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router, private cd: ChangeDetectorRef) {
    this.loginForm = this.fb.group({
      identifier: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  onSubmit() {
    this.submitted = true;

    if (this.loginForm.invalid) return;

    this.loading = true;
    this.errorMessage = '';

    this.authService.login(this.loginForm.value).subscribe({
      next: (res) => {
        if (res.error) {
          console.log('Login failed', res);
          this.errorMessage = res.error;
          this.loading = false;
        } else {
          console.log('Login success', res);
          this.errorMessage = '';
          this.router.navigate(['/home/feed']);
        }
        this.cd.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        if (typeof err.error === 'object') {
          const messages = Object.values(err.error);
          this.errorMessage = messages[0] as string;
        } else {
          this.errorMessage = err.error || 'Something went wrong';
        }
        this.cd.detectChanges();
        console.error(" Login error", this.errorMessage);
      }
    });
  }
}