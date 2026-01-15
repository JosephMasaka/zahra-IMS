import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: number;
  name?: string;
  username: string;
  email: string;
  role: string;
  tenant_id: number | null;
  avatar?: string;
}

interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: {
    id: number;
    username: string;
    email: string;
    role: string;
    tenant_id: number | null;
    avatar?: string;
  };
  permissions?: string[];
  roles?: string[];
  avatar?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl;

  private permissions: string[] = [];
  private currentUserSubject = new BehaviorSubject<LoginResponse['user'] | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  private http = inject(HttpClient);

  constructor() {
    const storedUser = sessionStorage.getItem('user');
    const storedPerms = sessionStorage.getItem('permissions');

    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
    if (storedPerms) {
      this.permissions = JSON.parse(storedPerms);
    }
  }

  /** --------------------------
   *  Auth
   * -------------------------- */
  login(credentials: { email: string; password: string; remember_me: boolean }) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap(res => this.handleAuthSuccess(res))
    );
  }

  refreshToken() {
    const token = this.getAccessToken();
    return this.http.post<any>(
      `${this.apiUrl}/auth/refresh`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    ).pipe(
      tap(res => this.saveAccessToken(res.access_token, res.expires_in))
    );
  }

  get isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }

  logout() {
    const isImpersonating = sessionStorage.getItem('impersonated') === 'true';

    if (isImpersonating) {
      this.stopImpersonation().subscribe({
        next: () => this.cleanSession(),
        error: () => this.cleanSession()
      });
    } else {
      this.cleanSession();
    }
  }

  private cleanSession() {
    sessionStorage.clear();
    this.currentUserSubject.next(null); // 🔹 notify subscribers (Navbar updates immediately)
    window.location.href = '/login';
  }

  /** --------------------------
   *  Impersonation
   * -------------------------- */
  loginAs(userId: number) {
    const token = this.getAccessToken();
    return this.http.post<any>(
      `${this.apiUrl}/auth/login-as`,
      { user_id: userId },
      { headers: { Authorization: `Bearer ${token}` } }
    ).pipe(
      tap(res => {
        this.handleAuthSuccess(res);
        sessionStorage.setItem('impersonated', 'true');
        sessionStorage.setItem('impersonated_by', res.impersonated_by);
        sessionStorage.setItem('admin_token', res.admin_token);
        this.currentUserSubject.next(res.user); // 🔹 notify subscribers
      })
    );
  }

  stopImpersonation() {
    const adminToken = sessionStorage.getItem('admin_token');
    if (!adminToken) {
      console.error('No admin token found');
      return this.http.post<any>(`${this.apiUrl}/noop`, {}); // dummy fail-safe
    }

    return this.http.post<any>(`${this.apiUrl}/auth/stop-impersonation`, { admin_token: adminToken })
      .pipe(
        tap(res => {
          this.handleAuthSuccess(res);
          sessionStorage.removeItem('impersonated');
          sessionStorage.removeItem('impersonated_by');
          sessionStorage.removeItem('admin_token');
          this.currentUserSubject.next(res.user); // 🔹 notify subscribers
        })
      );
  }

  /** --------------------------
   *  Helpers
   * -------------------------- */
  private handleAuthSuccess(res: any) {
    this.saveAccessToken(res.access_token, res.expires_in);
    sessionStorage.setItem('user', JSON.stringify(res.user));

    if (res.permissions) {
      this.permissions = res.permissions;
      sessionStorage.setItem('permissions', JSON.stringify(res.permissions));
    }

    this.currentUserSubject.next(res.user); // 🔹 keep navbar in sync
  }

  private saveAccessToken(token: string, expiresIn: number) {
    const expiryTime = Date.now() + expiresIn * 1000;
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('expires_in', expiryTime.toString());
  }

  getAccessToken(): string | null {
    return sessionStorage.getItem('token');
  }

  hasPermission(permission: string): boolean {
    return this.permissions.includes(permission);
  }

  /** expose current user value */
  get currentUser() {
    return this.currentUserSubject.value;
  }
}
