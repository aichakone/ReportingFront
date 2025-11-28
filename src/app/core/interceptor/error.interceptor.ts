import { AuthService } from '../service/auth.service';
import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private authenticationService: AuthService) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((err: HttpErrorResponse) => {
        
        // Gestion du 401 : token expiré ou non valide
        if (err.status === 401) {
          this.authenticationService.logout();
          location.reload();
        }

        // Sécurisation pour éviter l'erreur "Cannot read properties of null"
        let errorMessage = 'Une erreur est survenue';

        if (err?.error?.message) {
          errorMessage = err.error.message;
        } else if (err?.message) {
          errorMessage = err.message;
        } else if (err.status === 403) {
          errorMessage = 'Accès refusé';
        }

        console.error('Intercepted Error:', errorMessage);

        return throwError(() => new Error(errorMessage));
      })
    );
  }
}
