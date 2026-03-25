import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register').then(m => m.RegisterComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.DashboardComponent),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'add-subject',
    loadComponent: () => import('./pages/add-subject/add-subject').then(m => m.AddSubjectComponent),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'add-student',
    loadComponent: () => import('./pages/add-student/add-student').then(m => m.AddStudentComponent),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'allocate-subject',
    loadComponent: () => import('./pages/allocate-subject/allocate-subject').then(m => m.AllocateSubjectComponent),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'add-user',
    loadComponent: () => import('./pages/add-user/add-user').then(m => m.AddUserComponent),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'welcome',
    loadComponent: () => import('./pages/welcome/welcome').then(m => m.WelcomeComponent),
    canActivate: [authGuard]
  },
  {
    path: 'user-dashboard',
    loadComponent: () => import('./pages/user-dashboard/user-dashboard').then(m => m.UserDashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'parent-dashboard',
    loadComponent: () => import('./pages/parent-dashboard/parent-dashboard').then(m => m.ParentDashboardComponent),
    canActivate: [authGuard]
  },
  { path: '**', redirectTo: '/login' }
];
