import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { Courses } from './courses';
import { CoursesService } from '../services/courses';
import { AdminCoursesService } from '../admin/admin-courses.service';
import { AuthService } from '../services/auth.service';

describe('Courses', () => {
  let component: Courses;
  let fixture: ComponentFixture<Courses>;
  let currentUser: { role: string };

  beforeEach(async () => {
    currentUser = { role: 'student' };
    await TestBed.configureTestingModule({
      declarations: [Courses],
      imports: [CommonModule, FormsModule, ReactiveFormsModule],
      providers: [
        { provide: CoursesService, useValue: { getCourses: () => of({ courses: [] }), enrollInCourse: () => of({}) } },
        { provide: AdminCoursesService, useValue: { createCourse: () => of({}), updateCourse: () => of({}), deleteCourse: () => of({}) } },
        { provide: AuthService, useValue: { getUser: () => currentUser, getToken: () => null } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Courses);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows course management controls to admins only', () => {
    expect(fixture.nativeElement.querySelector('.catalog-heading button')).toBeNull();

    currentUser = { role: 'admin' };
    fixture.detectChanges();

    const addButton: HTMLButtonElement | null = fixture.nativeElement.querySelector('.catalog-heading button');
    expect(addButton).not.toBeNull();
    addButton?.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#catalog-editor-title')?.textContent).toContain('Add a course');
  });
});
