import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NavigationService } from '../../../services/navigation.service';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './not-found.html',
  styleUrls: ['./../error-pages.css'],
})
export class NotFoundComponent {
  constructor(
    private router: Router,
    private navigationService: NavigationService
  ) {}

  goHome(): void {
    this.router.navigate(['/home/feed']);
  }

  goBack(): void {
    void this.navigationService.navigateToLastValidUrl('/home/feed');
  }
}