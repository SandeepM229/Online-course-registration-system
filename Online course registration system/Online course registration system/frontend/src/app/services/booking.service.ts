import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from './auth.service';

export interface BookingCourse {
  _id: string;
  title: string;
  description: string;
  instructor: string;
  duration: number;
  price: number;
  category?: string;
}

export interface StudentBooking {
  _id: string;
  courseId: BookingCourse | null;
  bookedAt: string;
  status: 'active' | 'cancelled';
  notes?: string;
}

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly endpoint = 'http://localhost:3000/bookings';

  constructor(private http: HttpClient, private authService: AuthService) {}

  createBooking(courseId: string): Observable<any> {
    return this.http.post<any>(this.endpoint, { courseId }, {
      headers: this.authHeaders()
    });
  }

  getBookings(): Observable<{ count: number; bookings: StudentBooking[] }> {
    return this.http.get<any>(this.endpoint, {
      headers: this.authHeaders()
    }).pipe(
      map((response) => {
        const bookings = Array.isArray(response?.bookings) ? response.bookings : [];
        return {
          count: Number(response?.count ?? bookings.length ?? 0),
          bookings
        };
      })
    );
  }

  cancelBooking(id: string): Observable<any> {
    return this.http.delete<any>(`${this.endpoint}/${id}`, {
      headers: this.authHeaders()
    });
  }

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken() ?? ''}`
    });
  }
}
