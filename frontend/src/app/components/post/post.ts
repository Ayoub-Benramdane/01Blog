import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  Signal,
  signal,
  WritableSignal,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Location } from '@angular/common';
import { User } from '../../models/user.model';
import { Post } from '../../models/post.model';
import { CreatePost } from '../create-post/create-post';
import { Comment } from '../../models/comment.model';
import { UserService } from '../../services/user.service';
import { TimeAgoPipe } from '../../shared/pipe/time-ago.pipe';
import { PostService } from '../../services/post.service';
import { CommentService } from '../../services/comment.service';
import { environment } from '../../../environments/environments';
import { AppDialogService } from '../../services/dialog.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-post',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, TimeAgoPipe, CreatePost],
  templateUrl: './post.html',
  styleUrls: ['./post.css'],
})
export class PostComponent implements OnInit {
  @ViewChild('commentInput') commentInput!: ElementRef<HTMLTextAreaElement>;

  // Data
  post: WritableSignal<Post> = signal(null as any);
  currentUser!: Signal<User | null>;
  comments: Comment[] = [];
  relatedPosts: Post[] = [];

  // State
  loading: boolean = true;
  isAuthor: boolean = false;
  showPostMenu: boolean = false;
  showCreatePostModal: boolean = false;
  selectedPostToEdit: Post | null = null;

