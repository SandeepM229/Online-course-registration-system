import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

type NavbarNotification = {
  title: string;
  text: string;
  time: string;
  type: 'info' | 'success' | 'warning';
};

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {
  notificationOpen = false;
  notifications: NavbarNotification[] = [
    {
      title: 'Course reminder',
      text: 'Your JavaScript fundamentals course continues this week. Keep your streak going.',
      time: '2 hours ago',
      type: 'info'
    },
    {
      title: 'Enrollment update',
      text: 'Your latest enrollment has been confirmed and is now listed in your dashboard.',
      time: 'Today',
      type: 'success'
    },
    {
      title: 'New resources',
      text: 'A new study guide has been added for your current learning path.',
      time: 'Yesterday',
      type: 'warning'
    }
  ];

  constructor(private authService: AuthService, private router: Router) {}

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.notification-toggle') && !target.closest('.notification-panel')) {
      this.notificationOpen = false;
    }
  }

  get isAuthPage(): boolean {
    return ['/login', '/register', '/admin/login', '/admin/register'].some(path => this.router.url.startsWith(path));
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get isAdmin(): boolean {
    return this.authService.getUser()?.role === 'admin';
  }

  get isStudent(): boolean {
    return this.isLoggedIn && !this.isAdmin;
  }

  get user() {
    const user = this.authService.getUser();
    return {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? ''
    };
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName} ${lastName}`
      .trim()
      .split(' ')
      .filter(name => name.length > 0)
      .map(name => name[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  toggleNotifications(): void {
    this.notificationOpen = !this.notificationOpen;
  }

  closeNotifications(): void {
    this.notificationOpen = false;
  }

  signOut(): void {
    this.authService.logout();
    void this.router.navigate(['/login']);
  }
}