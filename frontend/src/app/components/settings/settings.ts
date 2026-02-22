import {
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  ChangeDetectorRef,
  signal,
  WritableSignal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../../services/user.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { User } from '../../models/user.model';
import { environment } from '../../../environments/environments';
import { AppDialogService } from '../../services/dialog.service';
import { SuccessSnackbarComponent } from '../../shared/components/snackbar/snackbar';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './settings.html',
  styleUrls: ['./settings.css'],
})
export class SettingsComponent implements OnInit {
  @ViewChild('avatarInput') avatarInput!: ElementRef;
  @ViewChild('coverInput') coverInput!: ElementRef;

  currentUser: WritableSignal<User | null> = signal(null);
  activeSection: string = 'profile';
  saving: boolean = false;
  loading: boolean = false;
  avatarChange: boolean = false;
  coverChange: boolean = false;
  avatarPreview: string | null = null;
  coverPreview: string | null = null;

  profileForm!: FormGroup;

  constructor(
    private userService: UserService,
    private snackBar: MatSnackBar,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder,
    private dialog: AppDialogService,
  ) {}

  ngOnInit(): void {
    if (!localStorage.getItem('token')) {
      this.router.navigate(['/login']);
    }

    const username = localStorage.getItem('username');
    if (!username) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadProfile(username);
  }