  // Comment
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
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private userService: UserService,
    private snackBar: MatSnackBar,
    private postService: PostService,
    private commentService: CommentService,
    private cdr: ChangeDetectorRef,
    private dialog: AppDialogService,
  ) {}

  ngOnInit() {
    this.currentUser = this.userService.currentUser;

    // Get post ID from route
    this.route.params.subscribe((params) => {
      const postId = params['id'];
      this.loadPost(postId);
    });
  }

  loadPost(postId: string) {
    this.loading = true;

    // Load post from service
    this.postService.getPostById(postId).subscribe({
      next: (post) => {
        this.post.set(post);

        post.author.avatar =
          environment.apiUrl.substring(0, environment.apiUrl.length - 3) + post.author.avatar;
        for (let media of post.media) {
          media.url = environment.apiUrl.substring(0, environment.apiUrl.length - 3) + media.url;
        }
        post.viewsCount = Math.floor(Math.random() * 100) + 1;
        this.isAuthor = this.currentUser()?.id === post.author.id;
        this.loadComments();
        this.loadRelatedPosts();
        this.cdr.detectChanges();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 404) {
          this.router.navigate(['/not-found']);
        } else if (err.status === 403) {
          this.router.navigate(['/required-follow'], {
            queryParams: {
              author: err.error?.author || '',
              name: err.error?.name || '',
              postId: this.route.snapshot.params['id'],
            },
          });
        } else if (err.status === 401) {
          this.router.navigate(['/unauthorized']);
        } else if (err.status === 500 || err.status === 503) {
          this.router.navigate(['/server-error']);
        } else if (err.status === 429) {
          this.snackBar.open('Too many requests. Please try again later.', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        }
        this.cdr.detectChanges();
      },
    });
  }

  onPostSaved(newPost: Post) {
    const apiBase = environment.apiUrl.substring(0, environment.apiUrl.length - 3);

    newPost.author.avatar = apiBase + newPost.author.avatar;
    newPost.media = newPost.media.map((m) => ({
      ...m,
      url: apiBase + m.url,
    }));
    this.post.set(newPost);
    this.loading = true;

    setTimeout(() => {
      this.loading = false;
      this.cdr.detectChanges();
    }, 500);
    this.showCreatePostModal = false;
    this.selectedPostToEdit = null;
  }

  closeCreatePostModal() {
    this.showCreatePostModal = false;
    this.selectedPostToEdit = null;
    console.log('Close create post modal');
  }

  loadComments() {
    if (!this.post()) return;

    this.commentService.getComments(this.post().id).subscribe({
      next: (comments) => {
        for (let comment of comments) {
          comment.author.avatar =
            environment.apiUrl.substring(0, environment.apiUrl.length - 3) + comment.author.avatar;
        }
        this.comments = comments;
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
          this.dialog
            .open({
              title: 'Error',
              message: err.error?.message || 'Failed to load comments.',
              type: 'confirmation',
              confirmText: 'OK',
            })
            .subscribe();
        }
        this.cdr.detectChanges();
      },
    });
  }

  loadRelatedPosts() {
    if (!this.post()) return;
    // Load related posts from service
    // this.postService.getRelatedPosts(this.post.id, this.post.author.id).subscribe({
    //   next: (posts) => {
    //     this.relatedPosts = posts;
    //   }
    // });

    // Temporary mock data
    this.relatedPosts = [];
    this.cdr.detectChanges();
  }

  // Post Actions
  togglePostMenu() {
    this.showPostMenu = !this.showPostMenu;
  }

  toggleLike() {
    if (!this.post()) return;

    if (this.post().author.status === 'BANNED') {
      this.snackBar.open('You cannot ' + (this.post().isLiked ? 'unlike' : 'like') + ' this post because the author is banned.', '', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
      return;
    }

    this.postService.likePost(this.post().id, this.currentUser()?.id || '').subscribe({
      next: () => {
        if (this.post) {
          this.post().isLiked = !this.post().isLiked;
          this.post().likesCount += this.post().isLiked ? 1 : -1;
          this.snackBar.open(this.post().isLiked ? 'Post liked!' : 'Post unliked!', '', {
            duration: 2000,
            panelClass: ['success-snackbar'],
          });
          this.cdr.detectChanges();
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
          this.snackBar.open(err.error?.message || 'Failed to like post. Please try again.', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
          this.cdr.detectChanges();
        }
      },
    });
  }

  editPost(post: any): void {
    this.selectedPostToEdit = post;
    this.showCreatePostModal = true;
  }

  deletePost() {
    if (!this.post()) return;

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

        this.postService.deletePost(this.post().id).subscribe({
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
              this.router.navigate(['/home/feed']);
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
              this.snackBar.open(err.error?.message || 'Failed to delete post. Please try again.', '', {
                duration: 3000,
                panelClass: ['error-snackbar'],
              });
            }
            this.cdr.detectChanges();
          },
        });
      });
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

  copyLink() {
    if (!this.post()) return;

    const postUrl = `${window.location.origin}/post/${this.post().id}`;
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

    this.showPostMenu = false;
  }

  sharePost() {
    if (!this.post()) return;

    const postUrl = `${window.location.origin}/post/${this.post().id}`;

    if (navigator.share) {
      navigator
        .share({
          title: this.post().title || 'Check out this post',
          text: this.post().content.substring(0, 100) + '...',
          url: postUrl,
        })
        .catch((err) => console.log('Error sharing:', err));
    } else {
      this.copyLink();
    }
  }

  bookmarkPost() {
    if (!this.post()) return;
    const postId = this.post().id;

    this.postService.bookmarkPost(postId).subscribe({
      next: () => {
        this.post().isBookmarked = !this.post().isBookmarked;
        this.snackBar.open(this.post().isBookmarked ? 'Post bookmarked!' : 'Bookmark removed!', '', {
          duration: 2000,
          panelClass: ['success-snackbar'],
        });
        this.cdr.detectChanges();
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
          this.snackBar.open(err.error?.message || 'Failed to bookmark post.', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        }
        this.cdr.detectChanges();
      },
    });

    console.log('Bookmark toggled');
  }

  showLikesModal() {
    console.log('Show likes modal');
    // Open modal to show who liked the post
  }

  openMediaViewer(url: string, type: string) {
    console.log('Open media viewer:', url, type);
    // Open fullscreen media viewer/lightbox
  }

  // Comment Actions
  focusCommentInput() {
    if (this.post()?.author.status === 'BANNED') {
      this.snackBar.open('You cannot comment on this post because the author is banned.', '', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
      return;
    }

    setTimeout(() => {
      this.commentInput?.nativeElement.focus();
    }, 100);
  }

  autoResizeTextarea(event: any) {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }

  onCommentKeyDown(event: Event) {
    const keyboardEvent = event as KeyboardEvent;

    if (keyboardEvent.key === 'Enter' && !keyboardEvent.shiftKey) {
      keyboardEvent.preventDefault();
      this.addComment();
    }
  }

  addComment() {
    if (!this.post || !this.commentText.trim()) return;
    if (this.post()?.author.status === 'BANNED') {
      this.snackBar.open('You cannot comment on this post because the author is banned.', '', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
      return;
    }
    this.commentService
      .addComment(this.currentUser()?.id || '', this.post()?.id || '', this.commentText)
      .subscribe({
        next: (comment) => {
          comment.author.avatar =
            environment.apiUrl.substring(0, environment.apiUrl.length - 3) + comment.author.avatar;
          this.comments.unshift(comment);
          if (this.post()) {
            this.post().commentsCount++;
          }
          this.snackBar.open('Comment added!', '', {
            duration: 2000,
            panelClass: ['success-snackbar'],
          });
          this.commentText = '';
          this.cdr.detectChanges();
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
            this.snackBar.open(err.error?.message || 'Failed to add comment. Please try again.', '', {
              duration: 3000,
              panelClass: ['error-snackbar'],
            });
          }
          this.cdr.detectChanges();
        },
      });

    // Reset textarea height
    if (this.commentInput) {
      this.commentInput.nativeElement.style.height = 'auto';
    }
  }

  likeComment(comment: Comment) {
    // this.commentService.toggleLikeComment(comment.id).subscribe({
    //   next: () => {
    //     comment.isLiked = !comment.isLiked;
    //     comment.likesCount = (comment.likesCount || 0) + (comment.isLiked ? 1 : -1);
    //   }
    // });

    comment.isLiked = !comment.isLiked;
    comment.likesCount = (comment.likesCount || 0) + (comment.isLiked ? 1 : -1);
    this.cdr.detectChanges();
  }

  replyToComment(comment: Comment) {
    console.log('Reply to comment:', comment.id);
    // Implement reply functionality
    this.commentText = `@${comment.author.username} `;
    this.focusCommentInput();
  }

  deleteComment(comment: Comment) {
    this.dialog
      .open({
        title: 'Delete Comment',
        message: 'Are you sure you want to delete this comment?',
        type: 'confirmation',
        confirmText: 'Delete',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.commentService.deleteComment(comment.id).subscribe({
          next: () => {
            const index = this.comments.indexOf(comment);
            if (index > -1) {
              this.comments.splice(index, 1);
              if (this.post) {
                this.post().commentsCount--;
              }
              this.snackBar.open('Comment deleted!', '', {
                duration: 2000,
                panelClass: ['success-snackbar'],
              });
            }
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error deleting comment:', err);
            this.snackBar.open('Failed to delete comment. Please try again.', '', {
              duration: 3000,
              panelClass: ['error-snackbar'],
            });
            this.cdr.detectChanges();
          }
        });
      });
  }

  // Navigation
  goBack() {
    this.location.back();
  }
}
