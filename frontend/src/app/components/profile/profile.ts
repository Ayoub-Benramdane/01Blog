import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  signal,
  ViewChild,
  WritableSignal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { User } from '../../models/user.model';
import { Post } from '../../models/post.model';
import { Media } from '../../models/media.model';
import { TimeAgoPipe } from '../../shared/pipe/time-ago.pipe';
import { UserService } from '../../services/user.service';
import { PostService } from '../../services/post.service';
import { environment } from '../../../environments/environments';
import { AppDialogService } from '../../services/dialog.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FollowersComponent } from '../followers/followers';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, TimeAgoPipe, FollowersComponent],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css'],
})
export class ProfileComponent implements OnInit {
  // Signals
  user: WritableSignal<User | null> = signal(null);
  userPosts: WritableSignal<Post[]> = signal([]);
  likedPosts: WritableSignal<Post[]> = signal([]);
  bookmarkedPosts: WritableSignal<Post[]> = signal([]);

  // Arrays
  userMedia: Media[] = [];

  // State
  avatarChange: boolean = false;
  coverChange: boolean = false;
  avatarPreview: string | null = null;
  coverPreview: string | null = null;
  profileLoading: boolean = true;
  postsLoading: boolean = false;
  hasMore: boolean = false;
  currentPage: number = 0;
  pageSize: number = 10;
  isOwnProfile: boolean = false;
  isFollowing: boolean = false;
  activeTab: string = 'posts';
  showMoreMenu: boolean = false;

