import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { CoursesService } from './courses';

describe('CoursesService', () => {
  let service: CoursesService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(CoursesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
