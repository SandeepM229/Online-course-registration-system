import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  submitting = false;
  serverError = '';
  readonly expectedRole: 'student' | 'admin';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    route: ActivatedRoute
  ) {
    this.expectedRole = route.snapshot.data['expectedRole'] === 'admin' ? 'admin' : 'student';
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    this.serverError = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const { email, password } = this.loginForm.getRawValue();

    this.authService.login(email.trim(), password).subscribe({
      next: (response) => {
        this.submitting = false;
        if (response.user.role !== this.expectedRole) {
          this.serverError = this.expectedRole === 'admin'
            ? 'This account does not have administrator access.'
            : 'Administrator accounts must use the admin sign-in page.';
          return;
        }
        this.authService.setAuth(response.token, response.user);
        void this.router.navigate([this.expectedRole === 'admin' ? '/admin' : '/student']);
      },
      error: (error) => {
        this.submitting = false;
        this.serverError = error?.error?.message || 'Login failed. Please try again.';
      }
    });
  }
}
