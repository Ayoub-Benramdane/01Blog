import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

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
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {

  registerForm!: FormGroup;

  imagePreview: string | ArrayBuffer | null = null;
  selectedFile!: File;

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router) {
    this.registerForm = this.fb.group(
      {
        username: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        firstname: ['', Validators.required],
        lastname: ['', Validators.required],
        password: ['', Validators.required],
        confirmationPassword: ['', Validators.required]
      },
      { validators: this.passwordMatchValidator }
    );
  }

  passwordMatchValidator(control: AbstractControl) {
    const p = control.get('password')?.value;
    const c = control.get('confirmationPassword')?.value;
    return p === c ? null : { passwordMismatch: true };
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.selectedFile = file;

    const reader = new FileReader();
    reader.onload = () => (this.imagePreview = reader.result);
    reader.readAsDataURL(file);
  }

  onSubmit() {
    if (this.registerForm.invalid || !this.selectedFile) return;

    const formData = new FormData();

    Object.entries(this.registerForm.value).forEach(([key, value]) => {
      formData.append(key, value as string);
    });

    formData.append('profileImage', this.selectedFile);

    this.http.post(
      'http://localhost:8080/api/auth/register',
      formData
    ).subscribe({
      next: () => {
        // this.loading.set(false);
        console.log('User registered');
        this.navigateToLogin();
      },
      error: err => console.error(err)
    });
  }
  navigateToLogin() {
    this.router.navigate(['/login']);
  }
}
