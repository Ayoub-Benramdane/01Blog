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
    // Load notifications from service
    this.notificationService.getNotifications(0, 10).subscribe(data => {
      this.notifications = data.content;
      console.log("hhhhhhhhhhhhh", this.notifications);
    });
    
  }

  loadUnreadCount() {
    // Load unread count from service
    // this.notificationService.getUnreadCount().subscribe(count => {
    //   this.unreadCount = count;
    // });

    this.unreadCount = 0;
  }

  onSearch() {
    if (this.searchQuery.trim().length < 2) {
      this.searchResults = [];
      return;
    }

    // Search users
    // this.userService.searchUsers(this.searchQuery).subscribe(users => {
    //   this.searchResults = users;
    // });

    // Temporary mock
    this.searchResults = [];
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
    // this.notificationService.markAsRead(notification.id).subscribe();

    // Navigate based on notification type
    if (
      notification.type === 'NEW_POST' ||
      notification.type === 'NEW_LIKE' ||
      notification.type === 'NEW_COMMENT'
    ) {
      this.router.navigate(['/post', notification.referenceId]);
    } else if (notification.type === 'NEW_FOLLOWER') {
      this.router.navigate(['/profile', notification.actor.username]);
    }

    this.closeMenus();
  }

  markAllAsRead() {
    // Mark all notifications as read
    // this.notificationService.markAllAsRead().subscribe(() => {
    //   this.notifications.forEach(n => n.isRead = true);
    //   this.unreadCount = 0;
    // });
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
