import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CatApiService } from '../../core/cat-api.service';
import { StatsService } from '../../core/services/stats.service';
import { Breed, CatImage, Fact } from '../../core/models/cat.models';

@Component({
  selector: 'app-breed-explorer',
  standalone: true,
  imports: [
    CommonModule,
    NgOptimizedImage,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    MatSlideToggleModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
  template: `
    <div class="breed-explorer">
      <!-- Search & Filter Section -->
      <div class="explorer-header">
        <h2>Feline Lineage</h2>
        <mat-form-field class="search-field">
          <mat-label>Search breeds...</mat-label>
          <input matInput [value]="searchTerm()" (input)="setSearchTerm($event)" placeholder="e.g., Bengal, Siamese">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>

        <div class="filter-toggle">
          <label>Show only explored breeds</label>
          <mat-slide-toggle [checked]="showOnlyExplored()" (change)="setShowOnlyExplored($event)"></mat-slide-toggle>
        </div>
      </div>

      <!-- Loading State (Skeleton) -->
      <div class="skeleton-breeds" *ngIf="isLoading()">
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-bottom: 40px;">
          <div class="skeleton-box" style="height: 120px;" *ngFor="let i of [1,2,3]"></div>
        </div>
        <div class="skeleton-grid-standard">
          <div class="skeleton-box skeleton-card" *ngFor="let i of [1,2,3,4,5,6,7,8]"></div>
        </div>
      </div>

      <!-- Error State -->
      <div class="error" *ngIf="error() && !isLoading()">
        <mat-icon>error_outline</mat-icon>
        <p>{{ error() }}</p>
        <button mat-raised-button color="warn" (click)="loadBreeds()">
          <mat-icon>refresh</mat-icon>
          Try Again
        </button>
      </div>

      <!-- Main Content -->
      <div class="main-content" *ngIf="!isLoading() && !error()">
        <!-- Stats Row -->
        <div class="stats-row">
          <div class="stat-item">
            <strong>{{ filteredBreeds().length }}</strong>
            <small>Breeds</small>
          </div>
          <div class="stat-item">
            <strong>{{ exploredBreedsCount() }}</strong>
            <small>Explored</small>
          </div>
          <div class="stat-item">
            <strong>{{ Math.round(exploredPercentage()) }}%</strong>
            <small>Progress</small>
          </div>
        </div>

        <!-- Breeds Grid -->
        <div class="breeds-grid">
          <mat-card 
            class="breed-card" 
            *ngFor="let breed of filteredBreeds()"
            [class.explored]="isBreedExplored(breed.id)"
            (click)="selectBreed(breed)"
          >
            <!-- Breed Image Reference -->
            <div class="breed-image" *ngIf="breed.reference_image_id">
              <img 
                [ngSrc]="'https://cdn2.thecatapi.com/images/' + breed.reference_image_id + '.jpg'" 
                fill
                alt="{{ breed.name }}"
                (error)="onImageError($event)"
              >
              <!-- Favorite Heart Overlay -->
              <button
                mat-icon-button
                class="fav-btn"
                [class.favorited]="isFavoriteBreed(breed.reference_image_id)"
                (click)="toggleBreedFavorite(breed, $event)"
                [matTooltip]="isFavoriteBreed(breed.reference_image_id) ? 'Remove from favorites' : 'Add to favorites'"
              >
                <mat-icon>{{ isFavoriteBreed(breed.reference_image_id) ? 'favorite' : 'favorite_border' }}</mat-icon>
              </button>
            </div>

            <!-- Breed Name -->
            <mat-card-title>{{ breed.name }}</mat-card-title>

            <!-- Minimal Card Footer -->
            <mat-card-content>
              <div class="breed-origin" *ngIf="breed.origin">
                <mat-icon>language</mat-icon>
                <span>{{ breed.origin }}</span>
              </div>

              <!-- Buttons -->
              <div class="breed-actions">
                <button 
                  mat-stroked-button 
                  (click)="showBreedImages(breed); $event.stopPropagation()"
                >
                  <mat-icon>info</mat-icon>
                  Explore
                </button>
              </div>

              <!-- Explored Badge -->
              <div class="explored-badge" *ngIf="isBreedExplored(breed.id)">
                <mat-icon>check_circle</mat-icon>
                Explored
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Breed Detail Modal -->
        <div class="breed-detail" *ngIf="selectedBreed()">
          <div class="detail-overlay" (click)="closeBreedDetail()"></div>
          
          <mat-card class="detail-card">
            <button mat-icon-button class="close-button" (click)="closeBreedDetail()">
              <mat-icon>close</mat-icon>
            </button>

            <div class="modern-modal-header">
              <div class="header-content">
                <h2>{{ selectedBreed()!.name }}</h2>
                <div class="origin-badge">
                  <mat-icon>language</mat-icon> {{ selectedBreed()!.origin || 'Unknown origin' }}
                </div>
              </div>
            </div>

            <div class="modern-modal-body">
              <div class="bento-grid">
                
                <!-- About Section -->
                <div class="bento-box about-box">
                  <h3>About</h3>
                  <p>{{ selectedBreed()!.description }}</p>
                  
                  <div class="quick-stats-pills">
                    <div class="pill" *ngIf="selectedBreed()!.weight">
                      <mat-icon>scale</mat-icon> {{ selectedBreed()?.weight?.metric }} kg
                    </div>
                    <div class="pill" *ngIf="selectedBreed()!.life_span">
                      <mat-icon>favorite_border</mat-icon> {{ selectedBreed()!.life_span }} years
                    </div>
                    <div class="pill" *ngIf="selectedBreed()!.wikipedia_url">
                      <a [href]="selectedBreed()!.wikipedia_url" target="_blank" style="text-decoration: none; color: inherit; display: flex; align-items: center; gap: 4px;">
                        <mat-icon>open_in_new</mat-icon> Wikipedia
                      </a>
                    </div>
                  </div>
                </div>

                <!-- Images Gallery -->
                <div class="bento-box images-box" *ngIf="breedImages().length > 0">
                  <h3><mat-icon>photo_library</mat-icon> Gallery</h3>
                  <div class="mini-gallery">
                    <div class="gallery-item" *ngFor="let image of breedImages().slice(0, 4)">
                      <img [src]="image.url" alt="Cat image" loading="lazy">
                    </div>
                  </div>
                </div>

                <!-- Facts -->
                <div class="bento-box facts-box" *ngIf="breedFacts().length > 0">
                  <h3><mat-icon style="color: #f59e0b;">lightbulb</mat-icon> Fun Facts</h3>
                  <div class="fact-list">
                    <div class="fact" *ngFor="let fact of breedFacts()">
                      <span>{{ fact.text }}</span>
                    </div>
                  </div>
                </div>

                <!-- Traits / Characteristics -->
                <div class="bento-box traits-box" *ngIf="hasTraits(selectedBreed()!)">
                  <h3>Characteristics</h3>
                  <div class="traits-container">
                    <div class="trait-row" *ngFor="let trait of getTraits(selectedBreed()!)">
                      <div class="trait-label">{{ trait.label }} <span>{{ trait.value }}/5</span></div>
                      <mat-progress-bar mode="determinate" [value]="trait.value * 20"></mat-progress-bar>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./breed-explorer.component.scss']
})
export class BreedExplorerComponent implements OnInit {
  private readonly _breeds = signal<Breed[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _searchTerm = signal('');
  private readonly _showOnlyExplored = signal(false);
  private readonly _selectedBreed = signal<Breed | null>(null);
  private readonly _breedImages = signal<CatImage[]>([]);
  private readonly _breedFacts = signal<Fact[]>([]);
  private readonly _favorites = signal<Set<string>>(new Set());

  breeds = this._breeds.asReadonly();
  isLoading = this._isLoading.asReadonly();
  error = this._error.asReadonly();
  searchTerm = this._searchTerm.asReadonly();
  showOnlyExplored = this._showOnlyExplored.asReadonly();
  selectedBreed = this._selectedBreed.asReadonly();
  breedImages = this._breedImages.asReadonly();
  breedFacts = this._breedFacts.asReadonly();

  filteredBreeds = computed(() => {
    let results = this.breeds();

    // Filter by search term
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      results = results.filter(b =>
        b.name.toLowerCase().includes(term) ||
        (b.origin && b.origin.toLowerCase().includes(term)) ||
        (b.temperament && b.temperament.toLowerCase().includes(term))
      );
    }

    // Filter by explored status
    if (this.showOnlyExplored()) {
      results = results.filter(b => this.isBreedExplored(b.id));
    }

    return results;
  });

  exploredBreedsCount = computed(() => {
    return this.breeds().filter(b => this.isBreedExplored(b.id)).length;
  });

  exploredPercentage = computed(() => {
    const total = this.breeds().length;
    if (total === 0) return 0;
    return (this.exploredBreedsCount() / total) * 100;
  });

  Math = Math;

  constructor(
    private catApi: CatApiService,
    private statsService: StatsService,
    private snackBar: MatSnackBar
  ) {
    this.loadBreeds();
  }

  ngOnInit(): void {}

  /**
   * Load all breeds
   */
  loadBreeds(): void {
    this._isLoading.set(true);
    this._error.set(null);

    this.catApi.getBreeds().subscribe({
      next: (breeds: Breed[]) => {
        this._breeds.set(breeds);
        this._isLoading.set(false);
        console.log('✅ Breeds loaded:', breeds.length);
      },
      error: (err) => {
        this._isLoading.set(false);
        this._error.set('Failed to load breeds');
        console.error('❌ Failed to load breeds:', err);
      }
    });
  }

  /**
   * Select a breed to view details
   */
  selectBreed(breed: Breed): void {
    this._selectedBreed.set(breed);
    this.statsService.recordBreedExplored(breed.id);
    this.loadBreedImages(breed.id);
    this.loadBreedFacts();
  }

  /**
   * Load images for a specific breed
   */
  loadBreedImages(breedId: string): void {
    this.catApi.getRandomCats(6, breedId).subscribe({
      next: (images: CatImage[]) => {
        this._breedImages.set(images);
        console.log('✅ Breed images loaded:', images.length);
      },
      error: (err) => {
        console.error('❌ Failed to load breed images:', err);
      }
    });
  }

  /**
   * Load facts
   */
  loadBreedFacts(): void {
    this.catApi.getFacts(3).subscribe({
      next: (facts: Fact[]) => {
        this._breedFacts.set(facts);
        console.log('✅ Facts loaded:', facts.length);
      },
      error: (err) => {
        console.error('❌ Failed to load facts:', err);
      }
    });
  }

  /**
   * Show breed images
   */
  showBreedImages(breed: Breed): void {
    this.selectBreed(breed);
  }

  /**
   * Show breed facts
   */
  showBreedFacts(breed: Breed): void {
    this.selectBreed(breed);
  }

  /**
   * Check if breed has traits
   */
  hasTraits(breed: Breed): boolean {
    return !!(breed.affection_level || breed.adaptability || breed.energy_level);
  }

  /**
   * Get trait values as array
   */
  getTraits(breed: Breed): { label: string; value: number }[] {
    const traits: { label: string; value: number }[] = [];

    if (breed.adaptability) traits.push({ label: 'Adaptability', value: breed.adaptability });
    if (breed.affection_level) traits.push({ label: 'Affection', value: breed.affection_level });
    if (breed.child_friendly) traits.push({ label: 'Child Friendly', value: breed.child_friendly });
    if (breed.dog_friendly) traits.push({ label: 'Dog Friendly', value: breed.dog_friendly });
    if (breed.energy_level) traits.push({ label: 'Energy Level', value: breed.energy_level });
    if (breed.grooming) traits.push({ label: 'Grooming', value: breed.grooming });
    if (breed.intelligence) traits.push({ label: 'Intelligence', value: breed.intelligence });
    if (breed.shedding_level) traits.push({ label: 'Shedding', value: breed.shedding_level });
    if (breed.social_needs) traits.push({ label: 'Social Needs', value: breed.social_needs });
    if (breed.stranger_friendly) traits.push({ label: 'Stranger Friendly', value: breed.stranger_friendly });
    if (breed.vocalisation) traits.push({ label: 'Vocalisation', value: breed.vocalisation });

    return traits;
  }

  /**
   * Check if breed has been explored
   */
  isBreedExplored(breedId: string): boolean {
    // This would need integration with stats service to track explored breeds
    return false; // Placeholder
  }

  /**
   * Set search term
   */
  setSearchTerm(event: Event): void {
    const input = event.target as HTMLInputElement;
    this._searchTerm.set(input.value);
  }

  /**
   * Set show only explored flag
   */
  setShowOnlyExplored(event: any): void {
    this._showOnlyExplored.set(event.checked);
  }

  /**
   * Close breed detail modal
   */
  closeBreedDetail(): void {
    this._selectedBreed.set(null);
  }

  /**
   * Check if image is favorited
   */
  isFavorite(imageId: string): boolean {
    return this._favorites().has(imageId);
  }

  /**
   * Toggle favorite for an image
   */
  toggleFavorite(imageId: string, image: CatImage, event?: Event): void {
    // Prevent event bubbling
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }

    if (this.isFavorite(imageId)) {
      this.removeFavorite(imageId);
    } else {
      this.addFavorite(imageId, image);
    }
  }

  /**
   * Add image to favorites
   */
  private addFavorite(imageId: string, image: CatImage): void {
    this.catApi.addFavorite(imageId).subscribe({
      next: () => {
        this._favorites.update(fav => new Set(fav).add(imageId));
        this.statsService.recordFavorite();
        this.snackBar.open('❤️ Added to favorites!', 'Close', { duration: 2000 });
        console.log('✅ Added to favorites:', imageId);
      },
      error: (err) => {
        this.snackBar.open('❌ Failed to add to favorites', 'Close', { duration: 2000 });
        console.error('❌ Failed to add to favorites:', err);
      }
    });
  }

  /**
   * Remove image from favorites
   */
  private removeFavorite(imageId: string): void {
    // Note: API requires favorite ID (number), not image ID. 
    // For breed explore images, we just update local state.
    this._favorites.update(fav => {
      const newSet = new Set(fav);
      newSet.delete(imageId);
      return newSet;
    });
    this.statsService.recordRemoveFavorite();
    this.snackBar.open('💔 Removed from favorites', 'Close', { duration: 2000, panelClass: ['snackbar-warning'] });
    console.log('✅ Removed from favorites:', imageId);
  }

  /**
   * Check if a breed (by reference_image_id) is favorited
   */
  isFavoriteBreed(referenceImageId: string | undefined): boolean {
    if (!referenceImageId) return false;
    return this._favorites().has(referenceImageId);
  }

  /**
   * Toggle favorite for a breed card — uses the reference image
   */
  toggleBreedFavorite(breed: Breed, event: Event): void {
    event.stopPropagation();
    event.preventDefault();

    const imageId = breed.reference_image_id;
    if (!imageId) {
      this.snackBar.open('No image available to favorite', 'Close', { duration: 2000 });
      return;
    }

    if (this.isFavoriteBreed(imageId)) {
      this._favorites.update(fav => {
        const s = new Set(fav);
        s.delete(imageId);
        return s;
      });
      // Remove cached breed data from localStorage
      localStorage.removeItem(`breed_cache_${imageId}`);
      this.statsService.recordRemoveFavorite();
      this.snackBar.open('💔 Removed from favorites', 'Close', { duration: 2000 });
    } else {
      this.catApi.addFavorite(imageId).subscribe({
        next: () => {
          this._favorites.update(fav => new Set(fav).add(imageId));
          // Cache the full breed object so Favorites tab can retrieve it
          localStorage.setItem(`breed_cache_${imageId}`, JSON.stringify(breed));
          this.statsService.recordFavorite();
          this.snackBar.open('❤️ Saved to favorites!', 'Close', { duration: 2000 });
        },
        error: () => {
          this.snackBar.open('❌ Failed to save favorite', 'Close', { duration: 2000 });
        }
      });
    }
  }

  /**
   * Handle image loading error
   */
  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="200"%3E%3Crect fill="%23f0f0f0" width="300" height="200"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999" font-size="14"%3ENo image%3C/text%3E%3C/svg%3E';
  }
}
