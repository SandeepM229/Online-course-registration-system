import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ProfileService } from '../../services/profile.service';
import { StudentDashboardService } from '../../student-dashboard/student-dashboard.service';

@Component({
  selector: 'app-profile',
  standalone: false,
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  isEditing = false;
  loading = true;
  saving = false;
  error = '';
  notice = '';
  enrolledCount = 0;

  student = { id: '', firstName: '', lastName: '', email: '', role: 'student', age: null as number | null, createdAt: '' };
  editStudent = { firstName: '', lastName: '', age: null as number | null, password: '' };

  constructor(
    private authService: AuthService,
    private profileService: ProfileService,
    private dashboardService: StudentDashboardService
  ) {}

  get fullName(): string {
    return `${this.student.firstName} ${this.student.lastName}`.trim();
  }

  get initials(): string {
    return this.fullName.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  ngOnInit(): void {
    const cached = this.authService.getUser();
    if (cached) {
      this.student = { ...this.student, id: cached.id, firstName: cached.firstName, lastName: cached.lastName,
        email: cached.email, role: cached.role, age: cached.age ?? null, createdAt: cached.createdAt };
      this.loading = false;
    }
    const id = this.authService.getUserId();
    if (id) {
      this.profileService.getProfile(id).subscribe({
        next: ({ user }) => { this.applyUser(user); this.loading = false; },
        error: () => { this.loading = false; }
      });
    }
    this.dashboardService.getEnrollments().subscribe({
      next: ({ enrollments }) => {
        this.enrolledCount = enrollments.filter(e => e.status === 'active' && e.courseId).length;
      },
      error: () => { /* count is optional */ }
    });
  }

  private applyUser(user: any): void {
    this.student = {
      id: user.id || user._id, firstName: user.firstName, lastName: user.lastName, email: user.email,
      role: user.role, age: user.age ?? null, createdAt: user.createdAt
    };
  }

  editProfile(): void {
    this.editStudent = { firstName: this.student.firstName, lastName: this.student.lastName, age: this.student.age, password: '' };
    this.error = '';
    this.notice = '';
    this.isEditing = true;
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.error = '';
  }

  saveProfile(): void {
    const { firstName, lastName, age, password } = this.editStudent;
    if (!firstName.trim() || !lastName.trim()) {
      this.error = 'First name and last name are required.';
      return;
    }
    if (password && password.length < 6) {
      this.error = 'A new password must have at least 6 characters.';
      return;
    }
    this.saving = true;
    this.error = '';
    const payload: { firstName: string; lastName: string; age: number | null; password?: string } = {
      firstName: firstName.trim(), lastName: lastName.trim(), age: age ? Number(age) : null
    };
    if (password) payload.password = password;

    this.profileService.updateProfile(this.student.id, payload).subscribe({
      next: ({ user }) => {
        this.applyUser(user);
        const token = this.authService.getToken();
        const current = this.authService.getUser();
        if (token && current) {
          this.authService.setAuth(token, {
            ...current, firstName: this.student.firstName, lastName: this.student.lastName, age: this.student.age ?? undefined
          });
        }
        this.saving = false;
        this.isEditing = false;
        this.notice = 'Your profile has been updated.';
      },
      error: (err) => {
        this.saving = false;
        this.error = err?.error?.message || 'Could not update your profile.';
      }
    });
  }
}
