import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CoursesService } from '../../services/courses';
import { AuthService } from '../../services/auth.service';
import { BookingService } from '../../services/booking.service';
import { StudentDashboardService } from '../../student-dashboard/student-dashboard.service';
import { Course } from '../../models/course.model';

@Component({
  selector: 'app-course-detail',
  standalone: false,
  templateUrl: './course-detail.html',
  styleUrls: ['./course-detail.css']
})
export class CourseDetail implements OnInit {
  course: Course | null = null;
  loading = true;
  error = '';
  notice = '';
  noticeType: 'ok' | 'bad' = 'ok';
  enrolling = false;
  bookingInProgress = false;
  enrolled = false;
  booked = false;
  tab: 'about' | 'details' | 'instructor' = 'about';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private coursesService: CoursesService,
    private authService: AuthService,
    private dashboardService: StudentDashboardService,
    private bookingService: BookingService
  ) {}

  get isAdmin(): boolean {
    return this.authService.getUser()?.role === 'admin';
  }

  get isFull(): boolean {
    return !!this.course && (this.course.enrolled ?? 0) >= (this.course.capacity ?? 0);
  }

  get seatsLeft(): number {
    return this.course ? Math.max((this.course.capacity ?? 0) - (this.course.enrolled ?? 0), 0) : 0;
  }

  get fillPercent(): number {
    const cap = this.course?.capacity || 0;
    return cap ? Math.min(((this.course?.enrolled ?? 0) / cap) * 100, 100) : 0;
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.error = 'Course not found.'; this.loading = false; return; }
    this.loadCourse(id);
    if (!this.isAdmin) {
      this.dashboardService.getEnrollments().subscribe({
        next: ({ enrollments }) => {
          this.enrolled = enrollments.some(e => e.status === 'active' && e.courseId?._id === id);
        },
        error: () => { /* status badge is optional */ }
      });
    }
  }

  private loadCourse(id: string): void {
    this.coursesService.getCourseById(id).subscribe({
      next: ({ course }) => { this.course = course; this.loading = false; },
      error: (err) => {
        this.error = err?.error?.message || err?.error?.msg || 'Could not load this course.';
        this.loading = false;
      }
    });
  }

  enroll(): void {
    if (!this.course?._id) return;

    if ((this.course.price ?? 0) > 0) {
      sessionStorage.setItem('paymentCourse', JSON.stringify(this.course));
      void this.router.navigate(['/payment', this.course._id], { state: { course: this.course } });
      return;
    }

    const id = this.course._id;
    this.enrolling = true;
    this.notice = '';
    this.coursesService.enrollInCourse(id).subscribe({
      next: () => {
        this.enrolling = false;
        this.enrolled = true;
        this.noticeType = 'ok';
        this.notice = 'You are enrolled successfully. Find this course on your Dashboard.';
        this.loadCourse(id);
      },
      error: (err) => {
        this.enrolling = false;
        this.noticeType = 'bad';
        this.notice = err?.error?.message || 'Enrollment could not be completed.';
      }
    });
  }

  bookNow(): void {
    if (!this.course?._id) return;
    const id = this.course._id;
    this.bookingInProgress = true;
    this.notice = '';
    this.bookingService.createBooking(id).subscribe({
      next: () => {
        this.bookingInProgress = false;
        this.booked = true;
        this.noticeType = 'ok';
        this.notice = 'Your booking has been confirmed. You can review it from the Bookings page.';
        this.loadCourse(id);
      },
      error: (err) => {
        this.bookingInProgress = false;
        this.noticeType = 'bad';
        this.notice = err?.error?.message || 'Booking could not be completed.';
      }
    });
  }
}
