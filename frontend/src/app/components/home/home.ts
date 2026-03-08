import {
  ChangeDetectorRef,
  Component,
  OnInit,
  Signal,
  WritableSignal,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { PostService } from '../../services/post.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { User } from '../../models/user.model';
import { Post } from '../../models/post.model';
import { TimeAgoPipe } from '../../shared/pipe/time-ago.pipe';
import { CreatePost } from '../create-post/create-post';
import { environment } from '../../../environments/environments';
import { CommentService } from '../../services/comment.service';
import { AppDialogService } from '../../services/dialog.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CreatePost, CommonModule, RouterModule, FormsModule, TimeAgoPipe],
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
})
export class HomeComponent implements OnInit {
  errorMessage: string = '';
  currentUser!: Signal<User | null>;
  posts: WritableSignal<Post[]> = signal([]);
  selectedPostToEdit: Post | null = null;
  searchQuery: string = '';
  unreadCount: number = 0;
  showUserMenu: boolean = false;
  showNotifications: boolean = false;
  loading: boolean = false;
  creatingPost: boolean = false;
  notifications: any[] = [];
  // Pagination
  currentPage: number = 0;
  pageSize: number = 10;
  hasMore: boolean = true;
  activePostMenu: string | null = null;
  activeComments: string | null = null;
  showCreatePostModal: boolean = false;
  commentText: string = '';

  reportingPostId: string | null = null;
  reportReason: string = '';
  reportingLoading = false;
  selectedReason: string = '';
  customReason: string = '';

  reportReasons: string[] = [
    'Spam',
    'Inappropriate content',
    'Harassment',
    'Hate speech',
    'False information',
  ];

  constructor(
    private postService: PostService,
    private commentService: CommentService,
    private userService: UserService,
    public authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private dialog: AppDialogService,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    if (!localStorage.getItem('token')) {
      this.router.navigate(['/login']);
    }

    this.currentUser = this.userService.currentUser;
    this.loadPosts();
    this.loadNotifications();
  }

  onPostSaved(newPost: Post) {
    const apiBase = environment.apiUrl.substring(0, environment.apiUrl.length - 3);

    const preparedPost: Post = {
      ...newPost,
      author: {
        ...newPost.author,
        avatar: apiBase + newPost.author.avatar,
      },
      media: newPost.media.map((m) => ({
        ...m,
        url: apiBase + m.url,
      })),
    };

    this.creatingPost = true;
    this.showCreatePostModal = false;
    this.selectedPostToEdit = null;

    setTimeout(() => {
      this.posts.update((posts) => {
        const index = posts.findIndex((p) => p.id === preparedPost.id);

        this.creatingPost = false;
        if (index !== -1) {
          const updatedPosts = [...posts];

          updatedPosts[index] = preparedPost;
          return updatedPosts;
        }

        return [preparedPost, ...posts];
      });
    }, 1500);
  }

  trackByPostId(index: number, post: Post) {
    return post.id;
  }

  onSearch(): void {
    console.log('Searching for:', this.searchQuery);
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showUserMenu = false;
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
    this.showNotifications = false;
  }

  markAllAsRead(): void {
    this.notifications.forEach((notification) => (notification.isRead = true));
    this.unreadCount = 0;
  }

  bookmarkPost(postId: string): void {
    if (!postId) return;

    this.postService.bookmarkPost(postId).subscribe({
      next: () => {
        this.posts.update((posts) => {
          return posts.map((post) => {
            if (post.id === postId) {
              return { ...post, isBookmarked: !post.isBookmarked };
            }
            return post;
          });
        });
        this.snackBar.open(
          this.posts().find((p) => p.id === postId)?.isBookmarked
            ? 'Post bookmarked!'
            : 'Bookmark removed!',
          '',
          {
            duration: 2000,
            panelClass: ['success-snackbar'],
          },
        );
        this.cdr.detectChanges();
      },
    });

    console.log('Bookmark toggled');
  }

  handleNotificationClick(notification: any): void {
    console.log('Notification clicked:', notification);
    if (!notification.isRead) {
      notification.isRead = true;
      this.unreadCount--;
    }
  }

  openCreatePostModal(): void {
    this.showCreatePostModal = true;
    console.log('Opening create post modal');
  }

  closeCreatePostModal() {
    this.showCreatePostModal = false;
    this.selectedPostToEdit = null;
    console.log('Close create post modal');
  }

  togglePostMenu(postId: string): void {
    this.activePostMenu = this.activePostMenu === postId ? null : postId;
  }

  editPost(post: any): void {
    this.selectedPostToEdit = post;
    this.showCreatePostModal = true;
  }

