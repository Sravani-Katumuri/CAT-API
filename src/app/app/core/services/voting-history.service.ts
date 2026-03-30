import { Injectable, Signal, signal, computed, effect } from '@angular/core';
import { VotingHistory } from '../models/cat.models';

/**
 * Voting history tracking service using Angular Signals
 * Maintains chronological record of all votes
 */
@Injectable({
  providedIn: 'root'
})
export class VotingHistoryService {
  private readonly _votingHistory = signal<VotingHistory[]>([]);
  readonly votingHistory = this._votingHistory.asReadonly();

  readonly votingCount = computed(() => this._votingHistory().length);
  
  readonly likeCount = computed(() =>
    this._votingHistory().filter(v => v.vote === 1).length
  );

  readonly dislikeCount = computed(() =>
    this._votingHistory().filter(v => v.vote === 0).length
  );

  readonly likePercentage = computed(() => {
    const total = this.votingCount();
    return total > 0 ? Math.round((this.likeCount() / total) * 100) : 0;
  });

  readonly recentVotes = computed(() =>
    this._votingHistory().slice(-10).reverse()
  );

  constructor() {
    this.loadFromStorage();
    this.setupPersistence();
  }

  /**
   * Add a vote to history
   */
  addVote(imageId: string, imageUrl: string, vote: 0 | 1, breeds?: string[]): void {
    const votingRecord: VotingHistory = {
      imageId,
      imageUrl,
      vote,
      timestamp: new Date(),
      breeds
    };

    this._votingHistory.update(history => [...history, votingRecord]);
  }

  /**
   * Get voting history for a specific image
   */
  getImageVotingHistory(imageId: string): VotingHistory[] {
    return this._votingHistory().filter(v => v.imageId === imageId);
  }

  /**
   * Get voting history for a specific breed
   */
  getBreedVotingHistory(breedId: string): VotingHistory[] {
    return this._votingHistory().filter(v =>
      v.breeds && v.breeds.includes(breedId)
    );
  }

  /**
   * Get voting trend for last N votes
   */
  getVotingTrend(limit: number = 10): { timestamp: Date; vote: 0 | 1 }[] {
    return this._votingHistory()
      .slice(-limit)
      .map(({ timestamp, vote }) => ({ timestamp, vote }));
  }

  /**
   * Get voting statistics
   */
  getStatistics(): {
    totalVotes: number;
    likes: number;
    dislikes: number;
    likePercentage: number;
    dislikePercentage: number;
  } {
    const total = this.votingCount();
    const likes = this.likeCount();
    const dislikes = this.dislikeCount();

    return {
      totalVotes: total,
      likes,
      dislikes,
      likePercentage: total > 0 ? Math.round((likes / total) * 100) : 0,
      dislikePercentage: total > 0 ? Math.round((dislikes / total) * 100) : 0
    };
  }

  /**
   * Clear all voting history
   */
  clearHistory(): void {
    this._votingHistory.set([]);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('catAppVotingHistory');
    }
  }

  /**
   * Setup persistence to localStorage
   */
  private setupPersistence(): void {
    const isBrowser = typeof localStorage !== 'undefined';

    if (isBrowser) {
      effect(() => {
        const history = this._votingHistory().map(v => ({
          ...v,
          timestamp: v.timestamp.toISOString()
        }));
        localStorage.setItem('catAppVotingHistory', JSON.stringify(history));
      });
    }
  }

  /**
   * Load voting history from localStorage
   */
  private loadFromStorage(): void {
    const isBrowser = typeof localStorage !== 'undefined';
    if (!isBrowser) return;

    try {
      const saved = localStorage.getItem('catAppVotingHistory');
      if (saved) {
        const parsed = JSON.parse(saved);
        const history = parsed.map((v: any) => ({
          ...v,
          timestamp: new Date(v.timestamp)
        }));
        this._votingHistory.set(history);
      }
    } catch (e) {
      console.warn('Failed to load voting history from localStorage', e);
    }
  }
}
