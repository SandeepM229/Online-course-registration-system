import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

export interface EnrolledCourse {
  _id: string;
  title: string;
  description: string;
  instructor: string;
  duration: number;
  price: number;
  capacity: number;
  category?: string;
}

export interface StudentEnrollment {
  _id: string;
  courseId: EnrolledCourse | null;
  enrolledAt: string;
  status: 'active' | 'cancelled';
}

@Injectable({ providedIn: 'root' })
export class StudentDashboardService {
  private readonly endpoint = 'http://localhost:3000/enrollments';

  constructor(private http: HttpClient, private authService: AuthService) {}

  cancelEnrollment(id: string): Observable<any> {
    return this.http.delete<any>(`${this.endpoint}/${id}`, {
      headers: new HttpHeaders({ Authorization: `Bearer ${this.authService.getToken() ?? ''}` })
    });
  }

  getEnrollments(): Observable<{ count: number; enrollments: StudentEnrollment[] }> {
    return this.http.get<any>(this.endpoint, {
      headers: new HttpHeaders({
        Authorization: `Bearer ${this.authService.getToken() ?? ''}`
      })
    }).pipe(
      map((response) => {
        const enrollments = Array.isArray(response?.enrollments) ? response.enrollments : [];
        return {
          count: Number(response?.count ?? enrollments.length ?? 0),
          enrollments
        };
      })
    );
  }
}