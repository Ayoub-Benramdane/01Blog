import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Navbar } from './shared/components/navbar/navbar';
import { filter } from 'rxjs/internal/operators/filter';
import { map } from 'rxjs/internal/operators/map';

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

   constructor(private router: Router, private activatedRoute: ActivatedRoute) {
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
        console.log("No hideNav data found, defaulting to show navbar", child?.snapshot.url, child?.snapshot.data, "ActivatedRoute:", this.activatedRoute, "Child:", child, "FirstChild:", this.activatedRoute.firstChild, "FirstChild's FirstChild:", this.activatedRoute.firstChild?.firstChild, this.showNav);
        return true;
      })
    ).subscribe(show => this.showNav = show);
  }
}