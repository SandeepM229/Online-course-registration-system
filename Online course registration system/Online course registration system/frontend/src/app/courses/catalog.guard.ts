import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class CatalogGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    const role = this.authService.getUser()?.role;
    return this.authService.isLoggedIn() && (role === 'student' || role === 'admin')
      ? true
      : this.router.parseUrl('/login');
  }
}