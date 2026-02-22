import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TimeAgoPipe } from '../../shared/pipe/time-ago.pipe';
import { AppDialogService } from '../../services/dialog.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PostService } from '../../services/post.service';
import { Post as PostModel, FeedResponse, Post } from '../../models/post.model';
import { environment } from '../../../environments/environments';

interface Category {
  id: number;
  name: string;
}



@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, RouterModule, TimeAgoPipe],
  templateUrl: './explore.html',
  styleUrls: ['./explore.css'],
})
export class ExploreComponent implements OnInit {
  // Data
  posts: PostModel[] = [];
  categories: Category[] = [];
  currentUser: any = null;

  // Filters
  activeFilter: string = 'all'; // all, trending, latest, popular
  selectedCategory: number | null = null;

  // Pagination
  currentPage: number = 0;
  pageSize: number = 10;
  hasMore: boolean = true;

  // State
  loading: boolean = true;
  activePostMenu: string | null = null;

  constructor(
    private dialog: AppDialogService,
    private snackBar: MatSnackBar,
    private postService: PostService
  ) {}

  ngOnInit() {
    this.loadCurrentUser();
    this.loadCategories();
    this.loadPosts();
  }

  loadCurrentUser() {
    // Get current user from auth service
    // this.authService.getCurrentUser().subscribe({
    //   next: (user) => {
    //     this.currentUser = user;
    //   }
    // });

    // Temporary mock data
    this.currentUser = {
      id: 1,
      username: 'current_user',
      firstname: 'Current',
      lastname: 'User',
    };
  }

  loadCategories() {
    // Load categories from service
    // this.categoryService.getCategories().subscribe({
    //   next: (categories) => {
    //     this.categories = categories;
    //   }
    // });

    // Temporary mock data
    this.categories = [
      { id: 1, name: 'Technology' },
      { id: 2, name: 'Education' },
      { id: 3, name: 'Design' },
      { id: 4, name: 'Programming' },
      { id: 5, name: 'Travel' },
      { id: 6, name: 'Food' },
      { id: 7, name: 'Fitness' },
      { id: 8, name: 'Music' },
    ];
  }

  loadPosts(append: boolean = false) {
    if (this.loading || !this.hasMore) return;
    this.loading = true;

    this.postService
      .getExplorePosts({
        page: this.currentPage,
        size: this.pageSize,
        filter: this.activeFilter,
        category: this.selectedCategory,
      })
      .subscribe({
        next: (data: FeedResponse) => {
          data.content.forEach((post) => {
            post.author.avatar = environment.apiUrl.slice(0, -3) + post.author.avatar;
            post.media.forEach((m) => {
              m.url = environment.apiUrl.slice(0, -3) + m.url;
            });
          });

          if (append) {
            this.posts = [...this.posts, ...data.content];
          } else {
            this.posts = data.content;
          }

          this.hasMore = !data.last;
          this.currentPage += 1;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading posts:', err);
          this.loading = false;
          if (err.status === 401) {
            // unauthorized
          } else if (err.status === 500 || err.status === 503) {
            // server error
          } else if (err.status === 429) {
            this.snackBar.open('Too many requests. Please try again later.', '', {
              duration: 3000,
              panelClass: ['error-snackbar'],
            });
          }
        },
      });
  }

  // Filter Methods
  setFilter(filter: string) {
    this.activeFilter = filter;
    this.currentPage = 0;
    this.hasMore = true;
    this.posts = [];
    this.loadPosts(false);
  }

  selectCategory(categoryId: number | null) {
    this.selectedCategory = categoryId;
    this.currentPage = 0;
    this.hasMore = true;
    this.posts = [];
    this.loadPosts(false);
  }

  // Pagination
  loadMore() {
    this.loadPosts(true);
  }

  // Post Actions
  togglePostMenu(postId: string) {
    this.activePostMenu = this.activePostMenu === postId ? null : postId;
  }

  toggleLike(post: Post) {
    // this.postService.toggleLike(post.id).subscribe({
    //   next: () => {
    //     post.isLiked = !post.isLiked;
    //     post.likesCount += post.isLiked ? 1 : -1;
    //   }
    // });

    post.isLiked = !post.isLiked;
    post.likesCount += post.isLiked ? 1 : -1;
  }

  editPost(post: Post) {
    console.log('Edit post:', post.id);
    this.activePostMenu = null;
    // Navigate to edit or open modal
  }

  deletePost(postId: string) {
    this.dialog.open({
      title: 'Delete Post',
      message: 'Are you sure you want to delete this post?',
      type: 'confirmation',
      confirmText: 'Delete',
      cancelText: 'Cancel'
    }).subscribe(confirmed => {
      if (!confirmed) return;

      // this.postService.deletePost(postId).subscribe({
      //   next: () => {
      //     this.posts = this.posts.filter(p => p.id !== postId);
      //   },
      //   error: (err) => {
      //     console.error('Error deleting post:', err);
      //   }
      // });

      this.posts = this.posts.filter((p) => p.id !== postId);
      this.activePostMenu = null;
      this.snackBar.open('Post deleted successfully!', '', {
        duration: 3000,
        panelClass: ['success-snackbar'],
      });
    });
  }

  sharePost(post: Post) {
    const postUrl = `${window.location.origin}/post/${post.id}`;

    if (navigator.share) {
      navigator
        .share({
          title: post.title || 'Check out this post',
          text: post.content.substring(0, 100) + '...',
          url: postUrl,
        })
        .catch((err) => console.log('Error sharing:', err));
    } else {
      navigator.clipboard.writeText(postUrl).then(() => {
        this.dialog.open({
          title: 'Link Copied',
          message: 'Link copied to clipboard!',
          type: 'confirmation',
          confirmText: 'OK'
        }).subscribe();
      });
    }
  }
}
