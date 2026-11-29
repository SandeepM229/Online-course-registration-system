import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminCourse, AdminCoursesService, CoursePayload } from './admin-courses.service';

@Component({
  selector: 'app-admin',
  standalone: false,
  templateUrl: './admin.html',
  styleUrls: ['./admin.css']
})
export class AdminComponent implements OnInit {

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
  courses: AdminCourse[] = [];
  courseForm: FormGroup;
  loading = true;
  saving = false;
  formOpen = false;
  editingId: string | null = null;
  deletingId: string | null = null;
  error = '';
  notice = '';
  searchTerm = '';
  categoryFilter = 'All';

  get filteredCourses(): AdminCourse[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.courses.filter((course) => {
      const matchesText = !term || [course.title, course.instructor, course.description, course.category || 'General']
        .some((value) => value.toLowerCase().includes(term));
      const matchesCategory = this.categoryFilter === 'All' || (course.category || 'General') === this.categoryFilter;
      return matchesText && matchesCategory;
    });
  }

  get categories(): string[] {
    return ['All', ...new Set(this.courses.map((course) => course.category || 'General'))];
  }

  get freeCourses(): number { return this.courses.filter(course => Number(course.price) === 0).length; }
  get paidCourses(): number { return this.courses.filter(course => Number(course.price) > 0).length; }
  get totalSeats(): number { return this.courses.reduce((sum, course) => sum + (Number(course.capacity) || 0), 0); }

  constructor(
    private changeDetector: ChangeDetectorRef,
    private fb: FormBuilder,
    private adminCourses: AdminCoursesService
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

  ngOnInit(): void {
    this.loadCourses();
  }

  get fields() {
    return this.courseForm.controls;
  }

  loadCourses(): void {
    this.loading = true;
    this.error = '';
    this.adminCourses.getCourses().subscribe({
      next: ({ courses }) => {
        this.courses = courses;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.error = error?.error?.message || 'Could not load courses.';
        this.loading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  startCreate(): void {
    this.editingId = null;
    this.notice = '';
    this.error = '';
    this.courseForm.reset({ title: '', category: 'General', description: '', instructor: '', duration: 1, price: 0, capacity: 1 });
    this.formOpen = true;
  }

  startEdit(course: AdminCourse): void {
    this.editingId = course._id;
    this.notice = '';
    this.error = '';
    this.courseForm.reset({
      title: course.title,
      category: course.category || 'General',
      description: course.description,
      instructor: course.instructor,
      duration: course.duration,
      price: course.price,
      capacity: course.capacity
    });
    this.formOpen = true;
  }

  cancelEdit(): void {
    this.formOpen = false;
    this.editingId = null;
    this.courseForm.reset();
  }

  saveCourse(): void {
    this.error = '';
    this.notice = '';
    if (this.courseForm.invalid) {
      this.courseForm.markAllAsTouched();
      return;
    }

    const values = this.courseForm.getRawValue();
    const payload: CoursePayload = {
      title: values.title.trim(),
      category: values.category,
      description: values.description.trim(),
      instructor: values.instructor.trim(),
      duration: Number(values.duration),
      price: Number(values.price),
      capacity: Number(values.capacity)
    };
    const editingId = this.editingId;

    this.saving = true;
    const request = editingId
      ? this.adminCourses.updateCourse(editingId, payload)
      : this.adminCourses.createCourse(payload);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.formOpen = false;
        this.editingId = null;
        this.notice = editingId ? 'Course updated.' : 'Course created.';
        this.changeDetector.markForCheck();
        this.loadCourses();
      },
      error: (error) => {
        this.saving = false;
        this.error = error?.error?.message || 'Could not save this course.';
        this.changeDetector.markForCheck();
      }
    });
  }

  deleteCourse(course: AdminCourse): void {
    if (!window.confirm(`Delete "${course.title}"? This cannot be undone.`)) {
      return;
    }

    this.error = '';
    this.notice = '';
    this.deletingId = course._id;
    this.adminCourses.deleteCourse(course._id).subscribe({
      next: () => {
        this.deletingId = null;
        this.courses = this.courses.filter((item) => item._id !== course._id);
        this.notice = 'Course deleted.';
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.deletingId = null;
        this.error = error?.error?.message || 'Could not delete this course.';
        this.changeDetector.markForCheck();
      }
    });
  }
}