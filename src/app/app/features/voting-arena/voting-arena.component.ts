import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CatApiService } from '../../core/cat-api.service';
import { StatsService } from '../../core/services/stats.service';
import { VotingHistoryService } from '../../core/services/voting-history.service';
import { CatImage } from '../../core/models/cat.models';

type SwipeDirection = 'left' | 'right' | null;

@Component({
  selector: 'app-voting-arena',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="voting-arena">
      <!-- Stats Header -->
      <div class="stats-header">
        <div class="stat">
          <mat-icon>thumb_up</mat-icon>
          <span>{{ votingHistoryService.likeCount() }}</span>
        </div>
        <div class="stat">
          <mat-icon>thumb_down</mat-icon>
          <span>{{ votingHistoryService.dislikeCount() }}</span>
        </div>
        <div class="stat">
          <mat-icon>local_fire_department</mat-icon>
          <span>{{ votingHistoryService.likePercentage() }}%</span>
        </div>
      </div>

      <!-- Loading State (Skeleton) -->
      <div class="cards-container" *ngIf="isLoading()">
        <div class="card-wrapper">
          <mat-card class="voting-card">
            <div class="skeleton-box" style="height: 400px; width: 100%; border-radius: 0;"></div>
            <mat-card-content class="card-info-content" style="padding: 24px;">
              <div class="skeleton-text" style="width: 50%; height: 24px;"></div>
            </mat-card-content>
            <mat-card-actions class="voting-actions" style="padding: 16px;">
              <div class="skeleton-box" style="height: 48px; flex: 1; border-radius: 100px;"></div>
              <div class="skeleton-box" style="height: 48px; flex: 1; border-radius: 100px;"></div>
            </mat-card-actions>
          </mat-card>
        </div>
      </div>

      <!-- Error State -->
      <div class="error" *ngIf="error() && !isLoading()">
        <mat-icon color="warn">error_outline</mat-icon>
        <p>{{ error() }}</p>
        <button mat-raised-button color="warn" (click)="loadCats()">
          <mat-icon>refresh</mat-icon> Try Again
        </button>
      </div>

      <!-- Voting Cards -->
      <div class="cards-container" *ngIf="!isLoading() && !error()">
        <!-- Stack Preview (next cards) -->
        <div class="stack-preview" *ngIf="cats().length > 1">
          <div class="preview-card" *ngFor="let cat of cats() | slice:1:3">
            <img [src]="cat.url" alt="Next cat" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.6;">
          </div>
        </div>

        <!-- Current Card -->
        <div 
          class="card-wrapper" 
          *ngIf="currentCat()"
        >
          <mat-card 
            class="voting-card"
            [class.swiping-left]="swipeDirection() === 'left'"
            [class.swiping-right]="swipeDirection() === 'right'"
          >
            <!-- Cat Image -->
            <div class="card-image">
              <img 
                [src]="currentCat()!.url" 
                style="width: 100%; height: 100%; object-fit: cover;"
                [alt]="getBreedNames(currentCat()!)"
                loading="eager"
              >
              <div class="breed-badge" *ngIf="currentCat() && currentCat()!.breeds && currentCat()!.breeds!.length > 0">
                <small>{{ currentCat()!.breeds![0].name }}</small>
              </div>
            </div>

            <!-- Card Info -->
            <mat-card-content class="card-info-content">
              <span>Are you a fan?</span>
            </mat-card-content>

            <!-- Voting Buttons -->
            <mat-card-actions class="voting-actions">
              <button 
                mat-flat-button 
                class="dislike-btn"
                (click)="vote(0)"
              >
                <mat-icon>close</mat-icon> Nope
              </button>
              <button 
                mat-flat-button 
                class="like-btn"
                (click)="vote(1)"
              >
                <mat-icon>favorite</mat-icon> Like
              </button>
            </mat-card-actions>
          </mat-card>
        </div>

        <!-- No More Cards -->
        <div class="no-more-cards" *ngIf="cats().length === 0">
          <mat-icon>verified</mat-icon>
          <h3>You're all caught up!</h3>
          <button mat-flat-button color="primary" (click)="loadCats()">
            <mat-icon>refresh</mat-icon> Load More Cats
          </button>
        </div>
      </div>

      <!-- Progress -->
      <div class="progress" *ngIf="!isLoading() && !error() && totalCards() > 0">
        <small>{{ cardsVoted() }} / {{ totalCards() }} evaluated</small>
        <div class="progress-bar" [style.width.%]="progressPercentage()"></div>
      </div>
    </div>
  `,
  styleUrls: ['./voting-arena.component.scss']
})
export class VotingArenaComponent implements OnInit {
  private readonly _cats = signal<CatImage[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _cardsVoted = signal(0);
  private readonly _swipeDirection = signal<SwipeDirection>(null);

  cats = this._cats.asReadonly();
  isLoading = this._isLoading.asReadonly();
  error = this._error.asReadonly();
  cardsVoted = this._cardsVoted.asReadonly();
  swipeDirection = this._swipeDirection.asReadonly();

  currentCat = computed(() => this.cats()[0]);
  totalCards = computed(() => this._cardsVoted() + this.cats().length);
  progressPercentage = computed(() => {
    const total = this.totalCards();
    return total > 0 ? (this.cardsVoted() / total) * 100 : 0;
  });

  constructor(
    private catApi: CatApiService,
    private statsService: StatsService,
    public votingHistoryService: VotingHistoryService,
    private snackBar: MatSnackBar
  ) {
    this.loadCats();
  }

  ngOnInit(): void {}

  loadCats(): void {
    this._isLoading.set(true);
    this._error.set(null);

    this.catApi.getRandomCats(10).subscribe({
      next: (cats: CatImage[]) => {
        this._cats.set(cats);
        this._isLoading.set(false);
        this._cardsVoted.set(0);
      },
      error: () => {
        this._isLoading.set(false);
        this._error.set('Failed to load cats. Please try again.');
      }
    });
  }

  vote(value: 0 | 1): void {
    const cat = this.currentCat();
    if (!cat) return;

    this.playSound(value === 1 ? 'like' : 'dislike');
    this._swipeDirection.set(value === 1 ? 'right' : 'left');

    const catId = cat.id;
    const catUrl = cat.url;
    const catBreeds = cat.breeds;

    // Advance UI immediately
    setTimeout(() => {
      this._cats.update(cats => cats.slice(1));
      this._cardsVoted.update(c => c + 1);
      this._swipeDirection.set(null);

      if (this.cats().length < 3 && this.cats().length > 0) {
        this.loadMoreCats();
      }
    }, 300); // Wait for swipe animation

    // Perform API call in background
    this.catApi.voteCat(catId, value).subscribe({
      next: () => {
        this.statsService.recordVote(value);
        this.votingHistoryService.addVote(catId, catUrl, value, catBreeds?.map(b => b.id));
        if (catBreeds) {
          catBreeds.forEach(b => this.statsService.recordBreedExplored(b.id));
        }
      },
      error: () => {
        this.snackBar.open('Vote sync failed, but moved to next card', 'Close', { duration: 2000 });
      }
    });
  }

  private loadMoreCats(): void {
    this.catApi.getRandomCats(5).subscribe({
      next: (cats: CatImage[]) => {
        this._cats.update(existing => [...existing, ...cats]);
      }
    });
  }

  getBreedNames(cat: CatImage): string {
    return cat.breeds?.map(b => b.name).join(', ') || 'Random Cat';
  }

  private playSound(type: 'like' | 'dislike'): void {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      if (type === 'like') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
      } else {
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(300, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.15);
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.15);
      }
    } catch(e) { }
  }
}
