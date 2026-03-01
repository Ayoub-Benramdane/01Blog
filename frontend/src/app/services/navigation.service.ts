import { DestroyRef, Injectable, inject } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private _lastValidUrl = '/home/feed';
  private validUrl = '/home/feed';
  get lastValidUrl(): string {
    return this._lastValidUrl;
  }

  constructor() {
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
      if (event instanceof NavigationEnd) {
        console.log(this.lastValidUrl, this.validUrl);
        
        if (event.urlAfterRedirects !== '/not-found') {
          this.validUrl = event.urlAfterRedirects;
        }
      }

      if (event instanceof NavigationCancel || event instanceof NavigationError) {
        this._lastValidUrl = this.validUrl;
      }
    });
  }

  navigateToLastValidUrl(fallback = '/home/feed') {
    return this.router.navigateByUrl(this._lastValidUrl || fallback);
  }
}
