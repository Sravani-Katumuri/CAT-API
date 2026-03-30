import { Component, OnInit, signal, HostListener } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CatApiService } from '../../core/cat-api.service';
import { StatsService } from '../../core/services/stats.service';
import { VotingHistoryService } from '../../core/services/voting-history.service';
import { CatImage, Breed, Category } from '../../core/models/cat.models';

@Component({
  selector: 'app-discover',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NgOptimizedImage,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatSnackBarModule
  ],
  template: `
    <div class="discover-container">
      <!-- Filters -->
      <div class="filters-section">
        <h2>Discover Endless Cats</h2>
        <div class="filters">
          <mat-form-field appearance="outline">
            <mat-select [value]="selectedBreedId()" (selectionChange)="onBreedFilterChange($event)" placeholder="Filter by Breed">
              <mat-option value="">All Breeds</mat-option>
              <mat-option *ngFor="let breed of breeds()" [value]="breed.id">
                {{ breed.name }}
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-select [value]="selectedCategoryId()" (selectionChange)="onCategoryFilterChange($event)" placeholder="Filter by Category">
              <mat-option value="">All Categories</mat-option>
              <mat-option *ngFor="let category of categories()" [value]="category.id">
                {{ category.name }}
              </mat-option>
            </mat-select>
          </mat-form-field>

          <button mat-flat-button color="primary" (click)="refreshCats()">
            <mat-icon>refresh</mat-icon> Refresh
          </button>
          <button mat-stroked-button (click)="clearFilters()">
            <mat-icon>clear_all</mat-icon> Clear
          </button>
          
          <div class="upload-btn-wrapper">
            <button mat-flat-button color="accent" (click)="fileInput.click()" [disabled]="isUploading()">
              <mat-icon>{{ isUploading() ? 'hourglass_empty' : 'cloud_upload' }}</mat-icon>
              {{ isUploading() ? 'Uploading...' : 'Contribute Cat' }}
            </button>
            <input #fileInput type="file" (change)="onFileSelected($event)" accept="image/*" style="display: none">
          </div>
        </div>
      </div>

      <!-- Loading State (Skeleton) -->
      <div class="skeleton-grid-standard" *ngIf="isLoading() && cats().length === 0">
        <div class="skeleton-box skeleton-card" *ngFor="let i of [1,2,3,4,5,6,7,8,9,10,11,12]"></div>
      </div>

      <!-- Error State -->
      <div class="error" *ngIf="error() && !isLoading()">
        <mat-icon color="warn">error_outline</mat-icon>
        <p>{{ error() }}</p>
        <button mat-stroked-button color="warn" (click)="refreshCats()">
          <mat-icon>refresh</mat-icon> Try Again
        </button>
      </div>

      <!-- Masonry Grid of Cats -->
      <div class="cat-grid" *ngIf="cats().length > 0">
        <div class="cat-card-wrapper" *ngFor="let cat of cats(); let i = index" [style.animation-delay.ms]="(i % 12) * 50">
          <mat-card class="cat-card" [class.favorite]="isFavorite(cat.id)">
            <!-- Image with overlay -->
            <div class="image-container">
              <img 
                [ngSrc]="cat.url" 
                [width]="cat.width"
                [height]="cat.height"
                [alt]="getBreedNames(cat)"
                priority
              >
              <div class="image-overlay">
                <button mat-mini-fab 
                  [color]="isFavorite(cat.id) ? 'warn' : ''"
                  (click)="toggleFavorite(cat.id, cat, $event)">
                  <mat-icon>{{ isFavorite(cat.id) ? 'favorite' : 'favorite_border' }}</mat-icon>
                </button>
              </div>
            </div>

            <!-- Card Content -->
            <mat-card-content *ngIf="(cat.breeds && cat.breeds.length > 0) || (cat.categories && cat.categories.length > 0)">
              <!-- Breeds -->
              <div class="breeds" *ngIf="cat.breeds && cat.breeds.length > 0">
                <mat-chip-set>
                  <mat-chip *ngFor="let breed of cat.breeds" (click)="filterByBreed(breed.id)">
                    {{ breed.name }}
                  </mat-chip>
                </mat-chip-set>
              </div>

              <!-- Categories -->
              <div class="categories" *ngIf="cat.categories && cat.categories.length > 0">
                <mat-chip-set>
                  <mat-chip *ngFor="let category of cat.categories" (click)="filterByCategory(category.id)">
                    {{ category.name }}
                  </mat-chip>
                </mat-chip-set>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>

      <!-- Infinite Scroll Loading State (Appending) -->
      <div class="skeleton-grid-standard" *ngIf="isAppending()" style="margin-top: 24px; margin-bottom: 40px;">
        <div class="skeleton-box skeleton-card" *ngFor="let i of [1,2,3,4]"></div>
      </div>

      <!-- No Results -->
      <div class="no-results" *ngIf="!isLoading() && !error() && cats().length === 0">
        <mat-icon>search_off</mat-icon>
        <h3>No cats match your current filters!</h3>
        <p>Try clearing them or refreshing.</p>
      </div>
    </div>
  `,
  styleUrls: ['./discover.component.scss']
})
export class DiscoverComponent implements OnInit {
  // API Data
  private readonly _cats = signal<CatImage[]>([]);
  private readonly _breeds = signal<Breed[]>([]);
  private readonly _categories = signal<Category[]>([]);
  private readonly _favorites = signal<Set<string>>(new Set());

  // UI State
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _selectedBreedId = signal<string>('');
  private readonly _selectedCategoryId = signal<string>('');

