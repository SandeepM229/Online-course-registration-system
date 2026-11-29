import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

export interface AdminCourse {
  _id: string;
  title: string;
  category: string;
  description: string;
  instructor: string;
  duration: number;
  price: number;
  capacity: number;
}

export interface CoursePayload {
  title: string;
  category: string;
  description: string;
  instructor: string;
  duration: number;
  price: number;
  capacity: number;
}

interface CourseResponse {
  msg: string;
  course: AdminCourse;
}

@Injectable({ providedIn: 'root' })
export class AdminCoursesService {
  private readonly baseUrl = 'http://localhost:3000/courses';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getCourses(): Observable<{ courses: AdminCourse[] }> {
    return this.http.get<{ courses: AdminCourse[] }>(`${this.baseUrl}/getall`, {
      headers: this.authHeaders()
    });
  }

  createCourse(payload: CoursePayload): Observable<CourseResponse> {
    return this.http.post<CourseResponse>(this.baseUrl, payload, {
      headers: this.authHeaders()
    });
  }

  updateCourse(id: string, payload: CoursePayload): Observable<CourseResponse> {
    return this.http.put<CourseResponse>(`${this.baseUrl}/${id}`, payload, {
      headers: this.authHeaders()
    });
  }

  deleteCourse(id: string): Observable<{ msg: string }> {
    return this.http.delete<{ msg: string }>(`${this.baseUrl}/${id}`, {
      headers: this.authHeaders()
    });
  }

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken() ?? ''}`
    });
  }
}