  loadProfile(username: string) {
    this.loading = true;

    this.userService.getUserByUsername(username).subscribe({
      next: (user) => {
        user.avatar = environment.apiUrl.slice(0, -3) + user.avatar;
        user.cover = environment.apiUrl.slice(0, -3) + user.cover;
        this.currentUser.set(user);
        this.initializeProfileForm(user);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading profile:', err);
        this.loading = false;
        if (err.status === 404) {
          this.router.navigate(['/not-found']);
        } else if (err.status === 401) {
          this.router.navigate(['/unauthorized']);
        } else if (err.status === 500 || err.status === 503) {
          this.router.navigate(['/server-error']);
        } else if (err.status === 429) {
          this.snackBar.open('Too many requests. Please try again later.', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        } else {
          this.router.navigate(['/not-found']);
        }
        this.cdr.detectChanges();
      },
    });
  }

  initializeProfileForm(user: User): void {
    this.profileForm = this.fb.group({
      id: [user?.id || ''],
      firstname: [user?.firstname || '', Validators.required],
      lastname: [user?.lastname || '', Validators.required],
      username: [user?.username || '', Validators.required],
      email: [user?.email || '', Validators.required],
      bio: [user?.bio || ''],
      avatar: [null],
      cover: [null],
    });
    this.avatarPreview = user?.avatar || null;
    this.coverPreview = user?.cover || null;
  }

  switchSection(section: string): void {
    this.activeSection = section;
  }

  // Profile Section Methods
  onAvatarChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.avatarChange = true;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.avatarPreview = e.target.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
      this.profileForm.patchValue({ avatar: file });
    }
  }

  onCoverChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.coverChange = true;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.coverPreview = e.target.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
      this.profileForm.patchValue({ cover: file });
    }
  }

  saveProfile(): void {
    if (this.profileForm.valid) {
      if (!this.avatarChange) {
        this.profileForm.patchValue({ avatar: null });
      }
      if (!this.coverChange) {
        this.profileForm.patchValue({ cover: null });
      }

      const formData = new FormData();
      formData.append('id', this.profileForm.get('id')?.value);
      formData.append('firstname', this.profileForm.get('firstname')?.value);
      formData.append('lastname', this.profileForm.get('lastname')?.value);
      formData.append('username', this.profileForm.get('username')?.value);
      formData.append('bio', this.profileForm.get('bio')?.value);

      if (this.profileForm.get('avatar')?.value) {
        formData.append('avatar', this.profileForm.get('avatar')?.value);
      }

      if (this.profileForm.get('cover')?.value) {
        formData.append('cover', this.profileForm.get('cover')?.value);
      }

      this.userService.updateProfile(formData).subscribe({
        next: (updatedUser) => {
          console.log('user updated: ', updatedUser);

          if (updatedUser.error) {
            this.dialog
              .open({
                title: 'Update Failed',
                message: 'Failed to update profile: ' + updatedUser.error,
                type: 'confirmation',
                confirmText: 'OK',
              })
              .subscribe();
          } else {
            this.snackBar.open('Profile updated successfully!', '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            setTimeout(() => {
              this.router.navigate(['/profile/me']);
            }, 2000);
          }
        },
        error: (err) => {
          console.error('Error updating profile:', err);
          if (err.status === 429) {
            this.snackBar.open('Too many requests. Please try again later.', '', {
              duration: 3000,
              panelClass: ['error-snackbar'],
            });
          } else if (err.status === 401) {
            this.snackBar.open('Unauthorized. Please log in again.', '', {
              duration: 3000,
              panelClass: ['error-snackbar'],
            });
          } else if (err.status === 500 || err.status === 503) {
            this.router.navigate(['/server-error']);
          } else if (err.status === 404) {
            this.router.navigate(['/not-found']);
          } else {
            this.dialog
              .open({
                title: 'Update Failed',
                message: err.error?.message || 'Failed to update profile. Please try again.',
                type: 'confirmation',
                confirmText: 'OK',
              })
              .subscribe();
          }
        },
      });
    }
  }

  // Account Section Methods
  changeEmail(): void {
    this.dialog
      .open({
        title: 'Change Email',
        message: 'Enter your new email:',
        type: 'update',
        inputType: 'email',
      })
      .subscribe((newEmail) => {
        if (!newEmail) return;

        this.dialog
          .open({
            title: 'Confirm Email Change',
            message: `Are you sure you want to change your email to ${newEmail}?`,
            type: 'confirmation',
            confirmText: 'Yes',
          })
          .subscribe((ok) => {
            if (ok) {
              this.userService.updateEmail(newEmail).subscribe({
                next: (updatedUser) => {
                  if (updatedUser.error) {
                    this.dialog.open({
                      title: 'Update Failed',
                      message: 'Failed to update email: ' + updatedUser.error,
                      type: 'confirmation',
                      confirmText: 'OK',
                    });
                  } else {
                    this.snackBar.open('Email updated successfully!', '', {
                      duration: 3000,
                      panelClass: ['success-snackbar'],
                    });
                    setTimeout(() => {
                      this.router.navigate(['/profile/me']);
                    }, 2000);
                  }
                },
                error: (err) => {
                  console.error('Error updating email:', err);
                  if (err.status === 429) {
                    this.snackBar.open('Too many requests. Please try again later.', '', {
                      duration: 3000,
                      panelClass: ['error-snackbar'],
                    });
                  } else if (err.status === 401) {
                    this.snackBar.open('Unauthorized. Please log in again.', '', {
                      duration: 3000,
                      panelClass: ['error-snackbar'],
                    });
                  } else if (err.status === 500 || err.status === 503) {
                    this.router.navigate(['/server-error']);
                  } else if (err.status === 404) {
                    this.router.navigate(['/not-found']);
                  } else {
                    this.dialog.open({
                      title: 'Update Failed',
                      message: 'Failed to update email: ' + err.error.message,
                      type: 'confirmation',
                      confirmText: 'OK',
                    });
                  }
                },
              });
            } else {
              this.snackBar.open('Email change cancelled.', '', {
                duration: 3000,
                panelClass: ['error-snackbar'],
              });
            }
          });
      });
  }

  changePassword(): void {
    this.dialog
      .open({
        title: 'Change Password',
        message: 'Enter your new password:',
        type: 'update',
        inputType: 'password',
        confirmText: 'Change',
        cancelText: 'Cancel',
      })
      .subscribe((newPassword) => {
        if (!newPassword) return;

        this.dialog
          .open({
            title: 'Confirm Password Change',
            message: 'Are you sure you want to change your password?',
            type: 'confirmation',
            confirmText: 'Yes',
            cancelText: 'Cancel',
          })
          .subscribe((confirmed) => {
            if (confirmed) {
              this.userService.updatePassword(newPassword).subscribe({
                next: (response) => {
                  if (response && typeof response === 'string' && response.includes('error')) {
                    console.log('Error updating password:', response);
                    this.dialog
                      .open({
                        title: 'Update Failed',
                        message: 'Failed to update password: ' + response,
                        type: 'confirmation',
                        confirmText: 'OK',
                      })
                      .subscribe();
                  } else {
                    this.snackBar.openFromComponent(SuccessSnackbarComponent, {
                      data: 'Password updated successfully!',
                      duration: 3000,
                      panelClass: ['success-snackbar'],
                    });
                    setTimeout(() => {
                      this.router.navigate(['/profile/me']);
                    }, 2000);
                  }
                },
                error: (err) => {
                  console.error('Error updating password:', err);
                  if (err.status === 429) {
                    this.snackBar.open('Too many requests. Please try again later.', '', {
                      duration: 3000,
                      panelClass: ['error-snackbar'],
                    });
                  } else if (err.status === 401) {
                    this.snackBar.open('Unauthorized. Please log in again.', '', {
                      duration: 3000,
                      panelClass: ['error-snackbar'],
                    });
                  } else if (err.status === 500 || err.status === 503) {
                    this.router.navigate(['/server-error']);
                  } else if (err.status === 404) {
                    this.router.navigate(['/not-found']);
                  } else {
                    this.dialog
                      .open({
                        title: 'Update Failed',
                        message:
                          'Failed to update password: ' +
                          (err.error?.message || err.error || 'Please try again.'),
                        type: 'confirmation',
                        confirmText: 'OK',
                      })
                      .subscribe();
                  }
                },
              });
            } else {
              this.snackBar.open('Password change cancelled.', '', {
                duration: 3000,
                panelClass: ['error-snackbar'],
              });
            }
          });
      });
  }

  deleteAccount(): void {
    this.dialog
      .open({
        title: 'Delete Account',
        message: 'Are you sure you want to delete your account? This action cannot be undone.',
        type: 'confirmation',
        confirmText: 'Yes, Delete',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (confirmed) {
          this.dialog
            .open({
              title: 'Confirm Deletion',
              message: 'Type "DELETE" to confirm account deletion:',
              type: 'update',
              inputType: 'text',
              confirmText: 'Delete Account',
              cancelText: 'Cancel',
            })
            .subscribe((doubleConfirm) => {
              if (doubleConfirm === 'DELETE') {
                this.userService.deleteAccount().subscribe({
                  next: () => {
                    this.snackBar.open('Account deleted successfully.', '', {
                      duration: 3000,
                      panelClass: ['success-snackbar'],
                    });
                    setTimeout(() => {
                      localStorage.clear();
                      this.router.navigate(['/login']);
                    }, 2000);
                  },
                  error: (err) => {
                    if (err.status === 429) {
                      this.snackBar.open('Too many requests. Please try again later.', '', {
                        duration: 3000,
                        panelClass: ['error-snackbar'],
                      });
                      return;
                    } else if (err.status === 401) {
                      this.snackBar.open('Unauthorized. Please log in again.', '', {
                        duration: 3000,
                        panelClass: ['error-snackbar'],
                      });
                      return;
                    } else if (err.status === 500 || err.status === 503) {
                      this.router.navigate(['/server-error']);
                      return;
                    } else if (err.status === 404) {
                      this.router.navigate(['/not-found']);
                      return;
                    }
                    console.error('Error deleting account:', err);
                    this.dialog
                      .open({
                        title: 'Deletion Failed',
                        message:
                          err.error?.message || 'Failed to delete account. Please try again.',
                        type: 'confirmation',
                        confirmText: 'OK',
                      })
                      .subscribe();
                  },
                });
              } else {
                this.dialog
                  .open({
                    title: 'Cancelled',
                    message: 'You must type "DELETE" exactly to confirm account deletion.',
                    type: 'confirmation',
                    confirmText: 'OK',
                  })
                  .subscribe();
              }
            });
        }
      });
  }
}
