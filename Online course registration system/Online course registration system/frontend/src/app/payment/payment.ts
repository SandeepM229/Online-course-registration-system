import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as QRCode from 'qrcode';
import { Course } from '../models/course.model';
import { CoursesService } from '../services/courses';

type PaymentMethod = 'UPI' | 'Card' | 'Net Banking';

@Component({
  selector: 'app-payment',
  standalone: false,
  templateUrl: './payment.html',
  styleUrl: './payment.css'
})
export class PaymentComponent implements OnInit {
  private readonly paymentCourseKey = 'paymentCourse';

  course: Course | null = null;
  loading = true;
  processing = false;
  receiptVisible = false;
  qrCodeDataUrl = '';
  qrCodeError = '';
  error = '';
  selectedPaymentMethod: PaymentMethod = 'UPI';
  paymentMethods: Array<{ value: PaymentMethod; label: string }> = [
    { value: 'UPI', label: 'UPI' },
    { value: 'Card', label: 'Card' },
    { value: 'Net Banking', label: 'Net Banking' }
  ];
  billNumber = `PAY-${Date.now().toString().slice(-8)}`;
  paidOn = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private coursesService: CoursesService,
    private changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const cachedCourse = this.getCachedCourse();
    if (cachedCourse) {
      this.course = cachedCourse;
      this.loading = false;
      this.changeDetector.detectChanges();
      return;
    }

    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error = 'Course not found.';
      this.loading = false;
      this.changeDetector.detectChanges();
      return;
    }

    this.coursesService.getCourseById(id).subscribe({
      next: ({ course }) => {
        if (!course) {
          this.error = 'Course not found.';
          this.loading = false;
          this.changeDetector.detectChanges();
          return;
        }

        this.course = course;
        this.loading = false;
        this.cacheCourse(course);
        this.changeDetector.detectChanges();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Could not load payment details.';
        this.loading = false;
        this.changeDetector.detectChanges();
      }
    });
  }

  private getCachedCourse(): Course | null {
    const courseFromState = this.router.getCurrentNavigation()?.extras?.state?.['course'] as Course | undefined;
    if (courseFromState) {
      this.cacheCourse(courseFromState);
      return courseFromState;
    }

    const storedCourse = sessionStorage.getItem(this.paymentCourseKey);
    if (!storedCourse) return null;

    try {
      return JSON.parse(storedCourse) as Course;
    } catch {
      sessionStorage.removeItem(this.paymentCourseKey);
      return null;
    }
  }

  private cacheCourse(course: Course | null): void {
    if (!course?._id) return;
    sessionStorage.setItem(this.paymentCourseKey, JSON.stringify(course));
  }

  get amount(): number {
    return Number(this.course?.price ?? 0);
  }

  get platformFee(): number {
    return this.amount > 0 ? Math.round(this.amount * 0.04) : 0;
  }

  get gst(): number {
    return Math.round((this.amount + this.platformFee) * 0.05);
  }

  get total(): number {
    return this.amount + this.platformFee + this.gst;
  }

  get receiptDownloadUrl(): string {
    return `data:text/plain;charset=utf-8,${encodeURIComponent(this.getReceiptText())}`;
  }

  selectPaymentMethod(method: PaymentMethod): void {
    if (this.processing) return;
    this.selectedPaymentMethod = method;
    this.changeDetector.detectChanges();
  }

  payNow(): void {
    if (!this.course?._id) return;

    if (!this.selectedPaymentMethod) {
      this.error = 'Please select a payment method.';
      this.changeDetector.detectChanges();
      return;
    }

    this.processing = true;
    this.error = '';
    this.changeDetector.detectChanges();

    this.coursesService.enrollInCourse(this.course._id).subscribe({
      next: () => {
        this.processing = false;
        if (this.selectedPaymentMethod === 'UPI') {
          this.qrCodeDataUrl = '';
          this.qrCodeError = '';
          this.receiptVisible = true;
          this.changeDetector.detectChanges();
          QRCode.toDataURL(this.getReceiptText(), { width: 220, margin: 1 }, (qrError, dataUrl) => {
            if (qrError) {
              this.qrCodeError = 'QR code unavailable. You can still download the receipt below.';
            } else {
              this.qrCodeDataUrl = dataUrl;
            }
            this.changeDetector.detectChanges();
          });
          return;
        }

        this.changeDetector.detectChanges();
        void this.router.navigate(['/student']);
      },
      error: (err) => {
        this.processing = false;
        this.error = err?.error?.message || 'Payment could not be completed. Please try again.';
        this.changeDetector.detectChanges();
      }
    });
  }

  goToDashboard(): void {
    this.receiptVisible = false;
    void this.router.navigate(['/student']);
  }

  closeReceipt(): void {
    this.receiptVisible = false;
    void this.router.navigate(['/courses']);
  }

  private getReceiptText(): string {
    return [
      'CourseConnect - Enrollment Receipt',
      `Receipt number: ${this.billNumber}`,
      `Date: ${this.paidOn}`,
      `Course: ${this.course?.title ?? 'Course'}`,
      `Payment method: ${this.selectedPaymentMethod}`,
      `Course fee: INR ${this.amount}`,
      `Platform fee: INR ${this.platformFee}`,
      `GST (5%): INR ${this.gst}`,
      `Total payable: INR ${this.total}`,
      'Demo receipt for enrollment preview only.'
    ].join('\n');
  }
}
