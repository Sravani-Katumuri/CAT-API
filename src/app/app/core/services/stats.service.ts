import { Injectable, Signal, signal, computed, effect } from '@angular/core';
import { UserStats, Achievement } from '../models/cat.models';

/**
 * User statistics and gamification service using Angular Signals
 * Tracks all user activities and unlocks achievements
 */
@Injectable({
  providedIn: 'root'
})
export class StatsService {
  // State signals
  private readonly _totalVotes = signal(0);
  private readonly _totalFavorites = signal(0);
  private readonly _breedsExplored = signal<Set<string>>(new Set());
  private readonly _categoriesExplored = signal<Set<number>>(new Set());
  private readonly _userPoints = signal(0);
  private readonly _votingBreakdown = signal({ likes: 0, dislikes: 0 });
  private readonly _achievements = signal<Map<string, Achievement>>(new Map());

  // Computed signals for reactive updates
  readonly totalVotes = this._totalVotes.asReadonly();
  readonly totalFavorites = this._totalFavorites.asReadonly();
  readonly userPoints = this._userPoints.asReadonly();
  readonly votingBreakdown = this._votingBreakdown.asReadonly();

  readonly uniqueBreedsExplored = computed(() => this._breedsExplored().size);
  readonly uniqueCategoriesExplored = computed(() => this._categoriesExplored().size);
  readonly achievements = computed(() => Array.from(this._achievements().values()));
  readonly unlockedAchievements = computed(() =>
    this.achievements().filter(a => a.unlocked).length
  );

  readonly userStats = computed((): UserStats => ({
    totalVotes: this.totalVotes(),
    totalFavorites: this.totalFavorites(),
    breedsExplored: this.uniqueBreedsExplored(),
    categoriesExplored: this.uniqueCategoriesExplored(),
    userPoints: this.userPoints(),
    votingBreakdown: this.votingBreakdown()
  }));

  constructor() {
    this.initializeAchievements();
    this.setupAchievementTracking();
    this.setupPersistence();
  }

  /**
   * Initialize default achievements
   */
  private initializeAchievements(): void {
    const defaultAchievements: Achievement[] = [
      {
        id: 'cat-voter',
        name: 'Cat Voter',
        description: 'Cast your first vote',
        icon: '🗳️',
        unlocked: false,
        progress: 0,
        maxProgress: 1
      },
      {
        id: 'cat-hunter',
        name: 'Cat Hunter',
        description: 'Cast 50 votes',
        icon: '🎯',
        unlocked: false,
        progress: 0,
        maxProgress: 50
      },
      {
        id: 'mega-hunter',
        name: 'Mega Hunter',
        description: 'Cast 250 votes',
        icon: '🏆',
        unlocked: false,
        progress: 0,
        maxProgress: 250
      },
      {
        id: 'collector',
        name: 'Collector',
        description: 'Add 25 favorites',
        icon: '💎',
        unlocked: false,
        progress: 0,
        maxProgress: 25
      },
      {
        id: 'super-collector',
        name: 'Super Collector',
        description: 'Add 100 favorites',
        icon: '👑',
        unlocked: false,
        progress: 0,
        maxProgress: 100
      },
      {
        id: 'breed-expert',
        name: 'Breed Expert',
        description: 'Explore all 67 cat breeds',
        icon: '📚',
        unlocked: false,
        progress: 0,
        maxProgress: 67
      },
      {
        id: 'category-explorer',
        name: 'Category Explorer',
        description: 'Explore all 5 categories',
        icon: '🗺️',
        unlocked: false,
        progress: 0,
        maxProgress: 5
      },
      {
        id: 'like-master',
        name: 'Like Master',
        description: 'Give 100 likes',
        icon: '❤️',
        unlocked: false,
        progress: 0,
        maxProgress: 100
      }
    ];

    const achievementMap = new Map(defaultAchievements.map(a => [a.id, a]));
    this._achievements.set(achievementMap);
  }

  /**
   * Setup automatic achievement tracking through effects
   */
  private setupAchievementTracking(): void {
    // Check for cat voter achievement
    effect(() => {
      if (this.totalVotes() >= 1) {
        this.unlockAchievement('cat-voter');
      }
      if (this.totalVotes() >= 50) {
        this.unlockAchievement('cat-hunter');
      }
      if (this.totalVotes() >= 250) {
        this.unlockAchievement('mega-hunter');
      }
    });

    // Check for collector achievement
    effect(() => {
      if (this.totalFavorites() >= 25) {
        this.unlockAchievement('collector');
      }
      if (this.totalFavorites() >= 100) {
        this.unlockAchievement('super-collector');
      }
    });

    // Check for breed expert achievement
    effect(() => {
      const breedsCount = this.uniqueBreedsExplored();
      if (breedsCount >= 67) {
        this.unlockAchievement('breed-expert');
      }
    });

    // Check for category explorer achievement
    effect(() => {
      const categoriesCount = this.uniqueCategoriesExplored();
      if (categoriesCount >= 5) {
        this.unlockAchievement('category-explorer');
      }
    });

    // Check for like master achievement
    effect(() => {
      if (this.votingBreakdown().likes >= 100) {
        this.unlockAchievement('like-master');
      }
    });
  }