  // Public signals
  cats = this._cats.asReadonly();
  breeds = this._breeds.asReadonly();
  categories = this._categories.asReadonly();
  favorites = this._favorites.asReadonly();
  isLoading = this._isLoading.asReadonly();
  error = this._error.asReadonly();
  selectedBreedId = this._selectedBreedId.asReadonly();
  selectedCategoryId = this._selectedCategoryId.asReadonly();
  isAppending = signal(false);
  isUploading = signal(false);

  constructor(
    private catApi: CatApiService,
    private statsService: StatsService,
    private snackBar: MatSnackBar
  ) {
    this.loadInitialData();
    this.loadFavorites();
  }

  ngOnInit(): void {}

  private loadInitialData(): void {
    this.catApi.getBreeds().subscribe({
      next: (breeds) => this._breeds.set(breeds),
      error: () => this._error.set('Failed to load breeds')
    });

    this.catApi.getCategories().subscribe({
      next: (categories) => this._categories.set(categories),
      error: () => console.error('Failed to load categories')
    });

    this.refreshCats();
  }

  refreshCats(): void {
    this._isLoading.set(true);
    this._cats.set([]); // Force main skeleton to appear
    this._error.set(null);

    this.catApi.getRandomCats(12, this._selectedBreedId() || undefined, this._selectedCategoryId() || undefined).subscribe({
      next: (cats) => {
        this._cats.set(cats);
        this._isLoading.set(false);
      },
      error: () => {
        this._isLoading.set(false);
        this._error.set('Failed to load cats. Please try again.');
      }
    });
  }

  loadMoreCats(): void {
    this.isAppending.set(true);
    this.catApi.getRandomCats(12, this._selectedBreedId() || undefined, this._selectedCategoryId() || undefined).subscribe({
      next: (newCats) => {
        this._cats.update(curr => [...curr, ...newCats]);
        this.isAppending.set(false);
      },
      error: () => {
        this.isAppending.set(false);
        this.snackBar.open('Failed to load more cats', 'Close', { duration: 3000 });
      }
    });
  }

  @HostListener('window:scroll')
  onScroll() {
    if (this._isLoading() || this.isAppending()) return;
    
    // Calculate if we've reached near bottom
    const pos = (document.documentElement.scrollTop || document.body.scrollTop) + document.documentElement.offsetHeight;
    const max = document.documentElement.scrollHeight;
    
    // Margin of 800px before reaching bottom
    if (pos > max - 800) {
      this.loadMoreCats();
    }
  }

  onBreedChanged(): void {
    const breedId = this._selectedBreedId();
    if (breedId) this.statsService.recordBreedExplored(breedId);
    this.refreshCats();
  }

  onBreedFilterChange(event: any): void {
    this._selectedBreedId.set(event.value);
    this.onBreedChanged();
  }

  onCategoryChanged(): void {
    const categoryId = parseInt(this._selectedCategoryId(), 10);
    if (!isNaN(categoryId)) this.statsService.recordCategoryExplored(categoryId);
    this.refreshCats();
  }

  onCategoryFilterChange(event: any): void {
    this._selectedCategoryId.set(event.value);
    this.onCategoryChanged();
  }

  clearFilters(): void {
    this._selectedBreedId.set('');
    this._selectedCategoryId.set('');
    this.refreshCats();
  }

  filterByBreed(breedId: string): void {
    this._selectedBreedId.set(breedId);
    this.onBreedChanged();
  }

  filterByCategory(categoryId: number): void {
    this._selectedCategoryId.set(categoryId.toString());
    this.onCategoryChanged();
  }

  toggleFavorite(imageId: string, cat: CatImage, event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    if (this.isFavorite(imageId)) {
      this.removeFavorite(imageId);
    } else {
      this.addFavorite(imageId, cat);
    }
  }

  private addFavorite(imageId: string, cat: CatImage): void {
    this.catApi.addFavorite(imageId).subscribe({
      next: () => {
        this._favorites.update(fav => new Set(fav).add(imageId));
        this.statsService.recordFavorite();
        this.snackBar.open('❤️ Added to favorites!', 'Close', { duration: 2000, panelClass: ['snackbar-success'] });
      },
      error: () => {
        this.snackBar.open('❌ Failed to add favorite', 'Close', { duration: 2000, panelClass: ['snackbar-error'] });
      }
    });
  }

  private removeFavorite(imageId: string): void {
    this._favorites.update(fav => {
      const newSet = new Set(fav);
      newSet.delete(imageId);
      return newSet;
    });
    this.statsService.recordRemoveFavorite();
    this.snackBar.open('Removed from favorites', 'Close', { duration: 2000 });
  }

  isFavorite(imageId: string): boolean {
    return this._favorites().has(imageId);
  }

  private loadFavorites(): void {
    this.catApi.getFavorites().subscribe({
      next: (favorites) => {
        const idSet = new Set(favorites.map((f: any) => f.image.id));
        this._favorites.set(idSet);
      }
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.uploadImage(file);
    }
  }

  private uploadImage(file: File): void {
    // Basic validation
    if (file.size > 10 * 1024 * 1024) {
      this.snackBar.open('File too large (Max 10MB)', 'Close', { duration: 3000 });
      return;
    }

    this.isUploading.set(true);
    this.catApi.uploadImage(file).subscribe({
      next: (res) => {
        this.isUploading.set(false);
        this.snackBar.open('🎉 Cat uploaded successfully! It will appear after moderation.', 'Close', { 
          duration: 5000,
          panelClass: ['snackbar-success']
        });
        this.refreshCats();
      },
      error: (err) => {
        this.isUploading.set(false);
        this.snackBar.open('❌ Upload failed: ' + (err.message || 'Error'), 'Close', { 
          duration: 4000,
          panelClass: ['snackbar-error']
        });
      }
    });
  }

  getBreedNames(cat: CatImage): string {
    return cat.breeds?.map(b => b.name).join(', ') || 'Random Cat';
  }
}
