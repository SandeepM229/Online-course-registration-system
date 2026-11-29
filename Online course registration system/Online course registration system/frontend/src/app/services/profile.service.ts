import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface ProfileUpdate {
  firstName: string;
  lastName: string;
  age: number | null;
  password?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private readonly baseUrl = 'http://localhost:3000/users';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getProfile(id: string): Observable<{ success: boolean; user: any }> {
    return this.http.get<{ success: boolean; user: any }>(`${this.baseUrl}/${id}`, { headers: this.headers() });
  }

  updateProfile(id: string, payload: ProfileUpdate): Observable<{ success: boolean; user: any }> {
    return this.http.put<{ success: boolean; user: any }>(`${this.baseUrl}/${id}`, payload, { headers: this.headers() });
  }

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.authService.getToken() ?? ''}` });
  }
}
