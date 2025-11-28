import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ActivityValidation } from '@core/models/ActivityValidation';
import { environment } from 'environments/environment.development';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class GlobalService {

  public baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * GET simple + paramètres optionnels
   */
  get(name: string, params?: any): Observable<any> {
    return this.http.get(`${this.baseUrl}/${name}`, { params }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  get2(endpoint: string): Observable<any> {
    console.log('Appel GET à l\'endpoint :', `${this.baseUrl}/${endpoint}`);
    return this.http.get<any>(`${this.baseUrl}/${endpoint}`).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  getId(name: string, id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${name}/${id}`).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  getById(name: string, id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/${name}/${id}`).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  post(name: string, object: Object): Observable<Object> {
    return this.http.post(`${this.baseUrl}/${name}`, object).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  postId(name: string, iduser: number, object: Object): Observable<Object> {
    return this.http.post(`${this.baseUrl}/${name}/${iduser}`, object).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  update(name: string, id: number, object: Object): Observable<Object> {
    return this.http.patch(`${this.baseUrl}/${name}/${id}`, object).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  updateId(name: string, id: number, iduser: number, object: Object): Observable<Object> {
    return this.http.patch(`${this.baseUrl}/${name}/${id}/${iduser}`, object).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  updateEntity(name: string, id: number, object: Object): Observable<Object> {
    return this.http.put(`${this.baseUrl}/${name}/${id}`, object);
  }

  delete(name: string, id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${name}/${id}`).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  uploadParticipants(id: number, file: File, toListeDebut: boolean) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('toListeDebut', toListeDebut.toString());

    const url = `${environment.uploadUrl}/etape/${id}/participants/upload`;

    return this.http.post(url, formData).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = 'Une erreur inconnue est survenue';

    if (error instanceof HttpErrorResponse) {
      if (error.error instanceof ErrorEvent) {
        errorMessage = `Erreur réseau : ${error.error.message}`;
      } else {
        if (error.error && typeof error.error === 'object' && error.error.message) {
          errorMessage = error.error.message;
        } else if (typeof error.error === 'string') {
          try {
            const parsed = JSON.parse(error.error);
            errorMessage = parsed.message || error.statusText || 'Erreur serveur';
          } catch (e) {
            errorMessage = error.error || error.statusText || 'Erreur serveur';
          }
        } else {
          switch (error.status) {
            case 403:
              errorMessage = 'Accès interdit';
              break;
            case 404:
              errorMessage = 'Ressource non trouvée';
              break;
            case 500:
              errorMessage = 'Erreur interne du serveur';
              break;
            case 0:
              errorMessage = 'Erreur de connexion';
              break;
            default:
              errorMessage = error.statusText || `Erreur HTTP ${error.status}`;
          }
        }
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    }

    return throwError(() => new Error(errorMessage));
  }

  extractMessageFromError(error: any): string {
    if (error instanceof Error) {
      return error.message;
    }

    if (error instanceof HttpErrorResponse) {
      if (error.error && typeof error.error === 'object' && error.error.message) {
        return error.error.message;
      }
      return error.message || error.statusText || 'Erreur serveur';
    }

    return error?.message || 'Erreur inconnue';
  }

  createValidation(validation: ActivityValidation, fichier?: File): Observable<ActivityValidation> {
    const formData = new FormData();
    if (fichier) formData.append('fichier', fichier);
    formData.append('validation', new Blob([JSON.stringify(validation)], { type: 'application/json' }));

    return this.http.post<ActivityValidation>(`${this.baseUrl}/activitevalidation/create`, formData);
  }

  getActivitesBySuperviseur(superviseurId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/activite/superviseur/${superviseurId}`);
  }

  getActivitesEnAttenteBySuperviseur(superviseurId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/activite/superviseur/${superviseurId}/attente`);
  }

  getFichierUrl(id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/activitevalidation/{id}/fichier`);
  }

  getValidationFileResponse(validationId: number): Observable<HttpResponse<Blob>> {
    return this.http.get(`${this.baseUrl}/activitevalidation/${validationId}/fichier`, {
      observe: 'response',
      responseType: 'blob'
    });
  }
}
