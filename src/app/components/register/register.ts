import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

import {
  FormBuilder,
  Validators,
  AbstractControl,
  ReactiveFormsModule,
  FormGroup
} from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule, RouterModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {

  registerForm!: FormGroup;
  errorMessage: string = '';
  submitted: boolean = false;
  imagePreview: string | ArrayBuffer | null = null;
  selectedFile!: File;
  loading: boolean = false;

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router, private cd: ChangeDetectorRef, private authService: AuthService) {
    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.maxLength(20)]],
      email: ['', [Validators.required, Validators.email]],
      firstname: ['', Validators.required],
      lastname: ['', Validators.required],
      password: ['', Validators.required],
      confirmationPassword: ['', Validators.required],
      role: ['USER'],
      status: ['ACTIVE']
    }, { validators: this.passwordMatchValidator });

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
    reader.onload = () => this.avatarPreview = reader.result;
    reader.readAsDataURL(this.avatarFile);
  }

  onCoverSelected(event: any) {
    this.coverFile = event.target.files[0];
    const reader = new FileReader();
    reader.onload = () => this.coverPreview = reader.result;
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

    Object.entries(this.registerForm.value).forEach(
      ([key, value]) => formData.append(key, value as string)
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
        this.cd.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        if (typeof err.error === 'object') {
          const messages = Object.values(err.error);
          this.errorMessage = messages[0] as string;
        } else {
          this.errorMessage = err.error || 'An error occurred. Please try again.';
        }
        this.cd.detectChanges();
        console.error(" Login error", this.errorMessage);
      }
    });
  }
  navigateToLogin() {
    this.router.navigate(['/login']);
  }
}