  deletePost(postId: string): void {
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

        this.postService.deletePost(postId).subscribe({
          next: (response) => {
            if (response && typeof response === 'string' && response.includes('error')) {
              this.snackBar.open('Failed to delete post.', '', {
                duration: 3000,
                panelClass: ['error-snackbar'],
              });
            } else {
              this.snackBar.open('Post deleted successfully!', '', {
                duration: 3000,
                panelClass: ['success-snackbar'],
              });
              this.posts.update((posts) => posts.filter((p) => p.id !== postId));
              this.cdr.detectChanges();
            }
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
              this.snackBar.open(
                err.error?.message || 'Failed to delete post. Please try again.',
                '',
                {
                  duration: 3000,
                  panelClass: ['error-snackbar'],
                },
              );
            }
            this.cdr.detectChanges();
          },
        });
      });
  }

  toggleLike(post: any): void {
    if (!post) return;

    this.postService.likePost(post.id, this.currentUser()?.id || '').subscribe({
      next: () => {
        if (post) {
          post.isLiked = !post.isLiked;
          post.likesCount += post.isLiked ? 1 : -1;
          this.snackBar.open(post.isLiked ? 'Post liked!' : 'Post unliked!', '', {
            duration: 2000,
            panelClass: ['success-snackbar'],
          });
          this.cdr.detectChanges();
        }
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
          this.snackBar.open(err.error?.message || 'Failed to like post. Please try again.', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        }
        this.cdr.detectChanges();
      },
    });
  }

  toggleComments(postId: string): void {
    this.activeComments = this.activeComments === postId ? null : postId;
  }

  addComment(postId: string): void {
    if (!this.commentText.trim()) return;

    const post = this.posts().find((p) => p.id === postId);
    if (!post || !this.commentText.trim()) return;

    this.commentService
      .addComment(this.currentUser()?.id || '', post?.id || '', this.commentText)
      .subscribe({
        next: (comment) => {
          comment.author.avatar =
            environment.apiUrl.substring(0, environment.apiUrl.length - 3) + comment.author.avatar;
          if (post) {
            post.commentsCount++;
          }
          this.snackBar.open('Comment added!', '', {
            duration: 2000,
            panelClass: ['success-snackbar'],
          });
          this.commentText = '';
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.cdr.detectChanges();
          console.error('Error adding comment:', err);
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
            this.snackBar.open('Failed to add comment. Please try again.', '', {
              duration: 3000,
              panelClass: ['error-snackbar'],
            });
          }
          this.cdr.detectChanges();
        },
      });
  }

  loadMore(): void {
    this.loadPosts(true);
  }

  private loadNotifications(): void {
    this.notifications = [
      {
        id: '1',
        actor: {
          username: 'bob_brown',
          avatar: 'http://localhost:8080/avatars/5d81bb84-34c3-4fb8-9e1f-2c59baf9d32d.jpg',
        },
        type: 'NEW_LIKE',
        isRead: false,
        createdAt: new Date(Date.now() - 300000),
      },
    ];
    this.unreadCount = this.notifications.filter((n) => !n.isRead).length;
  }

  loadPosts(append: boolean = false): void {
    if (this.loading || !this.hasMore) return;
    this.loading = true;

    const lastPost = this.posts().length > 0 ? this.posts()[this.posts().length - 1] : null;
    const lastCreatedAt = lastPost ? lastPost.createdAt : null;

    setTimeout(() => {
      
      this.postService
      .getAllPosts(this.currentUser()?.username ?? '', lastCreatedAt || undefined, this.pageSize)
      .subscribe({
        next: (data) => {
            console.log("hada: ", this.hasMore, data);
            const posts = (data as any).content || data;

            for (let post of posts) {
              post.author.avatar =
                environment.apiUrl.substring(0, environment.apiUrl.length - 3) + post.author.avatar;
              for (let media of post.media) {
                media.url =
                  environment.apiUrl.substring(0, environment.apiUrl.length - 3) + media.url;
              }
            }

            if (append) {
              this.posts.update((old) => [...old, ...posts]);
            } else {
              this.posts.set(posts);
            }

            this.hasMore = !(data as any).last;
            this.currentPage += 1;
            this.loading = false;
            this.cdr.detectChanges();
          },
          error: (error) => {
            this.errorMessage = error.message || 'Failed to load posts';
            this.loading = false;
            this.cdr.detectChanges();
          },
        });
    }, 1000);
  }

  sharePost(postId: string): void {
    if (!postId) return;

    const postUrl = `${window.location.origin}/post/${postId}`;

    navigator.clipboard
      .writeText(postUrl)
      .then(() => {
        this.snackBar.open('Link copied to clipboard!', '', {
          duration: 2000,
          panelClass: ['success-snackbar'],
        });
      })
      .catch((err) => {
        this.snackBar.open('Failed to copy link to clipboard.', '', {
          duration: 3000,
          panelClass: ['error-snackbar'],
        });
      });

    this.activePostMenu = null;
  }

  goToPost(postId: string) {
    this.router.navigate(['/post', postId]);
  }

  openReportModal(postId: string) {
    this.reportingPostId = postId;
    this.reportReason = '';
  }

  closeReportModal() {
    this.reportingPostId = null;
    this.reportReason = '';
    this.reportingLoading = false;
  }

  confirmReport() {
    if (!this.canSubmit()) return;
    this.reportingLoading = true;

    const reason = this.selectedReason === 'OTHER' ? this.customReason : this.selectedReason;

    this.dialog
      .open({
        title: 'Report Post',
        message: 'Are you sure you want to report this post? Our team will review it shortly.',
        type: 'confirmation',
        confirmText: 'Report',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.postService.reportPost(this.reportingPostId!, reason).subscribe({
          next: () => {
            this.closeReportModal();
            this.snackBar.open(
              'Post reported. Thank you for helping us keep the community safe!',
              '',
              {
                duration: 3000,
                panelClass: ['success-snackbar'],
              },
            );
            this.cdr.detectChanges();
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
              this.snackBar.open(
                err.error?.message || 'Failed to report post. Please try again.',
                '',
                {
                  duration: 3000,
                  panelClass: ['error-snackbar'],
                },
              );
            }
          },
        });
      });
  }

  canSubmit(): boolean {
    if (!this.selectedReason) return false;

    if (this.selectedReason === 'OTHER') {
      return !!this.customReason.trim();
    }

    return true;
  }
}
