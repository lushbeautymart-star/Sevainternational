import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../models/models';

const TOKEN_KEY = 'seva_jwt_token';
const USER_KEY = 'seva_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<User | null>(this.loadStoredUser());

  constructor(private http: HttpClient) {}

  private loadStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getToken() && !!this.currentUser();
  }

  isAdminOrStaff(): boolean {
    const role = this.currentUser()?.role;
    return role === 'ADMIN' || role === 'STAFF';
  }

  isPrimaryAdmin(): boolean {
    return this.currentUser()?.role === 'ADMIN';
  }

  login(email: string, password: string) {
    return this.http
      .post<{ accessToken: string; user: User }>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((res) => {
          localStorage.setItem(TOKEN_KEY, res.accessToken);
          localStorage.setItem(USER_KEY, JSON.stringify(res.user));
          this.currentUser.set(res.user);
        }),
      );
  }

  register(payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    companyName?: string;
    drugLicenceNumber?: string;
    requestedRole?: 'CUSTOMER' | 'STAFF';
  }) {
    return this.http
      .post<{ accessToken?: string; pendingApproval?: boolean; message?: string; user: User }>(
        `${environment.apiUrl}/auth/register`,
        payload,
      )
      .pipe(
        tap((res) => {
          if (res.accessToken) {
            localStorage.setItem(TOKEN_KEY, res.accessToken);
            localStorage.setItem(USER_KEY, JSON.stringify(res.user));
            this.currentUser.set(res.user);
          }
        }),
      );
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
  }

  forgotPassword(email: string) {
    return this.http.post<{ message: string }>(`${environment.apiUrl}/auth/forgot-password`, { email });
  }

  resetPassword(email: string, resetCode: string, newPassword: string) {
    return this.http.post<{ message: string }>(`${environment.apiUrl}/auth/reset-password`, {
      email,
      resetCode,
      newPassword,
    });
  }
}
