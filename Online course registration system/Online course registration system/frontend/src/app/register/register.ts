import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { Component } from '@angular/core';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.html',
  styleUrls: ['../login/login.css', './register.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  submitting = false;
  serverError = '';
  notice = '';
  readonly adminRegistration: boolean;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    route: ActivatedRoute
  ) {
    this.adminRegistration = route.snapshot.data['adminRegistration'] === true;
    this.registerForm = this.fb.group(
      {
        firstName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
        lastName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
        email: ['', [
          Validators.required,
          Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)
        ]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
        age: [null, [Validators.min(16), Validators.max(100)]],
        termsAccepted: [false, Validators.requiredTrue]
      },
      { validators: this.passwordsMatchValidator }
    );
  }

  private passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  get f() {
    return this.registerForm.controls;
  }

  onSubmit(): void {
    this.serverError = '';
    this.notice = '';

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const { confirmPassword, termsAccepted, ...formValue } = this.registerForm.getRawValue();
    const payload = {
      ...formValue,
      firstName: String(formValue.firstName).trim(),
      lastName: String(formValue.lastName).trim(),
      email: String(formValue.email).trim().toLowerCase(),
      age: formValue.age === '' || formValue.age === null ? undefined : Number(formValue.age)
    };
    if (this.adminRegistration) {
      this.authService.createAdmin(payload).subscribe({
        next: () => {
          this.submitting = false;
          this.notice = 'Admin account created successfully.';
          void this.router.navigate(['/admin']);
        },
        error: (error) => {
          this.submitting = false;
          this.serverError = error?.error?.message || (error?.status === 0 ? 'Cannot connect to the server. Start the backend and MongoDB, then try again.' : 'Registration failed. Please check your details and try again.');
        }
      });
      return;
    }

    this.authService.register(payload).subscribe({
      next: (response) => {
        this.submitting = false;
        this.authService.setAuth(response.token, response.user);
          void this.router.navigate(['/student']);
      },
      error: (error) => {
        this.submitting = false;
        this.serverError = error?.error?.message || (error?.status === 0 ? 'Cannot connect to the server. Start the backend and MongoDB, then try again.' : 'Registration failed. Please check your details and try again.');
      }
    });
  }
}
