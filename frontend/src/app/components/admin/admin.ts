import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { AppDialogService } from '../../services/dialog.service';
import { MatSnackBar } from '@angular/material/snack-bar';

interface Stats {
  totalUsers: number;
  newUsers: number;
  totalPosts: number;
  newPosts: number;
  pendingReports: number;
  bannedUsers: number;
  bannedUsersPercent: number;
}

interface User {
  id: number;
  username: string;
  email: string;
  firstname: string;
  lastname: string;
  avatar?: string;
  status: 'ACTIVE' | 'BANNED';
  createdAt: string;
  postsCount: number;
}

interface Post {
  id: number;
  title?: string;
  content: string;
  author: {
    username: string;
    firstname: string;
    lastname: string;
    avatar?: string;
  };
  createdAt: string;
  likesCount: number;
  commentsCount: number;
}

interface Report {
  id: number;
  reporter: {
    username: string;
    firstname: string;
    lastname: string;
    avatar?: string;
  };
  reportedUser: {
    id: number;
    username: string;
    firstname: string;
    lastname: string;
  };
  reason: string;
  status: 'PENDING' | 'REVIEWED' | 'RESOLVED';
  createdAt: string;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css'],
})
export class AdminComponent implements OnInit {
  // Data
  stats: Stats = {
    totalUsers: 0,
    newUsers: 0,
    totalPosts: 0,
    newPosts: 0,
    pendingReports: 0,
    bannedUsers: 0,
    bannedUsersPercent: 0,
  };

  users: User[] = [];
  posts: Post[] = [];
  reports: Report[] = [];

  // Filters
  activeTab: string = 'users';
  userFilter: string = 'all';
  reportFilter: string = 'all';

  // Search
  userSearchQuery: string = '';
  postSearchQuery: string = '';

  // Original data for filtering
  private allUsers: User[] = [];
  private allPosts: Post[] = [];
  private allReports: Report[] = [];

  constructor(
    private router: Router,
    private authService: AuthService,
    private dialog: AppDialogService,
    private snackBar: MatSnackBar,
    // Inject services:
    // private adminService: AdminService,
  ) {}

  ngOnInit() {
    this.checkAdminAccess();
    this.loadStats();
    this.loadUsers();
    this.loadPosts();
    this.loadReports();
  }

