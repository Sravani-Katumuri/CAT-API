import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import {
  CatImage,
  Breed,
  Category,
  VoteRequest,
  VoteResponse,
  FavouriteRequest,
  FavouriteResponse,
  Fact
} from './models/cat.models';

@Injectable({
  providedIn: 'root'
})
export class CatApiService {
  private readonly baseUrl = 'https://api.thecatapi.com/v1';
  private readonly apiKey = 'live_GKvT8GpeOMIv8YLBlV2T16iRwe8nVV4p1oBTHtJ1IESWfDMSPkArECNWpc5E8Ekd';

  private readonly headers = new HttpHeaders({
    'x-api-key': this.apiKey,
    'Content-Type': 'application/json'
  });

  constructor(private http: HttpClient) {}

  /**
   * Get random cat images with optional filtering
   * @param limit Number of images to return (1-100)
   * @param breedIds Optional comma-separated breed IDs to filter
   * @param categoryIds Optional comma-separated category IDs to filter
   */
  getRandomCats(limit: number = 10, breedIds?: string, categoryIds?: string): Observable<CatImage[]> {
    let url = `${this.baseUrl}/images/search?limit=${Math.min(limit, 100)}&order=RANDOM`;
    
    if (breedIds) {
      url += `&breed_ids=${breedIds}`;
    }
    if (categoryIds) {
      url += `&category_ids=${categoryIds}`;
    }

    return this.http.get<CatImage[]>(url, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * Get a specific image by ID
   */
  getImageById(imageId: string): Observable<CatImage> {
    return this.http.get<CatImage>(`${this.baseUrl}/images/${imageId}`, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * Get all available cat breeds
   */
  getBreeds(): Observable<Breed[]> {
    return this.http.get<Breed[]>(`${this.baseUrl}/breeds`, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * Get all available categories
   */
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * Get random cat facts
   * @param limit Number of facts to return
   */
  getFacts(limit: number = 5): Observable<Fact[]> {
    return this.http.get<Fact[]>(`${this.baseUrl}/facts?limit=${Math.min(limit, 100)}`, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * Submit a vote for a cat image
   * @param imageId The image ID to vote on
   * @param value 1 for like, 0 for dislike
   */
  voteCat(imageId: string, value: 0 | 1): Observable<VoteResponse> {
    const payload: VoteRequest = { image_id: imageId, value };
    return this.http.post<VoteResponse>(`${this.baseUrl}/votes`, payload, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * Add an image to favorites
   */
  addFavorite(imageId: string): Observable<FavouriteResponse> {
    const payload: FavouriteRequest = { image_id: imageId };
    return this.http.post<FavouriteResponse>(`${this.baseUrl}/favourites`, payload, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * Get all favorite images
   */
  getFavorites(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/favourites`, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * Get all votes submitted by the user
   */
  getVotes(limit: number = 20): Observable<VoteResponse[]> {
    return this.http.get<VoteResponse[]>(`${this.baseUrl}/votes?limit=${limit}&order=DESC`, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * Upload a cat image
   * @param file The file to upload
   */
  uploadImage(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    
    // For file uploads, we don't set Content-Type: application/json
    const uploadHeaders = new HttpHeaders({
      'x-api-key': this.apiKey
    });

    return this.http.post(`${this.baseUrl}/images/upload`, formData, { headers: uploadHeaders })
      .pipe(catchError(this.handleError));
  }

  /**
   * Remove a favorite image
   * @param favouriteId The favorite ID to remove (not the image ID)
   */
  removeFavorite(favouriteId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.baseUrl}/favourites/${favouriteId}`,
      { headers: this.headers }
    ).pipe(catchError(this.handleError));
  }

  /**
   * Handle HTTP errors gracefully
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'An unknown error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    
    console.error('🐱 Cat API Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}