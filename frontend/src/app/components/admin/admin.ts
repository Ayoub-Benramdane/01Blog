import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { AppDialogService } from '../../services/dialog.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminDashboardReport, AdminDashboardStats } from '../../models/admin.model';
import { Post } from '../../models/post.model';
import { AdminService } from '../../services/admin.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css'],
})
export class AdminComponent implements OnInit {
  stats: AdminDashboardStats = {
    totalUsers: 0,
    newUsers: 0,
    totalPosts: 0,
    newPosts: 0,
    pendingReports: 0,
    bannedUsers: 0,
    bannedUsersPercent: 0,
    deletedUsers: 0,
    deletedUsersPercent: 0,
  };

  users: User[] = [];
  posts: Post[] = [];
  reports: AdminDashboardReport[] = [];

  activeTab: string = 'users';
  userFilter: string = 'all';
  reportFilter: string = 'all';

  userSearchQuery: string = '';
  postSearchQuery: string = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private adminService: AdminService,
    private dialog: AppDialogService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.checkAdminAccess();
  }

  checkAdminAccess() {
    const currentUser = this.authService.getUser();
    if (!currentUser || currentUser.role !== 'ADMIN') {
      this.router.navigate(['/unauthorized']);
      return;
    }

    this.loadStats();
    this.loadUsers();
    this.loadPosts();
    this.loadReports();
  }

  loadStats() {
    this.adminService.getStats().subscribe({
      next: (stats) => {
        this.stats = stats;
        this.cdr.detectChanges();
      },
      error: (err) => this.handleError(err, 'Failed to load dashboard stats.'),
    });
  }

  loadUsers() {
    this.adminService.getUsers(this.userFilter, this.userSearchQuery).subscribe({
      next: (users) => {
        this.users = users.map((user) => ({
          ...user,
          avatar: this.adminService.getAssetUrl(user.avatar),
        }));
        this.cdr.detectChanges();
      },
      error: (err) => this.handleError(err, 'Failed to load users.'),
    });
  }

  loadPosts() {
    this.adminService.getPosts(this.postSearchQuery).subscribe({
      next: (posts) => {
        this.posts = posts.map((post) => ({
          ...post,
          author: {
            ...post.author,
            avatar: this.adminService.getAssetUrl(post.author.avatar),
          },
        }));
        this.cdr.detectChanges();
      },
      error: (err) => this.handleError(err, 'Failed to load posts.'),
    });
  }

  loadReports() {
    this.adminService.getReports(this.reportFilter).subscribe({
      next: (reports) => {
        this.reports = reports.map((report) => ({
          ...report,
          reporter: {
            ...report.reporter,
            avatar: this.adminService.getAssetUrl(report.reporter.avatar),
          },
        }));
        this.cdr.detectChanges();
      },
      error: (err) => this.handleError(err, 'Failed to load reports.'),
    });
  }

  switchTab(tab: string) {
    this.activeTab = tab;
  }

  searchUsers() {
    this.loadUsers();
  }

  filterUsers() {
    this.loadUsers();
  }

  banUser(user: User) {
    this.dialog
      .open({
        title: 'Ban User',
        message: `Are you sure you want to ban ${user.username}?`,
        type: 'confirmation',
        confirmText: 'Ban',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.adminService.banUser(user.id).subscribe({
          next: () => {
            this.snackBar.open(`${user.username} has been banned`, '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            this.loadStats();
            this.loadUsers();
            this.loadReports();
            this.cdr.detectChanges();
          },
          error: (err) => this.handleError(err, `Failed to ban ${user.username}.`),
        });
      });
  }

  unbanUser(user: User) {
    this.dialog
      .open({
        title: 'Unban User',
        message: `Are you sure you want to unban ${user.username}?`,
        type: 'confirmation',
        confirmText: 'Unban',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.adminService.unbanUser(user.id).subscribe({
          next: () => {
            this.snackBar.open(`${user.username} has been unbanned`, '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            this.loadStats();
            this.loadUsers();
            this.loadReports();
            this.cdr.detectChanges();
          },
          error: (err) => this.handleError(err, `Failed to unban ${user.username}.`),
        });
      });
  }

  deleteUser(user: User) {
    this.dialog
      .open({
        title: 'Delete User',
        message: `Are you sure you want to delete ${user.username}? This action cannot be undone.`,
        type: 'confirmation',
        confirmText: 'Delete',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.adminService.deleteUser(user.id).subscribe({
          next: () => {
            this.snackBar.open(`${user.username} has been deleted`, '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            this.loadStats();
            this.loadUsers();
            this.loadReports();
            this.cdr.detectChanges();
          },
          error: (err) => {
            this.handleError(err, `Failed to delete ${user.username}.`);
          },
        });
      });
  }

  searchPosts() {
    this.loadPosts();
  }

  hidePost(post: Post) {
    this.dialog
      .open({
        title: 'Hide Post',
        message: 'Are you sure you want to hide this post? This action cannot be undone.',
        type: 'confirmation',
        confirmText: 'Hide',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.adminService.hidePost(post.id).subscribe({
          next: () => {
            this.snackBar.open('Post hidden successfully!', '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            this.loadStats();
            this.loadPosts();
            this.loadReports();
            this.cdr.detectChanges();
          },
          error: (err) => this.handleError(err, 'Failed to hide post.'),
        });
      });
  }

  deletePost(post: Post) {
    this.dialog
      .open({
        title: 'Delete Post',
        message: 'Are you sure you want to delete this post? This action cannot be undone.',
        type: 'confirmation',
        confirmText: 'Delete',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.adminService.deletePost(post.id).subscribe({
          next: () => {
            this.snackBar.open('Post deleted successfully!', '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            this.loadStats();
            this.loadPosts();
            this.loadReports();
            this.cdr.detectChanges();
          },
          error: (err) => this.handleError(err, 'Failed to delete post.'),
        });
      });
  }

  filterReports() {
    this.loadReports();
  }

  viewReportedUser(user: AdminDashboardReport['reportedUser']) {
    this.router.navigate(['/profile', user.username]);
  }

  viewReportedPost(post: AdminDashboardReport['postId']) {
    this.router.navigate(['/post', post]);
  }

  banReportedUser(report: AdminDashboardReport) {
    this.dialog
      .open({
        title: 'Ban User',
        message: `Are you sure you want to ban ${report.reportedUser.username}?`,
        type: 'confirmation',
        confirmText: 'Ban',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.adminService.banUser(report.reportedUser.id).subscribe({
          next: () => {
            this.adminService.resolveReport(report.id).subscribe({
              next: () => {
                this.snackBar.open(`${report.reportedUser.username} has been banned`, '', {
                  duration: 3000,
                  panelClass: ['success-snackbar'],
                });
                this.loadStats();
                this.loadUsers();
                this.loadReports();
                this.cdr.detectChanges();
              },
              error: (err) => this.handleError(err, 'User banned but failed to resolve report.'),
            });
          },
          error: (err) => this.handleError(err, `Failed to ban ${report.reportedUser.username}.`),
        });
      });
  }

  resolveReport(report: AdminDashboardReport) {
    this.dialog
      .open({
        title: 'Resolve Report',
        message: 'Mark this report as resolved?',
        type: 'confirmation',
        confirmText: 'Resolve',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.adminService.resolveReport(report.id).subscribe({
          next: () => {
            this.snackBar.open('Report resolved successfully!', '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            this.loadStats();
            this.loadReports();
            this.cdr.detectChanges();
          },
          error: (err) => this.handleError(err, 'Failed to resolve report.'),
        });
      });
  }

  private handleError(err: any, fallbackMessage: string) {
    if (err?.status === 401 || err?.status === 403) {
      this.router.navigate(['/unauthorized']);
      return;
    }

    if (err?.status === 500 || err?.status === 503) {
      this.router.navigate(['/server-error']);
      return;
    }

    if (err?.status === 404) {
      this.router.navigate(['/not-found']);
      return;
    }

    if (err?.status === 429) {
      this.snackBar.open('Too many requests. Please try again later.', '', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
      return;
    }

    this.snackBar.open(err?.error?.message || fallbackMessage, '', {
      duration: 3000,
      panelClass: ['error-snackbar'],
    });
  }
}