  @ViewChild('profileContent') profileContent!: ElementRef<HTMLElement>;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private postService: PostService,
    private cdr: ChangeDetectorRef,
    private dialog: AppDialogService,
    private snackBar: MatSnackBar,
  ) {}

  showFollowersModal = false;
  showFollowingModal = false;
  followersActiveTab: 'followers' | 'following' = 'followers';
  followingActiveTab: 'followers' | 'following' = 'following';

  ngOnInit() {
    if (!localStorage.getItem('token')) {
      this.router.navigate(['/login']);
    }

    this.route.params.subscribe((params) => {
      const username = params['username'];
      if (username && username.trim() === 'me') {
        const currentUsername = localStorage.getItem('username');
        if (currentUsername) {
          this.loadProfile(currentUsername);
        } else {
          this.router.navigate(['/login']);
        }
      } else {
        this.loadProfile(username);
      }
    });
  }

  // Load profile by username
  loadProfile(username: string) {
    this.profileLoading = true;
    this.userService.getUserByUsername(username).subscribe({
      next: (user) => {
        console.log('User', user);

        user.avatar = environment.apiUrl.slice(0, -3) + user.avatar;
        user.cover = environment.apiUrl.slice(0, -3) + user.cover;
        this.user.set(user);

        this.isOwnProfile = localStorage.getItem('username') === user.username;

        if (!this.isOwnProfile) {
          this.isFollowing = user.following;
        }
        this.profileLoading = false;
        this.loadUserPosts(user);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading profile:', err);
        this.profileLoading = false;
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

  // Load posts of this user
  loadUserPosts(user: User, append: boolean = false) {
    if (!user?.id || this.postsLoading || (append && !this.hasMore)) return;
    this.postsLoading = true;

    // Save scroll position before loading if appending
    const scrollPosition = append ? window.pageYOffset || document.documentElement.scrollTop : 0;
    const lastPost =
      this.userPosts().length > 0 ? this.userPosts()[this.userPosts().length - 1] : null;
    const lastCreatedAt = lastPost ? lastPost.createdAt : null;

    this.postService.getUserPosts(user.id, lastCreatedAt || undefined, this.pageSize).subscribe({
      next: (response) => {
        setTimeout(() => {
          // Fix media URLs
          response.content.forEach((post) => {
            post.author.avatar = environment.apiUrl.slice(0, -3) + post.author.avatar;
            post.media.forEach((media) => {
              media.url = environment.apiUrl.slice(0, -3) + media.url;
            });
          });

          if (append) {
            this.userPosts.update((old) => [...old, ...response.content]);
          } else {
            this.userPosts.set(response.content);
          }
          this.extractMediaFromPosts();
          this.hasMore = !response.last;
          this.postsLoading = false;
          this.currentPage += 1;
          this.cdr.detectChanges();

          // Restore scroll position after change detection if appending
          if (append && scrollPosition > 0) {
            setTimeout(() => {
              window.scrollTo(0, scrollPosition);
            }, 0);
          }
        }, 500);
      },
      error: (err) => {
        console.error('Error loading posts:', err);
        if (err.status === 401) {
          this.router.navigate(['/unauthorized']);
        } else if (err.status === 500 || err.status === 503) {
          this.router.navigate(['/server-error']);
        } else if (err.status === 429) {
          this.snackBar.open('Too many requests. Please try again later.', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        } else if (err.status === 403) {
          this.isFollowing = false;
          this.postsLoading = false;
        } else {
          this.router.navigate(['/not-found']);
        }
        this.cdr.detectChanges();
      },
    });
  }

  // Extract media for media tab
  extractMediaFromPosts() {
    this.userMedia = [];
    this.userPosts().forEach((post) => {
      if (post.media && post.media.length > 0) {
        this.userMedia.push(...post.media);
      }
    });
  }

  // Load liked posts
  loadLikedPosts(user: User, append: boolean = false) {
    if (!user?.id || this.postsLoading || (append && !this.hasMore)) return;
    this.postsLoading = true;

    // Save scroll position before loading if appending
    const scrollPosition = append ? window.pageYOffset || document.documentElement.scrollTop : 0;
    const lastPost =
      this.likedPosts().length > 0 ? this.likedPosts()[this.likedPosts().length - 1] : null;
    const lastCreatedAt = lastPost ? lastPost.createdAt : null;

    this.postService.getLikedPosts(user.id, lastCreatedAt || undefined, this.pageSize).subscribe({
      next: (response) => {
        setTimeout(() => {
          // Fix media URLs
          response.content.forEach((post) => {
            post.author.avatar = environment.apiUrl.slice(0, -3) + post.author.avatar;
            post.media.forEach((media) => {
              media.url = environment.apiUrl.slice(0, -3) + media.url;
            });
          });

          if (append) {
            this.likedPosts.update((old) => [...old, ...response.content]);
          } else {
            this.likedPosts.set(response.content);
          }
          this.hasMore = !response.last;
          this.postsLoading = false;
          this.currentPage += 1;
          this.cdr.detectChanges();

          // Restore scroll position after change detection if appending
          if (append && scrollPosition > 0) {
            setTimeout(() => {
              window.scrollTo(0, scrollPosition);
            }, 0);
          }
        }, 500);
      },
      error: (err) => {
        console.error('Error loading liked posts:', err);
        if (err.status === 401) {
          this.router.navigate(['/unauthorized']);
        } else if (err.status === 500 || err.status === 503) {
          this.router.navigate(['/server-error']);
        } else if (err.status === 429) {
          this.snackBar.open('Too many requests. Please try again later.', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        } else if (err.status === 403) {
          this.isFollowing = false;
          this.postsLoading = false;
        } else {
          this.router.navigate(['/not-found']);
        }
        this.cdr.detectChanges();
      },
    });
  }

  // Load bookmarked posts
  loadBookmarksPosts(user: User, append: boolean = false) {
    if (!user?.id || this.postsLoading || (append && !this.hasMore)) return;
    this.postsLoading = true;

    // Save scroll position before loading if appending
    const scrollPosition = append ? window.pageYOffset || document.documentElement.scrollTop : 0;
    const lastPost =
      this.bookmarkedPosts().length > 0
        ? this.bookmarkedPosts()[this.bookmarkedPosts().length - 1]
        : null;
    const lastCreatedAt = lastPost ? lastPost.createdAt : null;

    this.postService
      .getBookmarkedPosts(user.id, lastCreatedAt || undefined, this.pageSize)
      .subscribe({
        next: (response) => {
          setTimeout(() => {
            // Fix media URLs
            response.content.forEach((post) => {
              post.author.avatar = environment.apiUrl.slice(0, -3) + post.author.avatar;
              post.media.forEach((media) => {
                media.url = environment.apiUrl.slice(0, -3) + media.url;
              });
            });
            console.log('response', response);

            if (append) {
              this.bookmarkedPosts.update((old) => [...old, ...response.content]);
            } else {
              this.bookmarkedPosts.set(response.content);
            }
            this.hasMore = !response.last;
            this.postsLoading = false;
            this.currentPage += 1;
            this.cdr.detectChanges();

            // Restore scroll position after change detection if appending
            if (append && scrollPosition > 0) {
              setTimeout(() => {
                window.scrollTo(0, scrollPosition);
              }, 0);
            }
          }, 500);
        },
        error: (err) => {
          console.error('Error loading bookmarked posts:', err);
          if (err.status === 401) {
            this.router.navigate(['/unauthorized']);
          } else if (err.status === 500 || err.status === 503) {
            this.router.navigate(['/server-error']);
          } else if (err.status === 429) {
            this.snackBar.open('Too many requests. Please try again later.', '', {
              duration: 3000,
              panelClass: ['error-snackbar'],
            });
          } else if (err.status === 403) {
            this.isFollowing = false;
            this.postsLoading = false;
          } else {
            this.router.navigate(['/not-found']);
          }
          this.cdr.detectChanges();
        },
      });
  }

  // Tab switching
  switchTab(tab: string) {
    this.activeTab = tab;
    if (tab === 'posts') {
      // reset pagination when switching to posts tab
      this.currentPage = 0;
      this.userPosts.set([]);
      if (this.user()) this.loadUserPosts(this.user()!, false);
    } else if (tab === 'media' && this.userMedia.length === 0) {
      this.extractMediaFromPosts();
    } else if (tab === 'likes' && this.likedPosts().length === 0) {
      this.loadLikedPosts(this.user()!, false);
    } else if (tab === 'bookmarks' && this.bookmarkedPosts().length === 0) {
      this.loadBookmarksPosts(this.user()!, false);
    }
  }

  // Load more handler for UI button
  loadMore(activeTab: string) {
    const user = this.user();
    if (user) {
      if (activeTab === 'posts') {
        this.loadUserPosts(user, true);
      } else if (activeTab === 'likes') {
        this.loadLikedPosts(user, true);
      } else if (activeTab === 'bookmarks') {
        this.loadBookmarksPosts(user, true);
      }
    }
  }

  // Follow/unfollow user
  followUser() {
    const u = this.user();
    if (!u) return;

    this.userService.followUser(u.id).subscribe({
      next: () => {
        this.isFollowing = true;

        this.snackBar.open(`Now following ${u.firstname}!`, '', {
          duration: 3000,
          panelClass: ['success-snackbar'],
        });

        // ✅ Reset pagination
        this.currentPage = 0;
        this.hasMore = true;
        this.userPosts.set([]);

        this.loadUserPosts(u);

        this.user.update((user) => {
          user!.followersCount += 1;
          return user;
        });
      },
      error: (err) => {
        if (err.status === 401) {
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
              message: err.error?.message || 'Failed to follow user. Please try again.',
              type: 'confirmation',
              confirmText: 'OK',
            })
            .subscribe();
        }
        this.cdr.detectChanges();
      },
    });
  }

  unfollowUser() {
    const u = this.user();
    if (!u) return;

    this.dialog
      .open({
        title: 'Unfollow User',
        message: `Are you sure you want to unfollow ${u.firstname}?`,
        type: 'confirmation',
        confirmText: 'Unfollow',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.userService.unfollowUser(u.id).subscribe({
          next: () => {
            this.isFollowing = false;
            this.snackBar.open(`Unfollowed ${u.firstname}`, '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            this.userPosts.set([]);
            this.user.update((user) => {
              user!.followersCount -= 1;
              this.cdr.detectChanges();
              return user;
            });
          },
          error: (err) => {
            if (err.status === 401) {
              this.router.navigate(['/unauthorized']);
            } else if (err.status === 500 || err.status === 503) {
              this.router.navigate(['/server-error']);
            } else if (err.status === 429) {
              this.snackBar.open('Too many requests. Please try again later.', '', {
                duration: 3000,
                panelClass: ['error-snackbar'],
              });
            } else if (err.status === 404) {
              this.router.navigate(['/not-found']);
            } else {
              this.dialog
                .open({
                  title: 'Error',
                  message: err.error?.message || 'Failed to unfollow user. Please try again.',
                  type: 'confirmation',
                  confirmText: 'OK',
                })
                .subscribe();
            }
            this.cdr.detectChanges();
          },
        });
      });
  }

  // Profile actions
  openEditProfileModal() {
    console.log('Edit profile');
  }
  onAvatarSelected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.avatarChange = true;

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.avatarPreview = e.target.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
      this.saveImageChanges(true, file);
    }
  }
  onCoverSelected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.coverChange = true; // similar to avatarChange

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.coverPreview = e.target.result; // update preview
        this.cdr.detectChanges(); // trigger change detection
      };
      reader.readAsDataURL(file);

      this.saveImageChanges(false, file);
    }
  }

  saveImageChanges(avatar: boolean, file: File | null) {
    const formData = new FormData();
    formData.append('id', this.user()!.id);
    formData.append('username', this.user()!.username);
    formData.append('firstname', this.user()!.firstname);
    formData.append('lastname', this.user()!.lastname);

    if (avatar) {
      formData.append('avatar', file!);
    } else {
      formData.append('cover', file!);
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
            this.snackBar.open(avatar ? 'Avatar updated successfully!' : 'Cover updated successfully!', '', {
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

  openFollowersModal(): void {
    this.followersActiveTab = 'followers';
    console.log('5555555555555');

    this.showFollowersModal = true;
  }

  openFollowingModal(): void {
    this.followingActiveTab = 'following';
    this.showFollowingModal = true;
  }

  closeFollowersModal(): void {
    this.showFollowersModal = false;
  }

  closeFollowingModal(): void {
    this.showFollowingModal = false;
  }

  onFollowersTabChanged(tab: 'followers' | 'following'): void {
    this.followersActiveTab = tab;
  }

  onFollowingTabChanged(tab: 'followers' | 'following'): void {
    this.followingActiveTab = tab;
  }
  openMediaModal(media: Media) {
    console.log('Open media modal', media);
  }

  // More menu
  toggleMoreMenu() {
    this.showMoreMenu = !this.showMoreMenu;
  }
  reportUser() {
    console.log('Report user:', this.user()?.username);
    this.showMoreMenu = false;
  }
  shareProfile() {
    const u = this.user();
    if (!u) return;

    const profileUrl = `${window.location.origin}/profile/${u.username}`;
    if (navigator.share) {
      navigator
        .share({
          title: `${u.firstname} ${u.lastname} (@${u.username})`,
          text: `Check out ${u.firstname}'s profile!`,
          url: profileUrl,
        })
        .catch((err) => console.log('Error sharing:', err));
    } else {
      navigator.clipboard.writeText(profileUrl).then(() => {
        this.dialog
          .open({
            title: 'Link Copied',
            message: 'Profile link copied!',
            type: 'confirmation',
            confirmText: 'OK',
          })
          .subscribe();
      });
    }
    this.showMoreMenu = false;
  }

  showPostsTab() {
    this.switchTab('posts');
  }

  // Navigation
  goToPost(postId: string) {
    this.router.navigate(['/post', postId]);
  }

  trackByPostId(index: number, post: Post) {
    return post.id;
  }
}
