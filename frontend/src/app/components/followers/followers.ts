import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  signal,
  WritableSignal,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import { environment } from '../../../environments/environments';
import { AppDialogService } from '../../services/dialog.service';
import { switchMap } from 'rxjs/internal/operators/switchMap';
import { filter } from 'rxjs/internal/operators/filter';
import { Observable } from 'rxjs/internal/Observable';

export type ModalTab = 'followers' | 'following';

export interface FollowUser {
  id: string;
  username: string;
  firstname: string;
  lastname: string;
  avatar: string;
  bio?: string;
  isFollowing: boolean;
}

@Component({
  selector: 'app-followers',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './followers.html',
  styleUrls: ['./followers.css'],
})
export class FollowersComponent implements OnInit {
  @Input() currentUser: User | null = null;
  @Input() profileUsername?: string;
  @Input() activeTab: 'followers' | 'following' = 'followers';
  @Output() closed = new EventEmitter<void>();
  @Output() tabChanged = new EventEmitter<'followers' | 'following'>();

  followers: WritableSignal<User[]> = signal([]);
  following: WritableSignal<User[]> = signal([]);
  filteredList: WritableSignal<User[]> = signal([]);

  searchQuery: string = '';
  loading: boolean = false;
  loadingAction: string | null = null;

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef,
    private dialog: AppDialogService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadData(this.activeTab);
  }

  switchTab(tab: ModalTab): void {
    this.activeTab = tab;
    this.searchQuery = '';
    this.loadData(this.activeTab);
  }

  close(): void {
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.close();
    }
  }

  onSearch(): void {
    this.applyFilter();
  }

  applyFilter(): void {
    const q = this.searchQuery.toLowerCase().trim();
    const source = this.activeTab === 'followers' ? this.followers() : this.following();
    if (!q) {
      this.filteredList.set(source);
      return;
    }
    this.filteredList.set(
      source.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          u.firstname.toLowerCase().includes(q) ||
          u.lastname.toLowerCase().includes(q),
      ),
    );
  }

  toggleFollow(user: User): void {
    if (this.loadingAction === user.id) return;

    this.loadingAction = user.id;

    let action$: Observable<any>;

    if (!user.following) {
      action$ = this.userService.followUser(user.id);
    } else {
      action$ = this.dialog
        .open({
          title: 'Unfollow User',
          message: `Do you want to unfollow ${user.firstname}?`,
          type: 'confirmation',
          confirmText: 'Unfollow',
          cancelText: 'Cancel',
        })
        .pipe(
          filter((confirmed: boolean) => confirmed === true),
          switchMap(() => this.userService.unfollowUser(user.id)),
        );
    }

    action$.subscribe({
      next: () => {
        user.following = !user.following;
        this.loadingAction = null;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingAction = null;
      },
    });
  }

  navigateToProfile(username: string): void {
    this.close();
    this.router.navigate(['/profile', username]);
  }

  private loadData(data: string): void {
    this.loading = true;

    if (data === 'followers') {
      this.userService.getFollowers(this.profileUsername!).subscribe({
        next: (users) => {
          for (let u of users) {
            u.avatar = environment.apiUrl.slice(0, -3) + u.avatar;
          }
          this.followers.set(users);
          this.loading = false;
          this.applyFilter();
          this.cdr.detectChanges();
        },
        error: () => {
          this.loading = false;
        },
      });
    } else if (data === 'following') {
      this.userService.getFollowing(this.profileUsername!).subscribe({
        next: (users) => {
          for (let u of users) {
            u.avatar = environment.apiUrl.slice(0, -3) + u.avatar;
          }
          this.following.set(users);
          this.loading = false;
          this.applyFilter();
          this.cdr.detectChanges();
        },
        error: () => {
          this.loading = false;
        },
      });
    }
  }
}
