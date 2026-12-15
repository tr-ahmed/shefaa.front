import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  const token = auth.token();
  let cloned = req;
  if (token && req.url.startsWith(environment.apiBaseUrl)) {
    cloned = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  return next(cloned).pipe(
    catchError(err => {
      if (err.status === 401 && !req.url.includes('/auth/login') && !req.url.includes('/auth/logout')) {
        auth.logout();
      }
      return throwError(() => err);
    })
  );
};