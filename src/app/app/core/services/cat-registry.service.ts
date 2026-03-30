import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

export interface RegistryCat {
  id?: string;
  name: string;
  age: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class CatRegistryService {
  private readonly baseUrl = 'https://gps6cdg7h9.execute-api.eu-central-1.amazonaws.com/prod';
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  constructor(private http: HttpClient) {}

  /**
   * List all cats or a specific one by ID
   */
  listCats(id?: string): Observable<RegistryCat[] | RegistryCat> {
    let params = new HttpParams();
    if (id) {
      params = params.set('id', id);
    }
    return this.http.get<RegistryCat[] | RegistryCat>(`${this.baseUrl}/list`, { params })
      .pipe(catchError(this.handleError));
  }

  /**
   * Create a new cat entry
   */
  createCat(cat: RegistryCat): Observable<any> {
    // Explicitly pick only required fields to avoid API errors
    const payload = {
      name: cat.name,
      age: cat.age,
      description: cat.description
    };
    return this.http.post(`${this.baseUrl}/create`, payload, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * Update an existing cat entry
   */
  updateCat(id: string, cat: RegistryCat): Observable<any> {
    const payload = {
      name: cat.name,
      age: cat.age,
      description: cat.description
    };
    const params = new HttpParams().set('id', id);
    return this.http.put(`${this.baseUrl}/update`, payload, { params, headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * Delete a cat entry
   */
  deleteCat(id: string): Observable<any> {
    const params = new HttpParams().set('id', id);
    return this.http.delete(`${this.baseUrl}/delete`, { params })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('📦 Cat Registry Error:', error);
    let message = 'Operation failed. Please try again.';
    if (error.error?.message) {
      message = error.error.message;
    } else if (error.message) {
      message = error.message;
    }
    return throwError(() => new Error(message));
  }
}
