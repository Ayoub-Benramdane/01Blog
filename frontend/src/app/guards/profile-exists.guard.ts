import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserService } from '../services/user.service';
import { catchError, map, of } from 'rxjs';

export const ProfileExistsGuard: CanActivateFn = (route) => {
  const userService = inject(UserService);
  const router = inject(Router);

  const username = route.paramMap.get('username');

  if (!username) {
    return router.createUrlTree(['/not-found']);
  }

  if (username.trim() === 'me') {
    return true;
  }

  return userService.getUserByUsername(username).pipe(
    map((user) => {
      if (user.status === 'DELETED') {
        return router.createUrlTree(['/not-found']);
      }
      return true;
    }),
    catchError(() => of(router.createUrlTree(['/not-found']))),
  );
};