import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { StudentDashboardService, StudentEnrollment } from './student-dashboard.service';
import { CoursesService } from '../services/courses';
import { Course } from '../models/course.model';

@Component({
  selector: 'app-student-dashboard',
  standalone: false,
  templateUrl: './student-dashboard.html',
  styleUrls: ['./student-dashboard.css']
})
export class StudentDashboardComponent implements OnInit, OnDestroy {

  chatOpen = false;
  chatQuestion = '';
  chatMessages: Array<{ question: string; answer: string }> = [];

  sendChatMessage(): void {
    const question = this.chatQuestion.trim();
    if (!question) return;
    this.chatMessages.push({ question, answer: this.getChatAnswer(question) });
    this.chatQuestion = '';
  }

  private getChatAnswer(question: string): string {
    const q = question.toLowerCase();
    if (q.includes('course') || q.includes('class') || q.includes('subject')) {
      return 'You can browse the course catalogue and use the search option to find a course by title, subject, or instructor.';
    }
    if (q.includes('enroll') || q.includes('join') || q.includes('register')) {
      return 'Open a course from the catalogue and follow the Enroll option. Sign in first if the app asks you to.';
    }
    if (q.includes('payment') || q.includes('price') || q.includes('fee')) {
      return 'Course fees, when applicable, are shown with the course details. Check the course page before proceeding.';
    }
    if (q.includes('login') || q.includes('password') || q.includes('account')) {
      return 'Use the Login page to access your account. If you do not have an account yet, choose Register.';
    }
    if (q.includes('admin') || q.includes('manage')) {
      return 'Administrators can use the dashboard to manage the course catalogue. For account access, contact your project administrator.';
    }
    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      return 'Hello! 😊 Ask me about finding courses, enrollment, payments, or logging in.';
    }
    return 'I can help with finding courses, enrollment, payments, and account access. Try asking about one of these topics.';
  }
  enrollments: StudentEnrollment[] = [];
  allCourses: Course[] = [];
  loading = true;
  coursesLoading = true;
  error = '';
  notice = '';
  cancellingId: string | null = null;
  studentName = '';
  searchTerm = '';
  notifications: Array<{ title: string; text: string; time: string; type: 'info' | 'success' | 'warning' }> = [];
  private routerSub?: Subscription;

  constructor(
    private changeDetector: ChangeDetectorRef,
    private dashboardService: StudentDashboardService,
    private authService: AuthService,
    private coursesService: CoursesService,
    private router: Router
  ) {
    const user = this.authService.getUser();
    this.studentName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Student';

    this.routerSub = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.urlAfterRedirects.includes('/student')) {
        this.loadEnrollments();
      }
    });
  }

  ngOnInit(): void {
    this.coursesService.getCourses().subscribe({
      next: ({ courses }) => {
        this.allCourses = courses;
        this.coursesLoading = false;
        this.buildNotifications();
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.coursesLoading = false;
        this.buildNotifications();
        this.changeDetector.markForCheck();
      }
    });
    this.loadEnrollments();
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
  }

  loadEnrollments(): void {
    this.dashboardService.getEnrollments().subscribe({
      next: ({ enrollments }) => {
        this.enrollments = Array.isArray(enrollments)
          ? enrollments.filter((entry) => entry && entry.status !== 'cancelled')
          : [];
        this.error = '';
        this.loading = false;
        this.buildNotifications();
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.error = error?.error?.message || 'Could not load your enrollments.';
        this.loading = false;
        this.buildNotifications();
        this.changeDetector.markForCheck();
      }
    });
  }

  private buildNotifications(): void {
    const items: Array<{ title: string; text: string; time: string; type: 'info' | 'success' | 'warning' }> = [];
    const activeCount = this.activeEnrollments.length;
    const newCourseCount = Math.max(0, Math.min(3, this.allCourses.length - activeCount));

    if (activeCount > 0) {
      items.push({
        title: 'Your learning progress',
        text: activeCount === 1
          ? 'You are currently enrolled in 1 course and can continue from where you left off.'
          : `You are currently enrolled in ${activeCount} courses. Keep up your learning momentum.`,
        time: 'Updated now',
        type: 'success'
      });
    } else {
      items.push({
        title: 'Start your first course',
        text: 'Browse the catalog and enroll in a course that matches your goals.',
        time: 'Updated now',
        type: 'warning'
      });
    }

    if (this.allCourses.length > 0) {
      items.push({
        title: 'Course catalog update',
        text: newCourseCount > 0
          ? `There are ${newCourseCount} fresh courses available to explore this week.`
          : 'Your catalog is up to date with the latest available courses.',
        time: 'Today',
        type: 'info'
      });
    }

    if (this.studentName) {
      items.push({
        title: 'Welcome back',
        text: `Hello ${this.studentName}. Your dashboard is ready for your next learning milestone.`,
        time: 'Today',
        type: 'info'
      });
    }

    this.notifications = items.slice(0, 3);
  }

  get activeEnrollments(): StudentEnrollment[] {
    return this.enrollments.filter((e) => e.status === 'active' && e.courseId);
  }

  get totalHours(): number {
    return this.activeEnrollments.reduce((sum, e) => sum + (Number(e.courseId?.duration) || 0), 0);
  }

  get enrolledIds(): Set<string> {
    return new Set(this.activeEnrollments.map((e) => e.courseId!._id));
  }

  get featuredCourses(): Course[] {
    return this.allCourses.filter((c) => !c._id || !this.enrolledIds.has(c._id)).slice(0, 6);
  }

  get categories(): { name: string; count: number }[] {
    const map = new Map<string, number>();
    this.allCourses.forEach((c) => {
      const key = c.category || 'General';
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map, ([name, count]) => ({ name, count }));
  }

  search(): void {
    void this.router.navigate(['/courses'], { queryParams: { q: this.searchTerm.trim() || null } });
  }

  openCategory(name: string): void {
    void this.router.navigate(['/courses'], { queryParams: { category: name } });
  }

  unenroll(enrollment: StudentEnrollment): void {
    if (!window.confirm(`Unenroll from "${enrollment.courseId?.title}"?`)) return;
    this.cancellingId = enrollment._id;
    this.notice = '';
    this.dashboardService.cancelEnrollment(enrollment._id).subscribe({
      next: () => {
        this.cancellingId = null;
        this.notice = 'You have been unenrolled from the course.';
        this.changeDetector.markForCheck();
        this.loadEnrollments();
      },
      error: (err) => {
        this.cancellingId = null;
        this.error = err?.error?.message || 'Could not unenroll from this course.';
        this.changeDetector.markForCheck();
      }
    });
  }

  colorClass(index: number): string {
    return 'tone-' + (index % 5);
  }

  initials(title: string): string {
    return title.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  }
}
