import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Course } from '../models/course.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CoursesService {
  private readonly apiUrl = 'http://localhost:3000/courses';
  private readonly enrollUrl = 'http://localhost:3000/enrollments';

  constructor(private http: HttpClient, private authService: AuthService) { }

  getCourses(): Observable<{ courses: Course[] }> {
    return this.http.get<{ courses: Course[] }>(`${this.apiUrl}/getall`, {
      headers: this.authHeaders()
    });
  }

  getCourseById(id: string): Observable<{ course: Course }> {
    return this.http.get<{ course: Course }>(`${this.apiUrl}/getbyid/${id}`, {
      headers: this.authHeaders()
    });
  }

  searchCourses(query: string): Observable<{ courses: Course[] }> {
    const params = new HttpParams().set('title', query);
    return this.http.get<{ courses: Course[] }>(`${this.apiUrl}/search`, {
      headers: this.authHeaders(),
      params
    });
  }

  enrollInCourse(courseId: string): Observable<any> {
    return this.http.post<any>(this.enrollUrl, { courseId }, {
      headers: this.authHeaders()
    });
  }

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken() ?? ''}`
    });
  }
}
