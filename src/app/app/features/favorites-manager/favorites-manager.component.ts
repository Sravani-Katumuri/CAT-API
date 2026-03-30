import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { CatApiService } from '../../core/cat-api.service';
import { StatsService } from '../../core/services/stats.service';
import { CatImage } from '../../core/models/cat.models';

@Component({
  selector: 'app-favorites-manager',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatChipsModule,
    NgOptimizedImage
  ],
  template: `
    <div class="favorites-manager">
      <h2>Your Most Purrfect Picks!</h2>

      <!-- Loading State (Skeleton) -->
      <div class="skeleton-favorites" *ngIf="isLoading()">
        <div class="skeleton-box" style="height: 100px; border-radius: 24px; margin-bottom: 32px; width: 100%;"></div>
        <div class="skeleton-grid-standard">
          <div class="skeleton-box skeleton-card" *ngFor="let i of [1,2,3,4,5,6,7,8]"></div>
        </div>
      </div>

      <!-- Error State -->
      <div class="error" *ngIf="error() && !isLoading()">
        <mat-icon>error_outline</mat-icon>
        <p>{{ error() }}</p>
        <button mat-raised-button color="warn" (click)="loadFavorites()">
          <mat-icon>refresh</mat-icon>
          Try Again
        </button>
      </div>

      <!-- Content -->
      <div class="content" *ngIf="!isLoading() && !error()">
        <!-- Stats Bar -->
        <div class="stats-bar">
          <div class="stat">
            <strong>{{ favorites().length }}</strong>
            <small>Favorites</small>
          </div>
          <div class="stat">
            <strong>{{ uniqueBreeds().size }}</strong>
            <small>Breeds</small>
          </div>
          <div class="stats-actions">
            <button mat-stroked-button (click)="exportFavorites()">
              <mat-icon>download</mat-icon>
              Export
            </button>
            <button mat-stroked-button color="warn" (click)="clearAllFavorites()">
              <mat-icon>delete_sweep</mat-icon>
              Clear All
            </button>
          </div>
        </div>

        <!-- Empty State -->
        <div class="empty-state" *ngIf="favorites().length === 0">
          <mat-icon>favorite_border</mat-icon>
          <p>No favorites yet!</p>
          <p class="hint">Go to Discover or Voting Arena to add favorites</p>
        </div>

        <!-- Favorites Grid -->
        <div class="favorites-grid" *ngIf="favorites().length > 0">
          <mat-card class="favorite-card" *ngFor="let fav of favorites()">
            <!-- Image -->
            <div class="image-wrapper">
              <img [ngSrc]="fav.image.url" fill alt="Favorite cat" priority>
              <button mat-icon-button class="remove-btn" (click)="removeFavorite(fav.id)">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <!-- Breed Name always visible -->
            <div class="card-footer">
              <div class="breed-name">
                <ng-container *ngIf="fav.image.breeds && fav.image.breeds.length > 0; else unknownBreed">
                  <mat-icon>pets</mat-icon>
                  <span>{{ fav.image.breeds[0].name }}</span>
                </ng-container>
                <ng-template #unknownBreed>
                  <mat-icon>help_outline</mat-icon>
                  <span>Unknown Breed</span>
                </ng-template>
              </div>
              <div class="card-actions">
                <button mat-icon-button (click)="openDetails(fav)" title="View Details">
                  <mat-icon>info</mat-icon>
                </button>
                <button mat-icon-button (click)="downloadImage(fav.image)" title="Download">
                  <mat-icon>download</mat-icon>
                </button>
              </div>
            </div>
          </mat-card>
        </div>
      </div>
    </div>

    <!-- ===== DETAILS MODAL ===== -->
    <div class="detail-overlay-wrapper" *ngIf="selectedFav()">
      <div class="detail-backdrop" (click)="closeDetails()"></div>
      <div class="detail-modal">

        <!-- Close -->
        <button mat-icon-button class="modal-close" (click)="closeDetails()">
          <mat-icon>close</mat-icon>
        </button>

        <!-- Hero Image -->
        <div class="modal-hero">
          <img [src]="selectedFav()!.image.url" alt="Favorite cat" class="modal-image">
          <div class="modal-header-overlay">
            <h2>{{ getBreedName(selectedFav()!) }}</h2>
            <div class="modal-origin-badge" *ngIf="getBreed(selectedFav()!)?.origin">
              <mat-icon>language</mat-icon>
              {{ getBreed(selectedFav()!)?.origin }}
            </div>
          </div>
        </div>

        <!-- Body -->
        <div class="modal-body">

          <!-- Info Pills -->
          <div class="info-pills">
            <div class="info-pill" *ngIf="getBreed(selectedFav()!)?.life_span">
              <mat-icon>favorite_border</mat-icon>
              <span>{{ getBreed(selectedFav()!)?.life_span }} years</span>
            </div>
            <div class="info-pill" *ngIf="getBreed(selectedFav()!)?.weight?.metric">
              <mat-icon>scale</mat-icon>
              <span>{{ getBreed(selectedFav()!)?.weight?.metric }} kg</span>
            </div>
            <div class="info-pill">
              <mat-icon>photo</mat-icon>
              <span>{{ selectedFav()!.image.width }} × {{ selectedFav()!.image.height }}</span>
            </div>
          </div>

          <!-- Description -->
          <div class="modal-section" *ngIf="getBreed(selectedFav()!)?.description">
            <h3>About</h3>
            <p>{{ getBreed(selectedFav()!)?.description }}</p>
          </div>

          <!-- Temperament -->
          <div class="modal-section" *ngIf="getBreed(selectedFav()!)?.temperament">
            <h3>Temperament</h3>
            <div class="temperament-tags">
              <span class="tag" *ngFor="let t of getTemperamentList(selectedFav()!)">{{ t }}</span>
            </div>
          </div>

          <!-- Traits -->
          <div class="modal-section" *ngIf="getTraits(selectedFav()!).length > 0">
            <h3>Characteristics</h3>
            <div class="traits-grid">
              <div class="trait-item" *ngFor="let trait of getTraits(selectedFav()!)">
                <div class="trait-header">
                  <span>{{ trait.label }}</span>
                  <strong>{{ trait.value }}/5</strong>
                </div>
                <mat-progress-bar mode="determinate" [value]="trait.value * 20"></mat-progress-bar>
              </div>
            </div>
          </div>

          <!-- No breed info fallback -->
          <div class="no-breed-info" *ngIf="!getBreed(selectedFav()!)">
            <mat-icon>info_outline</mat-icon>
            <p>No breed information available for this cat image.</p>
          </div>

          <!-- Wikipedia -->
          <div class="wiki-link" *ngIf="getBreed(selectedFav()!)?.wikipedia_url">
            <a [href]="getBreed(selectedFav()!)!.wikipedia_url" target="_blank" rel="noopener">
              <mat-icon>open_in_new</mat-icon>
              Read on Wikipedia
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./favorites-manager.component.scss']
})
export class FavoritesManagerComponent implements OnInit {
  private readonly _favorites = signal<any[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _selectedFav = signal<any | null>(null);
  private readonly _breedCache = signal<Map<string, any>>(new Map());

  favorites = this._favorites.asReadonly();
  isLoading = this._isLoading.asReadonly();
  error = this._error.asReadonly();
  selectedFav = this._selectedFav.asReadonly();

  uniqueBreeds = computed(() => {
    const breeds = new Set<string>();
    this.favorites().forEach(fav => {
      if (fav.image.breeds) {
        fav.image.breeds.forEach((b: any) => breeds.add(b.id));
      }
    });
    return breeds;
  });

  constructor(
    private catApi: CatApiService,
    private statsService: StatsService,
    private snackBar: MatSnackBar
  ) {
    this.loadFavorites();
  }

  ngOnInit(): void {}

  loadFavorites(): void {
    this._isLoading.set(true);
    this._error.set(null);
    this.catApi.getFavorites().subscribe({
      next: (favorites: any[]) => {
        // Hydrate breed data from localStorage cache for breed-favorited images
        const hydratedFavs = favorites.map(fav => {
          if (!fav.image.breeds || fav.image.breeds.length === 0) {
            const cached = localStorage.getItem(`breed_cache_${fav.image.id}`);
            if (cached) {
              try {
                const breed = JSON.parse(cached);
                return { ...fav, image: { ...fav.image, breeds: [breed] } };
              } catch { /* ignore parse error */ }
            }
          }
          return fav;
        });
        this._favorites.set(hydratedFavs);
        this._isLoading.set(false);
      },
      error: () => {
        this._isLoading.set(false);
        this._error.set('Failed to load favorites');
      }
    });
  }

  removeFavorite(favoriteId: number): void {
    this.catApi.removeFavorite(favoriteId).subscribe({
      next: () => {
        this._favorites.update(favs => favs.filter(f => f.id !== favoriteId));
        this.statsService.recordRemoveFavorite();
        this.snackBar.open('Removed from favorites', 'Close', { duration: 2000 });
      },
      error: () => {
        this.snackBar.open('Failed to remove favorite', 'Close', { duration: 2000 });
      }
    });
  }

  clearAllFavorites(): void {
    if (confirm('Are you sure you want to remove all favorites?')) {
      this._favorites().forEach(fav => this.removeFavorite(fav.id));
    }
  }

  exportFavorites(): void {
    const data = {
      timestamp: new Date().toISOString(),
      count: this.favorites().length,
      favorites: this.favorites().map(fav => ({
        id: fav.image.id,
        url: fav.image.url,
        breeds: fav.image.breeds?.map((b: any) => b.name) || [],
        dimensions: `${fav.image.width} x ${fav.image.height}`
      }))
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cat-favorites-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    this.snackBar.open('Favorites exported!', 'Close', { duration: 2000 });
  }

  downloadImage(image: CatImage): void {
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `cat-${image.id}.jpg`;
    link.click();
    this.snackBar.open('Downloading...', 'Close', { duration: 2000 });
  }

  openDetails(fav: any): void {
    this._selectedFav.set(fav);
  }

  closeDetails(): void {
    this._selectedFav.set(null);
  }

  getBreed(fav: any): any | null {
    return fav?.image?.breeds?.[0] ?? null;
  }

  getBreedName(fav: any): string {
    return this.getBreed(fav)?.name ?? 'Unknown Breed';
  }

  getTemperamentList(fav: any): string[] {
    const temperament = this.getBreed(fav)?.temperament;
    if (!temperament) return [];
    return temperament.split(',').map((t: string) => t.trim());
  }

  getTraits(fav: any): { label: string; value: number }[] {
    const breed = this.getBreed(fav);
    if (!breed) return [];
    const traits: { label: string; value: number }[] = [];
    if (breed.adaptability)      traits.push({ label: 'Adaptability',      value: breed.adaptability });
    if (breed.affection_level)   traits.push({ label: 'Affection',         value: breed.affection_level });
    if (breed.child_friendly)    traits.push({ label: 'Child Friendly',    value: breed.child_friendly });
    if (breed.dog_friendly)      traits.push({ label: 'Dog Friendly',      value: breed.dog_friendly });
    if (breed.energy_level)      traits.push({ label: 'Energy Level',      value: breed.energy_level });
    if (breed.grooming)          traits.push({ label: 'Grooming',          value: breed.grooming });
    if (breed.intelligence)      traits.push({ label: 'Intelligence',      value: breed.intelligence });
    if (breed.shedding_level)    traits.push({ label: 'Shedding',          value: breed.shedding_level });
    if (breed.social_needs)      traits.push({ label: 'Social Needs',      value: breed.social_needs });
    if (breed.stranger_friendly) traits.push({ label: 'Stranger Friendly', value: breed.stranger_friendly });
    if (breed.vocalisation)      traits.push({ label: 'Vocalisation',      value: breed.vocalisation });
    return traits;
  }

  formatDate(date: any): string {
    return new Date(date).toLocaleDateString();
  }
}
