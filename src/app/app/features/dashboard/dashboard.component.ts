import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatGridListModule } from '@angular/material/grid-list';
import * as canvasConfetti from 'canvas-confetti';
import { StatsService } from '../../core/services/stats.service';
import { VotingHistoryService } from '../../core/services/voting-history.service';
import { CatApiService } from '../../core/cat-api.service';
import { Fact, VoteResponse } from '../../core/models/cat.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    NgOptimizedImage,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatGridListModule
  ],
  template: `
    <div class="dashboard">
      <header class="dashboard-header animate-fade-up">
        <h1 class="creative-title">Unleash Your Inner Explorer!</h1>
        <p>Your ultimate feline discovery statistics mapped out</p>
      </header>

      <!-- Loading State (Skeleton) -->
      <div class="skeleton-dashboard" *ngIf="isLoading()">
        <div class="skeleton-box" style="height: 160px; border-radius: 24px; margin-bottom: 32px; width: 100%;"></div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; margin-bottom: 32px;">
          <div class="skeleton-box" style="height: 180px;" *ngFor="let i of [1,2,3]"></div>
        </div>
        <div class="skeleton-box" style="height: 400px; width: 100%;"></div>
      </div>

      <!-- Main Stats Cards -->
      <div class="stats-grid overlap-grid" *ngIf="!isLoading()">
        <!-- Votes Card -->
        <mat-card class="stat-card">
          <mat-card-header>
            <mat-icon class="stat-icon votes">how_to_vote</mat-icon>
            <mat-card-title>Total Votes</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-value">{{ statsService.totalVotes() }}</div>
            <mat-progress-bar 
              mode="determinate" 
              [value]="Math.min((statsService.totalVotes() / 250) * 100, 100)"
            ></mat-progress-bar>
            <small>{{ Math.min(statsService.totalVotes(), 250) }} / 250 to Mega Hunter</small>
          </mat-card-content>
        </mat-card>

        <!-- Favorites Card -->
        <mat-card class="stat-card">
          <mat-card-header>
            <mat-icon class="stat-icon favorites">favorite</mat-icon>
            <mat-card-title>Favorites</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-value">{{ statsService.totalFavorites() }}</div>
            <mat-progress-bar 
              mode="determinate" 
              [value]="Math.min((statsService.totalFavorites() / 100) * 100, 100)"
            ></mat-progress-bar>
            <small>{{ Math.min(statsService.totalFavorites(), 100) }} / 100 to Super Collector</small>
          </mat-card-content>
        </mat-card>

        <!-- Points Card -->
        <mat-card class="stat-card">
          <mat-card-header>
            <mat-icon class="stat-icon points">stars</mat-icon>
            <mat-card-title>Points</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-value">{{ statsService.userPoints() }}</div>
            <small class="points-hint">Earn points through actions and achievements</small>
          </mat-card-content>
        </mat-card>

        <!-- Likes % Card -->
        <mat-card class="stat-card">
          <mat-card-header>
            <mat-icon class="stat-icon likes">thumb_up</mat-icon>
            <mat-card-title>Like Rate</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-value">{{ votingHistoryService.likePercentage() }}%</div>
            <mat-progress-bar 
              mode="determinate" 
              [value]="votingHistoryService.likePercentage()"
              style="margin-top: -8px; margin-bottom: 12px; border-radius: 4px; height: 6px;"
            ></mat-progress-bar>
            <div class="stat-breakdown" style="display: flex; justify-content: space-between; margin-top: 12px;">
              <div class="breakdown-item" style="color: #10b981; display: flex; align-items: center; gap: 4px;">
                <mat-icon style="font-size: 18px; width: 18px; height: 18px;">thumb_up</mat-icon>
                <strong>{{ votingHistoryService.likeCount() }}</strong>
              </div>
              <div class="breakdown-item" style="color: #ef4444; display: flex; align-items: center; gap: 4px;">
                <mat-icon style="font-size: 18px; width: 18px; height: 18px;">thumb_down</mat-icon>
                <strong>{{ votingHistoryService.dislikeCount() }}</strong>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Breeds Explored Card -->
        <mat-card class="stat-card">
          <mat-card-header>
            <mat-icon class="stat-icon breeds">pets</mat-icon>
            <mat-card-title>Breeds Explored</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-value">{{ statsService.uniqueBreedsExplored() }}</div>
            <mat-progress-bar 
              mode="determinate" 
              [value]="(statsService.uniqueBreedsExplored() / 67) * 100"
            ></mat-progress-bar>
            <small>{{ statsService.uniqueBreedsExplored() }} / 67 breeds explored</small>
          </mat-card-content>
        </mat-card>

        <!-- Categories Explored Card -->
        <mat-card class="stat-card">
          <mat-card-header>
            <mat-icon class="stat-icon categories">category</mat-icon>
            <mat-card-title>Categories</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-value">{{ statsService.uniqueCategoriesExplored() }}</div>
            <mat-progress-bar 
              mode="determinate" 
              [value]="(statsService.uniqueCategoriesExplored() / 5) * 100"
            ></mat-progress-bar>
            <small>{{ statsService.uniqueCategoriesExplored() }} / 5 categories</small>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Achievements Section -->
      <div class="achievements-section" *ngIf="!isLoading()">
        <h2>
          <mat-icon>emoji_events</mat-icon>
          Achievements
        </h2>
        <p class="achievements-subtitle">Unlock badges by completing challenges</p>

        <div class="achievements-grid">
          <div class="achievement-card" *ngFor="let achievement of statsService.achievements()">
            <div class="achievement-icon" [class.unlocked]="achievement.unlocked">
              {{ achievement.icon }}
            </div>
            <h3>{{ achievement.name }}</h3>
            <p>{{ achievement.description }}</p>
            <div class="achievement-badge" *ngIf="achievement.unlocked">
              <mat-icon>check_circle</mat-icon>
              <small>Unlocked</small>
            </div>
            <div class="achievement-locked" *ngIf="!achievement.unlocked">
              <mat-icon>lock</mat-icon>
              <small>Locked</small>
            </div>
          </div>
        </div>

        <div class="achievements-summary">
          <strong>{{ statsService.unlockedAchievements() }} / {{ statsService.achievements().length }} Achievements Unlocked</strong>
          <mat-progress-bar 
            mode="determinate" 
            [value]="(statsService.unlockedAchievements() / statsService.achievements().length) * 100"
          ></mat-progress-bar>
        </div>
      </div>

      <!-- Fun Facts (Using GET /facts) -->
      <div class="facts-section animate-fade-in" *ngIf="!isLoading() && facts().length > 0">
        <h2>
          <mat-icon>lightbulb</mat-icon>
          Daily Feline Facts
        </h2>
        <div class="facts-container">
          <div class="fact-card" *ngFor="let fact of facts()">
            <p>{{ fact.text }}</p>
            <div class="fact-footer">
              <mat-icon>info_outline</mat-icon>
              <span>Verified Cat Fact</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="recent-activity-section" *ngIf="!isLoading() && votingHistoryService.recentVotes().length > 0">
        <h2>
          <mat-icon>history</mat-icon>
          Recent Votes
        </h2>
        
        <div class="activity-timeline">
          <div class="timeline-item" *ngFor="let vote of votingHistoryService.recentVotes() | slice:0:5">
            <div class="timeline-marker" [class.liked]="vote.vote === 1"></div>
            <div class="timeline-content">
              <div class="vote-info">
                <span class="vote-badge" [class.liked]="vote.vote === 1">
                  {{ vote.vote === 1 ? '👍 Liked' : '👎 Disliked' }}
                </span>
                <small class="time">{{ getTimeAgo(vote.timestamp) }}</small>
              </div>
              <img [ngSrc]="vote.imageUrl" width="48" height="48" alt="Voted cat" class="thumbnail">
            </div>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="actions-section" *ngIf="!isLoading()">
        <button mat-raised-button color="primary">
          <mat-icon>arrow_forward</mat-icon>
          Continue Exploring
        </button>
        <button mat-stroked-button (click)="exportStats()">
          <mat-icon>download</mat-icon>
          Export Stats
        </button>
        <button mat-stroked-button color="warn" (click)="resetStats()">
          <mat-icon>restart_alt</mat-icon>
          Reset Stats
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  Math = Math;
  isLoading = signal(true);
  facts = signal<Fact[]>([]);
  apiVotes = signal<VoteResponse[]>([]);

  constructor(
    public statsService: StatsService,
    public votingHistoryService: VotingHistoryService,
    private catApi: CatApiService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    // Fetch Facts
    this.catApi.getFacts(10).subscribe({
      next: (facts) => this.facts.set(facts),
      error: (err) => console.error('Facts error:', err)
    });

    // Fetch Global Votes
    this.catApi.getVotes(10).subscribe({
      next: (votes) => this.apiVotes.set(votes),
      error: (err) => console.error('Votes error:', err)
    });

    // Artificial delay for loading states
    setTimeout(() => {
      this.isLoading.set(false);
      
      if (this.statsService.unlockedAchievements() > 0) {
        const confettiFn = canvasConfetti as any;
        const fire = confettiFn.default ? confettiFn.default : confettiFn;
        fire({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#ec4899', '#facc15', '#10b981']
        });
      }
    }, 1200);
  }

  /**
   * Get time ago string
   */
  getTimeAgo(date: Date): string {
    const now = new Date();
    const diff = (now.getTime() - new Date(date).getTime()) / 1000;

    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  }

  /**
   * Export stats to JSON
   */
  exportStats(): void {
    const stats = {
      timestamp: new Date().toISOString(),
      stats: {
        totalVotes: this.statsService.totalVotes(),
        totalFavorites: this.statsService.totalFavorites(),
        userPoints: this.statsService.userPoints(),
        breedsExplored: this.statsService.uniqueBreedsExplored(),
        categoriesExplored: this.statsService.uniqueCategoriesExplored(),
        votingBreakdown: this.statsService.votingBreakdown(),
        achievements: this.statsService.achievements().length,
        achievementsUnlocked: this.statsService.unlockedAchievements()
      }
    };

    const json = JSON.stringify(stats, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cat-app-stats-${new Date().getTime()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Reset all stats
   */
  resetStats(): void {
    if (confirm('⚠️ Are you sure you want to reset all stats? This cannot be undone!')) {
      this.statsService.resetStats();
      this.votingHistoryService.clearHistory();
      console.log('✅ Stats reset');
    }
  }
}
