import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { PaymentComponent } from './payment';
import { CoursesService } from '../services/courses';

describe('PaymentComponent', () => {
  let component: PaymentComponent;
  let fixture: ComponentFixture<PaymentComponent>;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      declarations: [PaymentComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => 'course-1' } } } },
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } },
        {
          provide: CoursesService,
          useValue: {
            getCourseById: () => of({ course: { _id: 'course-1', title: 'Paid Course', price: 1499, description: 'Test', code: 'CODE' } })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads the paid course details for checkout', () => {
    expect(component.course?.title).toBe('Paid Course');
    expect(component.amount).toBe(1499);
  });

  it('allows the user to choose a payment method before paying', () => {
    expect(component.selectedPaymentMethod).toBe('UPI');

    component.selectPaymentMethod('Card');

    expect(component.selectedPaymentMethod).toBe('Card');
  });

  it('uses the saved course from navigation state instead of refetching unnecessarily', () => {
    sessionStorage.setItem('paymentCourse', JSON.stringify({
      _id: 'course-1',
      title: 'Saved Course',
      price: 2199,
      description: 'Stored in session',
      instructor: 'Session Tutor',
      capacity: 25
    }));

    const coursesService = TestBed.inject(CoursesService) as any;
    const getCourseByIdSpy = spyOn(coursesService, 'getCourseById').and.callThrough();

    const newFixture = TestBed.createComponent(PaymentComponent);
    const newComponent = newFixture.componentInstance;
    newFixture.detectChanges();

    expect(newComponent.course?.title).toBe('Saved Course');
    expect(newComponent.amount).toBe(2199);
    expect(getCourseByIdSpy).not.toHaveBeenCalled();
  });
});
