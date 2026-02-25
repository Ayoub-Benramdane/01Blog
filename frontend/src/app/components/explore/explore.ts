import {
  ChangeDetectorRef,
  Component,
  OnInit,
  Signal,
  signal,
  WritableSignal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { TimeAgoPipe } from '../../shared/pipe/time-ago.pipe';
import { AppDialogService } from '../../services/dialog.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PostService } from '../../services/post.service';
import { Post as PostModel, FeedResponse, Post } from '../../models/post.model';
import { environment } from '../../../environments/environments';
import { CategoryService } from '../../services/category.service';
import { User } from '../../models/user.model';
import { UserService } from '../../services/user.service';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, RouterModule, TimeAgoPipe],
  templateUrl: './explore.html',
  styleUrls: ['./explore.css'],
})
export class ExploreComponent implements OnInit {
  // Data
  posts: WritableSignal<Post[]> = signal([]);
  categories: WritableSignal<Category[]> = signal([]);
  currentUser!: Signal<User | null>;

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
    private router: Router,
    private dialog: AppDialogService,
    private snackBar: MatSnackBar,
    private postService: PostService,
    private userService: UserService,
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.currentUser = this.userService.currentUser;
    this.loadCategories();
    this.loadPosts();
  }

  loadCategories() {
    this.categoryService.getTopCategories().subscribe({
      next: (categories) => {
        console.log(categories);
        
        this.categories.set(categories);
        this.cdr.detectChanges();
      },
    });
    this.loading = false;
  }

  loadPosts(append: boolean = false) {
    if (this.loading || !this.hasMore) return;
    this.loading = true;

    const lastPost = this.posts().length > 0 ? this.posts()[this.posts().length - 1] : null;
    const lastCreatedAt = lastPost ? lastPost.createdAt : null;

    this.postService
      .getExplorePosts({
        lastCreatedAt: lastCreatedAt || undefined,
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
            this.posts.update((old) => [...old, ...data.content]);
          } else {
            this.posts.set(data.content);
          }
          this.hasMore = !data.last;
          this.currentPage += 1;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error loading posts:', err);
          this.loading = false;
          // Error handling is done by ErrorHandlerInterceptor
        },
      });
  }

  trackByPostId(index: number, post: Post) {
    return post.id;
  }

  goToPost(postId: string) {
    this.router.navigate(['/post', postId]);
  }

  // Filter Methods
  setFilter(filter: string) {
    this.activeFilter = filter;
    this.currentPage = 0;
    this.hasMore = true;
    this.posts = signal([]);
    this.loadPosts(false);
  }

  selectCategory(categoryId: number | null) {
    this.selectedCategory = categoryId;
    this.currentPage = 0;
    this.hasMore = true;
    this.posts = signal([]);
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

  editPost(post: Post) {
    console.log('Edit post:', post.id);
    this.activePostMenu = null;
    // Navigate to edit or open modal
  }
}
