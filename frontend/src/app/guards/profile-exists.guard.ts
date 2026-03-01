import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserService } from '../services/user.service';
import { catchError, map, of } from 'rxjs';

export const ProfileExistsGuard: CanActivateFn = (route) => {
  const userService = inject(UserService);
  const router = inject(Router);

  const username = route.paramMap.get('username');

  if (!username) {
    router.navigate(['/not-found'], { replaceUrl: true });
    return false;
  }

  // Handle 'me' case - always allow
  if (username.trim() === 'me') {
    return true;
  }

  return userService.getUserByUsername(username).pipe(
    map((user) => {
        console.log(user);
        
      // Check if user is banned or deleted
      if (user.status === 'BANNED' || user.status === 'DELETED') {
        router.navigate(['/not-found'], { replaceUrl: true });
        return false;
      }
      return true;
    }),
    catchError(() => {
      // Profile does not exist or error occurred
      router.navigate(['/not-found'], { replaceUrl: true });
      return of(false);
    })
  );
};
