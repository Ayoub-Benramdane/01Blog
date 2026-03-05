import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PostService } from '../services/post.service';
import { catchError, map, of } from 'rxjs';

export const PostHasAuthorization: CanActivateFn = (route) => {
  const postService = inject(PostService);
  const router = inject(Router);

  const id = route.paramMap.get('id');

  if (!id) {
    return of(router.createUrlTree(['/not-found']));
  }

  return postService.getPostById(id).pipe(
    map(() => true),
    catchError((err) => {
      switch (err.status) {
        case 404:
          return of(router.createUrlTree(['/not-found']));

        case 403:
          return of(
            router.createUrlTree(['/required-follow'], {
              queryParams: {
                author: err.error?.author || '',
                name: err.error?.name || '',
                postId: id,
              },
            }),
          );

        default:
          return of(router.createUrlTree(['/server-error']));
      }
    }),
  );
};