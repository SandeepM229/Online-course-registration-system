import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class StudentGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    const user = this.authService.getUser();
    return this.authService.isLoggedIn() && user?.role === 'student'
      ? true
      : this.router.parseUrl(user?.role === 'admin' ? '/admin' : '/login');
  }
}