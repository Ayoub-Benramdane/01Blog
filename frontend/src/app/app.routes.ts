import { Routes } from '@angular/router';

import { RegisterComponent } from './components/register/register';
import { LoginComponent } from './components/login/login';
import { HomeComponent } from './components/home/home';
import { CreatePost } from './components/create-post/create-post';
import { ProfileComponent } from './components/profile/profile';
import { PostComponent } from './components/post/post';
import { ExploreComponent } from './components/explore/explore';
import { AdminComponent } from './components/admin/admin';
import { SettingsComponent } from './components/settings/settings';

import { UnauthorizedComponent } from './components/errors/unauthorized/unauthorized';
import { NotFoundComponent } from './components/errors/not-found/not-found';
import { ServerErrorComponent } from './components/errors/server-error/server-error';
import { FollowRequiredComponent } from './components/errors/required-follow/required-follow';

import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { ProfileExistsGuard } from './guards/profile-exists.guard';
import { PostHasAuthorization } from './guards/post-has-authorization.guard';

export const routes: Routes = [
  // 🔓 Public routes
  { path: 'register', component: RegisterComponent, data: { hideNav: true } },
  { path: 'login', component: LoginComponent, data: { hideNav: true } },

  // 🔐 Protected routes
  {
    path: '',
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: HomeComponent },

      { path: 'home/feed', component: HomeComponent },
      { path: 'home/explore', component: ExploreComponent },

      { path: 'create-post', component: CreatePost },

      {
        path: 'post/:id',
        component: PostComponent,
        canActivate: [PostHasAuthorization],
      },

      {
        path: 'profile/settings',
        component: SettingsComponent,
      },

      {
        path: 'profile/:username',
        component: ProfileComponent,
        canActivate: [ProfileExistsGuard],
      },

      {
        path: 'admin',
        component: AdminComponent,
        canActivate: [AdminGuard],
      },
    ],
  },

  // ❗ Error routes
  { path: 'required-follow', component: FollowRequiredComponent, data: { hideNav: true } },
  { path: 'unauthorized', component: UnauthorizedComponent, data: { hideNav: true } },
  { path: 'not-found', component: NotFoundComponent, data: { hideNav: true } },
  { path: 'server-error', component: ServerErrorComponent, data: { hideNav: true } },

  // 🛑 Wildcard
  { path: '**', component: NotFoundComponent },
];