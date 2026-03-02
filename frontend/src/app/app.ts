import { Component, DestroyRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Navbar } from './shared/components/navbar/navbar';
import { filter, map } from 'rxjs/operators';
import { NavigationService } from './services/navigation.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, Navbar],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  protected readonly title = signal('blog');

  showNav = true;

  private readonly destroyRef: DestroyRef;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    navigationService: NavigationService,
    destroyRef: DestroyRef
  ) {
    this.destroyRef = destroyRef;
    
    void navigationService;

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => {
        let child = this.activatedRoute.firstChild;
        while (child?.firstChild) {
          child = child.firstChild;
        }
        if (child?.snapshot.data['hideNav'] !== undefined) {
          return !child.snapshot.data['hideNav'];
        }
        return true;
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(show => this.showNav = show);
  }
}