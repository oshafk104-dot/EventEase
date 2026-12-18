import { HttpInterceptorFn } from '@angular/common/http';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/**
 * Centralised error handling: logs the server's JSON error body and re-throws
 * so components can surface a user-friendly message.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred';
      if (error.error && typeof error.error === 'object' && error.error.message) {
        message = error.error.message;
      } else if (error.status === 0) {
        message = 'Cannot reach the backend API. Is the Spring Boot server running on port 8080?';
      }
      console.error('API error', error.status, error.error);
      return throwError(() => ({ status: error.status, message }));
    })
  );
};
