import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of, tap } from 'rxjs';
import { API_URL } from '../api-config';

export interface PortalUser { username: string; role: 'ADMIN' | 'ATTENDEE'; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  readonly user = signal<PortalUser | null>(null);

  check() {
    if (this.user()) return of(true);
    return this.http.get<PortalUser>(API_URL + '/auth/session').pipe(
      tap(user => this.user.set(user)), map(() => true), catchError(() => of(false))
    );
  }

  login(username: string, password: string) {
    return this.http.post<PortalUser>(API_URL + '/auth/login', { username, password }).pipe(
      tap(user => this.user.set(user))
    );
  }

  logout() {
    return this.http.post(API_URL + '/auth/logout', {}).pipe(
      tap(() => { this.user.set(null); void this.router.navigate(['/login']); })
    );
  }

  expired() {
    this.user.set(null);
    void this.router.navigate(['/login']);
  }
}

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.check().pipe(map(ok => !ok ? router.createUrlTree(['/login']) :
    auth.user()?.role === 'ADMIN' || router.createUrlTree(['/my-events'])));
};

export const attendeeGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.check().pipe(map(ok => !ok ? router.createUrlTree(['/login']) :
    auth.user()?.role === 'ATTENDEE' || router.createUrlTree(['/dashboard'])));
};

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(API_URL)) return next(request);
  const auth = inject(AuthService);
  const secured = request.clone({
    withCredentials: true,
    setHeaders: ['GET', 'HEAD'].includes(request.method) ? {} : { 'X-Portal-Request': '1' }
  });
  return next(secured).pipe(catchError(error => {
    if (error.status === 401 && !request.url.includes('/auth/')) auth.expired();
    throw error;
  }));
};