  checkAdminAccess() {
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        if (user.role !== 'ADMIN') {
          this.router.navigate(['/unauthorized']);
        }
      },
      error: (err) => {
        if (err.status === 401 || err.status === 403) {
          this.router.navigate(['/unauthorized']);
        } else if (err.status === 500 || err.status === 503) {
          this.router.navigate(['/server-error']);
        } else if (err.status === 404) {
          this.router.navigate(['/not-found']);
        } else if (err.status === 429) {
          this.snackBar.open('Too many requests. Please try again later.', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        } else {
          this.dialog
            .open({
              title: 'Error',
              message: err.error?.message || 'Failed to verify admin access.',
              type: 'confirmation',
              confirmText: 'OK',
            })
            .subscribe(() => {
              this.router.navigate(['/home']);
            });
        }
      },
    });
  }

  loadStats() {
    // Load stats from service
    // this.adminService.getStats().subscribe({
    //   next: (stats) => {
    //     this.stats = stats;
    //   }
    // });

    // Temporary mock data
    this.stats = {
      totalUsers: 1248,
      newUsers: 32,
      totalPosts: 5634,
      newPosts: 156,
      pendingReports: 8,
      bannedUsers: 12,
      bannedUsersPercent: 0.96,
    };
  }

  loadUsers() {
    // Load users from service
    // this.adminService.getUsers().subscribe({
    //   next: (users) => {
    //     this.allUsers = users;
    //     this.users = users;
    //   }
    // });

    // Temporary mock data
    this.allUsers = [
      {
        id: 1,
        username: 'john_doe',
        email: 'john@example.com',
        firstname: 'John',
        lastname: 'Doe',
        status: 'ACTIVE',
        createdAt: '2023-06-15T10:00:00',
        postsCount: 45,
      },
      {
        id: 2,
        username: 'jane_smith',
        email: 'jane@example.com',
        firstname: 'Jane',
        lastname: 'Smith',
        status: 'ACTIVE',
        createdAt: '2023-08-20T14:30:00',
        postsCount: 23,
      },
      {
        id: 3,
        username: 'spam_user',
        email: 'spam@example.com',
        firstname: 'Spam',
        lastname: 'User',
        status: 'BANNED',
        createdAt: '2024-01-10T09:15:00',
        postsCount: 0,
      },
    ];
    this.users = [...this.allUsers];
  }

  loadPosts() {
    // Load posts from service
    // this.adminService.getPosts().subscribe({
    //   next: (posts) => {
    //     this.allPosts = posts;
    //     this.posts = posts;
    //   }
    // });

    // Temporary mock data
    this.allPosts = [
      {
        id: 1,
        title: 'Getting Started with Angular',
        content: 'Angular is a powerful framework for building web applications...',
        author: {
          username: 'john_doe',
          firstname: 'John',
          lastname: 'Doe',
        },
        createdAt: '2024-01-20T10:30:00',
        likesCount: 145,
        commentsCount: 23,
      },
    ];
    this.posts = [...this.allPosts];
  }

  loadReports() {
    // Load reports from service
    // this.adminService.getReports().subscribe({
    //   next: (reports) => {
    //     this.allReports = reports;
    //     this.reports = reports;
    //   }
    // });

    // Temporary mock data
    this.allReports = [
      {
        id: 1,
        reporter: {
          username: 'john_doe',
          firstname: 'John',
          lastname: 'Doe',
          avatar: 'null',
        },
        reportedUser: {
          id: 3,
          username: 'spam_user',
          firstname: 'Spam',
          lastname: 'User',
        },
        reason: 'This user is posting spam content and harassing other users.',
        status: 'PENDING',
        createdAt: '2024-01-21T15:45:00',
      },
    ];
    this.reports = [...this.allReports];
  }

  // Tab Management
  switchTab(tab: string) {
    this.activeTab = tab;
  }

  // User Management
  searchUsers() {
    const query = this.userSearchQuery.toLowerCase().trim();
    if (!query) {
      this.users = [...this.allUsers];
      this.filterUsers();
      return;
    }

    this.users = this.allUsers.filter(
      (user) =>
        user.username.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.firstname.toLowerCase().includes(query) ||
        user.lastname.toLowerCase().includes(query),
    );
    this.filterUsers();
  }

  filterUsers() {
    if (this.userFilter === 'all') {
      return;
    }

    this.users = this.users.filter((user) => user.status === this.userFilter.toUpperCase());
  }

  banUser(user: User) {
    this.dialog.open({
      title: 'Ban User',
      message: `Are you sure you want to ban ${user.username}?`,
      type: 'confirmation',
      confirmText: 'Ban',
      cancelText: 'Cancel'
    }).subscribe(confirmed => {
      if (!confirmed) return;

      // this.adminService.banUser(user.id).subscribe({
      //   next: () => {
      //     user.status = 'BANNED';
      //     this.stats.bannedUsers++;
      //     this.stats.bannedUsersPercent = (this.stats.bannedUsers / this.stats.totalUsers) * 100;
      //   },
      //   error: (err) => {
      //     console.error('Error banning user:', err);
      //     alert('Failed to ban user. Please try again.');
      //   }
      // });

      user.status = 'BANNED';
      this.stats.bannedUsers++;
      this.stats.bannedUsersPercent = (this.stats.bannedUsers / this.stats.totalUsers) * 100;
      this.snackBar.open(`${user.username} has been banned`, '', {
        duration: 3000,
        panelClass: ['success-snackbar'],
      });
    });
  }

  unbanUser(user: User) {
    this.dialog.open({
      title: 'Unban User',
      message: `Are you sure you want to unban ${user.username}?`,
      type: 'confirmation',
      confirmText: 'Unban',
      cancelText: 'Cancel'
    }).subscribe(confirmed => {
      if (!confirmed) return;

      // this.adminService.unbanUser(user.id).subscribe({
      //   next: () => {
      //     user.status = 'ACTIVE';
      //     this.stats.bannedUsers--;
      //     this.stats.bannedUsersPercent = (this.stats.bannedUsers / this.stats.totalUsers) * 100;
      //   },
      //   error: (err) => {
      //     console.error('Error unbanning user:', err);
      //     alert('Failed to unban user. Please try again.');
      //   }
      // });

      user.status = 'ACTIVE';
      this.stats.bannedUsers--;
      this.stats.bannedUsersPercent = (this.stats.bannedUsers / this.stats.totalUsers) * 100;
      this.snackBar.open(`${user.username} has been unbanned`, '', {
        duration: 3000,
        panelClass: ['success-snackbar'],
      });
    });
  }

  // Post Management
  searchPosts() {
    const query = this.postSearchQuery.toLowerCase().trim();
    if (!query) {
      this.posts = [...this.allPosts];
      return;
    }

    this.posts = this.allPosts.filter(
      (post) =>
        post.title?.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query) ||
        post.author.username.toLowerCase().includes(query),
    );
  }

  deletePost(post: Post) {
    this.dialog.open({
      title: 'Delete Post',
      message: 'Are you sure you want to delete this post? This action cannot be undone.',
      type: 'confirmation',
      confirmText: 'Delete',
      cancelText: 'Cancel'
    }).subscribe(confirmed => {
      if (!confirmed) return;

      // this.adminService.deletePost(post.id).subscribe({
      //   next: () => {
      //     this.posts = this.posts.filter(p => p.id !== post.id);
      //     this.allPosts = this.allPosts.filter(p => p.id !== post.id);
      //     this.stats.totalPosts--;
      //   },
      //   error: (err) => {
      //     console.error('Error deleting post:', err);
      //     alert('Failed to delete post. Please try again.');
      //   }
      // });

      this.posts = this.posts.filter((p) => p.id !== post.id);
      this.allPosts = this.allPosts.filter((p) => p.id !== post.id);
      this.stats.totalPosts--;
      this.snackBar.open('Post deleted successfully!', '', {
        duration: 3000,
        panelClass: ['success-snackbar'],
      });
    });
  }

  // Report Management
  filterReports() {
    if (this.reportFilter === 'all') {
      this.reports = [...this.allReports];
      return;
    }

    this.reports = this.allReports.filter(
      (report) => report.status === this.reportFilter.toUpperCase(),
    );
  }

  viewReportedUser(user: any) {
    this.router.navigate(['/profile', user.username]);
  }

  banReportedUser(report: Report) {
    this.dialog.open({
      title: 'Ban User',
      message: `Are you sure you want to ban ${report.reportedUser.username}?`,
      type: 'confirmation',
      confirmText: 'Ban',
      cancelText: 'Cancel'
    }).subscribe(confirmed => {
      if (!confirmed) return;

      // this.adminService.banUser(report.reportedUser.id).subscribe({
      //   next: () => {
      //     report.status = 'RESOLVED';
      //     this.stats.pendingReports--;
      //     this.stats.bannedUsers++;
      //   },
      //   error: (err) => {
      //     console.error('Error banning user:', err);
      //     alert('Failed to ban user. Please try again.');
      //   }
      // });

      report.status = 'RESOLVED';
      this.stats.pendingReports--;
      this.stats.bannedUsers++;
      this.snackBar.open(`${report.reportedUser.username} has been banned`, '', {
        duration: 3000,
        panelClass: ['success-snackbar'],
      });
    });
  }

  resolveReport(report: Report) {
    this.dialog.open({
      title: 'Resolve Report',
      message: 'Mark this report as resolved?',
      type: 'confirmation',
      confirmText: 'Resolve',
      cancelText: 'Cancel'
    }).subscribe(confirmed => {
      if (!confirmed) return;

      // this.adminService.resolveReport(report.id).subscribe({
      //   next: () => {
      //     report.status = 'RESOLVED';
      //     this.stats.pendingReports--;
      //   },
      //   error: (err) => {
      //     console.error('Error resolving report:', err);
      //     alert('Failed to resolve report. Please try again.');
      //   }
      // });

      report.status = 'RESOLVED';
      this.stats.pendingReports--;
      this.snackBar.open('Report resolved successfully!', '', {
        duration: 3000,
        panelClass: ['success-snackbar'],
      });
    });
  }
}
