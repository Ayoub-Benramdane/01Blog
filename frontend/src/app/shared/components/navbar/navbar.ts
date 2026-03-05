import { Component, OnInit, Input, HostListener, Signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../services/user.service';
import { TimeAgoPipe } from '../../pipe/time-ago.pipe';
import { User } from '../../../models/user.model';
import { AuthService } from '../../../services/auth.service';
import { environment } from '../../../../environments/environments';
import { NotificationService } from '../../../services/notification.service';
import { Notification } from '../../../models/notification.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, TimeAgoPipe],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css'],
})
export class Navbar implements OnInit {
  @Input() showSearch: boolean = true;

  currentUser!: Signal<User | null>;
  searchQuery: string = '';
  searchResults: any[] = [];
  notifications: Notification[] = [];
  unreadCount: number = 0;

  showUserMenu: boolean = false;
  showNotifications: boolean = false;

  constructor(
    private router: Router,
    private userService: UserService,
    private authService: AuthService,
    private notificationService: NotificationService,
    private cd: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.currentUser = this.userService.currentUser;
    this.authService.currentUser$.subscribe((user) => {
      if (user) {
        this.userService.setCurrentUser(user);
        this.cd.detectChanges();
        this.loadNotifications();
        this.loadUnreadCount();
      } else {
        this.userService.clearUser();
        this.cd.detectChanges();
      }
    });
  }

  loadNotifications() {
    this.notificationService.getNotifications(0, 10).subscribe(data => {
      for (let notification of data) {
        notification.actor.avatar = environment.apiUrl.slice(0, -3) + notification.actor.avatar;
      }
      this.notifications = data;
    });
    
  }

  loadUnreadCount() {
    this.notificationService.getUnreadCount().subscribe(count => {
      this.unreadCount = count;
      this.cd.detectChanges();
    });
  }

  onSearch() {
    if (this.searchQuery.trim().length < 1) {
      this.searchResults = [];
      return;
    }

    // Search users
    this.userService.searchUsers(this.searchQuery).subscribe(users => {
      for (let user of users) {
        if (user.avatar) {
          user.avatar = environment.apiUrl.slice(0, -3) + user.avatar;
        }
      }
      this.searchResults = users;
      this.cd.detectChanges();
    });
  }

  clearSearch() {
    this.searchQuery = '';
    this.searchResults = [];
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
    this.showUserMenu = false;
  }

  toggleUserMenu() {
    this.showUserMenu = !this.showUserMenu;
    this.showNotifications = false;
  }

  closeMenus() {
    this.showUserMenu = false;
    this.showNotifications = false;
  }

  handleNotificationClick(notification: any) {
    // Mark as read
    if (notification.status === 'UNREAD') {
      this.notificationService.markAsRead(notification.id).subscribe();
      notification.status = 'READ';
      this.unreadCount = Math.max(0, this.unreadCount - 1);
      this.cd.detectChanges();
    }

    // Navigate based on notification type
    if (
      notification.type === 'NEW_POST' ||
      notification.type === 'NEW_LIKE' ||
      notification.type === 'NEW_COMMENT' ||
      notification.type === 'POST_REPORTED'
    ) {
      this.router.navigate(['/post', notification.referenceId]);
    } else if (notification.type === 'NEW_FOLLOWER') {
      this.router.navigate(['/profile', notification.actor.username]);
    }

    this.closeMenus();
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead().subscribe(() => {
      this.notifications.forEach(n => n.status = 'READ');
      this.unreadCount = 0;
      this.cd.detectChanges();
    });
  }

  logout() {
    this.authService.logout();
    this.closeMenus();
  }

  // Close dropdowns when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;

    // Check if click is outside navbar
    if (!target.closest('.navbar')) {
      this.closeMenus();
      this.searchResults = [];
    }
  }
}
