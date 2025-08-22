import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

import { AuthResponse } from '../interfaces/auth.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'https://localhost:7186/api';
  private tokenSubject = new BehaviorSubject<string | null>(sessionStorage.getItem('token'));
  public token$ = this.tokenSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/Auth/login`, { username, password })
      .pipe(
        tap(response => {
          sessionStorage.setItem('token', response.token);
          this.tokenSubject.next(response.token);
        })
      );
  }

  logout(): void {
    sessionStorage.removeItem('token');
    this.tokenSubject.next(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    const token = this.tokenSubject.value;
    if (!token) return false;
    
    try {
      const jwtData = JSON.parse(atob(token.split('.')[1]));
      const expires = new Date(jwtData.exp * 1000);
      return expires > new Date();
    } catch {
      return false;
    }
  }

  getToken(): string | null {
    return this.tokenSubject.value;
  }
}
