import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AppDialogService } from '../../services/dialog.service';
import { MatSnackBar } from '@angular/material/snack-bar';

import {
  FormBuilder,
  Validators,
  AbstractControl,
  ReactiveFormsModule,
  FormGroup,
} from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule, RouterModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
})
export class RegisterComponent {
  registerForm!: FormGroup;
  errorMessage: string = '';
  submitted: boolean = false;
  imagePreview: string | ArrayBuffer | null = null;
  selectedFile!: File;
  loading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private dialog: AppDialogService,
    private snackBar: MatSnackBar,
  ) {
    this.registerForm = this.fb.group(
      {
        username: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(10)]],
        email: [
          '',
          [
            Validators.required,
            Validators.email,
            Validators.minLength(10),
            Validators.maxLength(50),
          ],
        ],
        firstname: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(15)]],
        lastname: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(15)]],
        bio: ['', [Validators.maxLength(160)]],
        password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(20)]],
        confirmationPassword: [
          '',
          [Validators.required, Validators.minLength(8), Validators.maxLength(20)],
        ],
      },
      { validators: this.passwordMatchValidator },
    );
  }

  get f() {
    return this.registerForm.controls;
  }

  avatarFile!: File;
  coverFile!: File;

  avatarPreview: string | ArrayBuffer | null = null;
  coverPreview: string | ArrayBuffer | null = null;

  onAvatarSelected(event: any) {
    this.avatarFile = event.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.avatarPreview = reader.result;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(this.avatarFile);
  }

  onCoverSelected(event: any) {
    this.coverFile = event.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.coverPreview = reader.result;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(this.coverFile);
  }

  passwordMatchValidator(control: AbstractControl) {
    const p = control.get('password')?.value;
    const c = control.get('confirmationPassword')?.value;
    return p === c ? null : { passwordMismatch: true };
  }

  onSubmit() {
    this.submitted = true;
    if (this.registerForm.invalid) return;

    this.loading = true;
    this.errorMessage = '';
    const formData = new FormData();

    Object.entries(this.registerForm.value).forEach(([key, value]) =>
      formData.append(key, value as string),
    );

    if (this.avatarFile) {
      formData.append('avatar', this.avatarFile);
    }

    if (this.coverFile) {
      formData.append('cover', this.coverFile);
    }

    this.authService.register(formData).subscribe({
      next: (res) => {
        if (res.error) {
          console.log('Registration failed', res);
          this.errorMessage = res.error;
          this.loading = false;
        } else {
          console.log('User registered');
          this.navigateToLogin();
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        if (err.status === 400) {
          this.errorMessage =
            err.error.password ||
            err.error.confirmationPassword ||
            err.error.username ||
            err.error.email ||
            err.error.firstname ||
            err.error.lastname ||
            'Registration failed. Please check your input.';
          this.loading = false;
        } else if (err.status === 429) {
          this.snackBar.open('Too many requests. Please try again later.', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        } else {
          this.loading = false;
          let errorMsg = 'An error occurred. Please try again.';
          if (typeof err.error === 'object') {
            console.log("hhhhhhhhhh", err);
            
            errorMsg = err.error.message || Object.values(err.error)[0] as string            
          } else {
            errorMsg = err.error || 'An error occurred. Please try again.';
          }
          this.dialog
            .open({
              title: 'Registration Failed',
              message: errorMsg,
              type: 'confirmation',
              confirmText: 'OK',
            })
            .subscribe();
        }
        this.cdr.detectChanges();
      },
    });
  }
  navigateToLogin() {
    this.router.navigate(['/login']);
  }
}
