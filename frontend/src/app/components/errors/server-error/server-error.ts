import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-server-error',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './server-error.html',
  styleUrls: ['./../error-pages.css'],
})
export class ServerErrorComponent {
  constructor(private router: Router) {}

  goHome(): void {
    this.router.navigate(['/home/feed']);
  }

  reload(): void {
    window.location.reload();
  }

  reportIssue(): void {
    // Implement issue reporting logic
    console.log('Reporting issue...');
  }

  getCurrentTime(): string {
    return new Date().toLocaleString();
  }
}