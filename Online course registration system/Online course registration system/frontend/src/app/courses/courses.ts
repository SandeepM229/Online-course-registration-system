import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StudentDashboardService } from '../student-dashboard/student-dashboard.service';
import { CoursesService } from '../services/courses';
import { Course } from '../models/course.model';
import { AuthService } from '../services/auth.service';
import { AdminCoursesService, CoursePayload } from '../admin/admin-courses.service';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.html',
  styleUrls: ['./courses.css'],
  standalone: false
})
export class Courses implements OnInit {
  courses: Course[] = [];
  searchTerm: string = '';
  selectedCategory = '';
  priceFilter: 'all' | 'free' | 'paid' = 'all';
  hideFull = false;
  sortBy: 'new' | 'title' | 'duration' | 'price' = 'new';
  enrolledIds = new Set<string>();
  notice = '';
  noticeType: 'ok' | 'bad' = 'ok';
  isLoading: boolean = true;
  enrollingCourseId: string | null = null;
  courseForm: FormGroup;
  formOpen = false;
  savingCourse = false;
  editingCourseId: string | null = null;
  deletingCourseId: string | null = null;
  managementError = '';
  managementNotice = '';

  constructor(
    private changeDetector: ChangeDetectorRef,
    private coursesService: CoursesService,
    private adminCourses: AdminCoursesService,
    private authService: AuthService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private dashboardService: StudentDashboardService
  ) {
    this.courseForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      category: ['General', Validators.required],
      description: ['', [Validators.required, Validators.minLength(10)]],
      instructor: ['', Validators.required],
      duration: [1, [Validators.required, Validators.min(1)]],
      price: [0, [Validators.required, Validators.min(0)]],
      capacity: [1, [Validators.required, Validators.min(1)]]
    });
  }

  get isAdmin(): boolean {
    return this.authService.getUser()?.role === 'admin';
  }

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    this.searchTerm = params.get('q') || '';
    this.selectedCategory = params.get('category') || '';
    this.fetchCourses();
    if (!this.isAdmin) this.loadEnrolled();
  }

  loadEnrolled(): void {
    this.dashboardService.getEnrollments().subscribe({
      next: ({ enrollments }) => {
        this.enrolledIds = new Set(
          enrollments.filter(e => e.status === 'active' && e.courseId).map(e => e.courseId!._id)
        );
        this.changeDetector.markForCheck();
      },
      error: () => { /* enrolled badges are optional */ }
    });
  }

  get categories(): { name: string; count: number }[] {
    const map = new Map<string, number>();
    this.courses.forEach(c => {
      const key = c.category || 'General';
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map, ([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
  }

  isFull(course: Course): boolean {
    return (course.enrolled ?? 0) >= (course.capacity ?? 0);
  }

  isEnrolled(course: Course): boolean {
    return !!course._id && this.enrolledIds.has(course._id);
  }

  seatsLeft(course: Course): number {
    return Math.max((course.capacity ?? 0) - (course.enrolled ?? 0), 0);
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.priceFilter = 'all';
    this.hideFull = false;
  }

  toneFor(course: Course): string {
    const text = course.category || 'General';
    let sum = 0;
    for (const ch of text) sum += ch.charCodeAt(0);
    return 'tone-' + (sum % 5);
  }

  initials(title: string): string {
    return title.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  fetchCourses(): void {
    this.isLoading = true;
    this.coursesService.getCourses().subscribe({
      next: ({ courses }) => {
        this.courses = courses;
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        console.error('Error fetching courses:', err);
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  get filteredCourses(): Course[] {
    const term = this.searchTerm.trim().toLowerCase();
    let list = this.courses.filter(course => {
      const matchesTerm = !term || [course.title, course.category || '', course.instructor || '', course.description]
        .some(value => value.toLowerCase().includes(term));
      const matchesCategory = !this.selectedCategory || (course.category || 'General') === this.selectedCategory;
      const matchesPrice = this.priceFilter === 'all'
        || (this.priceFilter === 'free' ? !course.price : !!course.price);
      const matchesSeats = !this.hideFull || !this.isFull(course);
      return matchesTerm && matchesCategory && matchesPrice && matchesSeats;
    });
    if (this.sortBy === 'title') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (this.sortBy === 'duration') list = [...list].sort((a, b) => Number(a.duration) - Number(b.duration));
    if (this.sortBy === 'price') list = [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
    return list;
  }

  enroll(courseId: string | undefined, event?: Event): void {
    if (!courseId) return;
    event?.stopPropagation();

    const course = this.courses.find(item => item._id === courseId);
    if ((course?.price ?? 0) > 0) {
      if (course) {
        sessionStorage.setItem('paymentCourse', JSON.stringify(course));
      }
      void this.router.navigate(['/payment', courseId], { state: { course } });
      return;
    }

    this.enrollingCourseId = courseId;
    this.notice = '';

    this.coursesService.enrollInCourse(courseId).subscribe({
      next: () => {
        this.enrolledIds.add(courseId);
        this.courses = this.courses.map(course => {
          if (course._id !== courseId) return course;
          return {
            ...course,
            enrolled: (course.enrolled ?? 0) + 1
          };
        });
        this.noticeType = 'ok';
        this.notice = 'You are enrolled successfully. Find this course on your Dashboard.';
        this.enrollingCourseId = null;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        this.noticeType = 'bad';
        this.notice = err?.error?.message || 'Enrollment could not be completed. Please try again.';
        this.enrollingCourseId = null;
        this.changeDetector.markForCheck();
      }
    });
  }

  startCreate(): void {
    this.editingCourseId = null;
    this.managementError = '';
    this.managementNotice = '';
    this.courseForm.reset({ title: '', category: 'General', description: '', instructor: '', duration: 1, price: 0, capacity: 1 });
    this.formOpen = true;
  }

  startEdit(course: Course, event: Event): void {
    event.stopPropagation();
    if (!course._id) return;
    this.editingCourseId = course._id;
    this.managementError = '';
    this.managementNotice = '';
    this.courseForm.reset({
      title: course.title,
      category: course.category || 'General',
      description: course.description,
      instructor: course.instructor || '',
      duration: Number(course.duration) || 1,
      price: course.price || 0,
      capacity: course.capacity || 1
    });
    this.formOpen = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelManage(): void {
    this.formOpen = false;
    this.editingCourseId = null;
    this.courseForm.reset();
  }

  saveCourse(): void {
    this.managementError = '';
    this.managementNotice = '';
    if (this.courseForm.invalid) {
      this.courseForm.markAllAsTouched();
      return;
    }

    const values = this.courseForm.getRawValue();
    const payload: CoursePayload = {
      title: String(values.title).trim(),
      category: values.category,
      description: String(values.description).trim(),
      instructor: String(values.instructor).trim(),
      duration: Number(values.duration),
      price: Number(values.price),
      capacity: Number(values.capacity)
    };
    const editingId = this.editingCourseId;
    const request = editingId
      ? this.adminCourses.updateCourse(editingId, payload)
      : this.adminCourses.createCourse(payload);

    this.savingCourse = true;
    request.subscribe({
      next: () => {
        this.savingCourse = false;
        this.formOpen = false;
        this.editingCourseId = null;
        this.managementNotice = editingId ? 'Course updated.' : 'Course added to the catalog.';
        this.changeDetector.markForCheck();
        this.fetchCourses();
      },
      error: (error) => {
        this.savingCourse = false;
        this.managementError = error?.error?.message || 'Could not save this course.';
        this.changeDetector.markForCheck();
      }
    });
  }

  deleteCourse(course: Course, event: Event): void {
    event.stopPropagation();
    if (!course._id || !window.confirm(`Delete "${course.title}"? This cannot be undone.`)) return;

    this.managementError = '';
    this.managementNotice = '';
    this.deletingCourseId = course._id;
    this.adminCourses.deleteCourse(course._id).subscribe({
      next: () => {
        this.deletingCourseId = null;
        this.courses = this.courses.filter((item) => item._id !== course._id);
        this.managementNotice = 'Course deleted.';
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.deletingCourseId = null;
        this.managementError = error?.error?.message || 'Could not delete this course.';
        this.changeDetector.markForCheck();
      }
    });
  }
}