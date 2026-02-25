import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-follow-required',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './required-follow.html',
  styleUrls: ['./../error-pages.css'],
})
export class FollowRequiredComponent implements OnInit {
  authorUsername: string = '';
  postId: string = '';
  authorId: string = '';
  isFollowing: boolean = false;
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    console.log("parms: ", this.route.snapshot.queryParams);
    
    // Get query params
    this.route.queryParams.subscribe((params) => {
      this.authorUsername = params['name'] || '';
      this.postId = params['postId'] || '';
      this.authorId = params['author'] || '';
    });
  }

  followAndRedirect(): void {
    if (!this.authorUsername) {
      this.goBack();
      return;
    }

    this.isLoading = true;

    this.userService.followUser(this.authorId).subscribe({
      next: () => {
        this.isFollowing = true;
        this.isLoading = false;
        
        // Redirect back to the post after a brief delay
        setTimeout(() => {
          if (this.postId) {
            this.router.navigate(['/post', this.postId]);
          } else {
            this.router.navigate(['/profile', this.authorUsername]);
          }
        }, 800);
      },
      error: (error) => {
        console.error('Error following user:', error);
        this.isLoading = false;
      },
    });
  }

  viewProfile(): void {
    if (this.authorUsername) {
      this.router.navigate(['/profile', this.authorUsername]);
    } else {
      this.goBack();
    }
  }

  goBack(): void {
    window.history.back();
  }

  goHome(): void {
    this.router.navigate(['/home/feed']);
  }
}