import { RouterModule, Routes } from '@angular/router';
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

import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { ProfileExistsGuard } from './guards/profile-exists.guard';
import { FollowRequiredComponent } from './components/errors/required-follow/required-follow';

export const routes: Routes = [
  { path: '', component: HomeComponent, canActivate: [AuthGuard] },

  { path: 'register', component: RegisterComponent, data: { hideNav: true } },
  { path: 'login', component: LoginComponent, data: { hideNav: true } },

  { path: 'admin', component: AdminComponent, canActivate: [AdminGuard], data: { hideNav: false } },

  { path: 'profile/settings', component: SettingsComponent, canActivate: [AuthGuard], data: { hideNav: false } },
  { path: 'profile/:username', component: ProfileComponent, canActivate: [AuthGuard, ProfileExistsGuard], data: { hideNav: false } },

  { path: 'home/feed', component: HomeComponent, canActivate: [AuthGuard], data: { hideNav: false } },
  { path: 'home/explore', component: ExploreComponent, canActivate: [AuthGuard], data: { hideNav: false } },

  { path: 'post/:id', component: PostComponent, canActivate: [AuthGuard], data: { hideNav: false } },
  { path: 'create-post', component: CreatePost, canActivate: [AuthGuard], data: { hideNav: false } },

  { path: 'required-follow', component: FollowRequiredComponent, data: { hideNav: true } },
  { path: 'unauthorized', component: UnauthorizedComponent, data: { hideNav: true }},
  { path: 'not-found', component: NotFoundComponent, data: { hideNav: true }},
  { path: 'server-error', component: ServerErrorComponent, data: { hideNav: true }},

  { path: '**', component: NotFoundComponent },
];