  /**
   * Record a vote action
   */
  recordVote(value: 0 | 1): void {
    this._totalVotes.update(v => v + 1);
    this._userPoints.update(p => p + 10); // 10 points per vote

    const breakdown = this.votingBreakdown();
    if (value === 1) {
      this._votingBreakdown.set({ ...breakdown, likes: breakdown.likes + 1 });
      this._userPoints.update(p => p + 5); // 5 bonus points for like
    } else {
      this._votingBreakdown.set({ ...breakdown, dislikes: breakdown.dislikes + 1 });
    }
  }

  /**
   * Record a favorite action
   */
  recordFavorite(): void {
    this._totalFavorites.update(f => f + 1);
    this._userPoints.update(p => p + 25); // 25 points per favorite
  }

  /**
   * Record a removed favorite
   */
  recordRemoveFavorite(): void {
    this._totalFavorites.update(f => Math.max(0, f - 1));
    this._userPoints.update(p => Math.max(0, p - 10));
  }

  /**
   * Record breed exploration
   */
  recordBreedExplored(breedId: string): void {
    const set = this._breedsExplored();
    if (!set.has(breedId)) {
      set.add(breedId);
      this._breedsExplored.set(new Set(set));
      this._userPoints.update(p => p + 5);
    }
  }

  /**
   * Record category exploration
   */
  recordCategoryExplored(categoryId: number): void {
    const set = this._categoriesExplored();
    if (!set.has(categoryId)) {
      set.add(categoryId);
      this._categoriesExplored.set(new Set(set));
      this._userPoints.update(p => p + 10);
    }
  }

  /**
   * Unlock an achievement
   */
  private unlockAchievement(achievementId: string): void {
    const achievement = this._achievements().get(achievementId);
    if (achievement && !achievement.unlocked) {
      achievement.unlocked = true;
      achievement.unlockedAt = new Date();
      this._achievements.set(new Map(this._achievements()));
      this._userPoints.update(p => p + 100); // 100 bonus points for achievement
      console.log(`🏆 Achievement Unlocked: ${achievement.name}`);
    }
  }

  /**
   * Reset all stats (for development)
   */
  resetStats(): void {
    this._totalVotes.set(0);
    this._totalFavorites.set(0);
    this._breedsExplored.set(new Set());
    this._categoriesExplored.set(new Set());
    this._userPoints.set(0);
    this._votingBreakdown.set({ likes: 0, dislikes: 0 });
    this.initializeAchievements();
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('catAppStats');
    }
  }

  /**
   * Persist stats to localStorage
   */
  private setupPersistence(): void {
    const isBrowser = typeof localStorage !== 'undefined';

    if (isBrowser) {
      effect(() => {
        const stats = {
          totalVotes: this.totalVotes(),
          totalFavorites: this.totalFavorites(),
          userPoints: this.userPoints(),
          votingBreakdown: this.votingBreakdown(),
          breedsExplored: Array.from(this._breedsExplored()),
          categoriesExplored: Array.from(this._categoriesExplored()),
          achievements: Array.from(this._achievements().values())
        };
        localStorage.setItem('catAppStats', JSON.stringify(stats));
      });

      // Load from localStorage on init
      const saved = localStorage.getItem('catAppStats');
      if (saved) {
        try {
          const data = JSON.parse(saved);
          this._totalVotes.set(data.totalVotes || 0);
          this._totalFavorites.set(data.totalFavorites || 0);
          this._userPoints.set(data.userPoints || 0);
          this._votingBreakdown.set(data.votingBreakdown || { likes: 0, dislikes: 0 });
          this._breedsExplored.set(new Set(data.breedsExplored || []));
          this._categoriesExplored.set(new Set(data.categoriesExplored || []));
          
          if (data.achievements) {
            const map = new Map<string, Achievement>(
              (data.achievements as Achievement[]).map((a: Achievement) => [a.id, a])
            );
            this._achievements.set(map);
          }
        } catch (e) {
          console.warn('Failed to load stats from localStorage', e);
        }
      }
    }
  }
}
