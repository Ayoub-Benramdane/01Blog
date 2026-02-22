import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { AppDialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {

  loginForm: FormGroup;
  errorMessage: string = '';
  submitted: boolean = false;
  loading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private cd: ChangeDetectorRef,
    private dialog: AppDialogService,
  ) {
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
          this.errorMessage = '';
          this.router.navigate(['/home/feed']);
        }
        this.cd.detectChanges();
      },
      error: (err) => {
        if (err.status === 401) {
          console.log('Unauthorized', err);
          console.error('Login failed', err);
          this.errorMessage = 'Invalid username/email or password.';
        } else if (err.status === 500 || err.status === 503) {
          this.router.navigate(['/server-error']);
        } else if (err.status === 429) {
          this.dialog
            .open({
              title: 'Too Many Requests',
              message: 'You have made too many login attempts. Please try again later.',
              type: 'confirmation',
              confirmText: 'OK',
            })
            .subscribe();
        } else {
          this.errorMessage = err.error.identifier || err.error.password || err.error?.message || 'An unexpected error occurred. Please try again.';
        }
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }
}