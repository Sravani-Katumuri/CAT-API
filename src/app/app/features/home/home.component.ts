import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="home-page">

      <!-- ====== HERO SECTION ====== -->
      <section class="hero">
        <!-- Animated blobs in background -->
        <div class="blob blob-1"></div>
        <div class="blob blob-2"></div>
        <div class="blob blob-3"></div>

        <!-- Floating paw prints -->
        <div class="paw paw-1">🐾</div>
        <div class="paw paw-2">🐾</div>
        <div class="paw paw-3">🐾</div>
        <div class="paw paw-4">🐾</div>
        <div class="paw paw-5">🐾</div>

        <div class="hero-content">
          <div class="hero-badge">
            <span>🐱</span> The Ultimate Cat Discovery Platform
          </div>

          <h1 class="hero-title">
            Explore the World<br>
            <span class="gradient-text">of Cats</span>
          </h1>

          <p class="hero-subtitle">
            Discover hundreds of adorable cat breeds, vote on your favorites, build your collection, 
            and uncover fascinating facts — all in one beautifully crafted experience.
          </p>

          <div class="hero-cta-group">
            <a routerLink="/discover" class="cta-primary">
              <mat-icon>explore</mat-icon>
              Start Exploring
            </a>
            <a routerLink="/dashboard" class="cta-secondary">
              <mat-icon>dashboard</mat-icon>
              View Dashboard
            </a>
          </div>

          <div class="hero-stats">
            <div class="hero-stat">
              <span class="hero-stat-value">60+</span>
              <span class="hero-stat-label">Breeds</span>
            </div>
            <div class="hero-stat-divider"></div>
            <div class="hero-stat">
              <span class="hero-stat-value">∞</span>
              <span class="hero-stat-label">Cat Photos</span>
            </div>
            <div class="hero-stat-divider"></div>
            <div class="hero-stat">
              <span class="hero-stat-value">5</span>
              <span class="hero-stat-label">Features</span>
            </div>
          </div>
        </div>

        <!-- Hero illustration -->
        <div class="hero-visual">
          <div class="cat-emoji-hero">🐈</div>
          <div class="orbit orbit-1"><div class="orbit-item">❤️</div></div>
          <div class="orbit orbit-2"><div class="orbit-item">⭐</div></div>
          <div class="orbit orbit-3"><div class="orbit-item">🏆</div></div>
        </div>

        <!-- Scroll hint -->
        <div class="scroll-hint">
          <div class="scroll-arrow"></div>
          <span>Scroll to explore</span>
        </div>
      </section>

      <!-- ====== FEATURES SECTION ====== -->
      <section class="features-section">
        <div class="section-header">
          <p class="section-label">What you can do</p>
          <h2>Everything a Cat Lover Needs</h2>
          <p class="section-desc">Five powerful modules, one seamless experience</p>
        </div>

        <div class="features-grid">
          <a routerLink="/discover" class="feature-card feature-discover">
            <div class="feature-icon-wrapper">🔍</div>
            <h3>Discover</h3>
            <p>Infinitely scroll through curated cat images filtered by breed or category. Save your favorites with a single tap.</p>
            <div class="feature-cta">Explore cats <mat-icon>arrow_forward</mat-icon></div>
          </a>

          <a routerLink="/voting-arena" class="feature-card feature-vote">
            <div class="feature-icon-wrapper">⚔️</div>
            <h3>Voting Arena</h3>
            <p>Vote up or down on cats to build your personal taste profile. Your votes power the Like Rate on your dashboard.</p>
            <div class="feature-cta">Start voting <mat-icon>arrow_forward</mat-icon></div>
          </a>

          <a routerLink="/breeds" class="feature-card feature-breeds">
            <div class="feature-icon-wrapper">📚</div>
            <h3>Breed Explorer</h3>
            <p>Deep-dive into 60+ cat breeds. View traits, characteristics, fun facts, and a photo gallery for every breed.</p>
            <div class="feature-cta">Browse breeds <mat-icon>arrow_forward</mat-icon></div>
          </a>

          <a routerLink="/favorites" class="feature-card feature-favorites">
            <div class="feature-icon-wrapper">❤️</div>
            <h3>Favorites</h3>
            <p>Your personal cat gallery. Every image you heart is saved here so you can revisit your most beloved cats.</p>
            <div class="feature-cta">View saved <mat-icon>arrow_forward</mat-icon></div>
          </a>

          <a routerLink="/dashboard" class="feature-card feature-dashboard">
            <div class="feature-icon-wrapper">📊</div>
            <h3>Dashboard</h3>
            <p>Track your voting stats, unlock achievements, view recent activity, and see how you rank across all metrics.</p>
            <div class="feature-cta">See stats <mat-icon>arrow_forward</mat-icon></div>
          </a>
        </div>
      </section>

      <!-- ====== HOW IT WORKS ====== -->
      <section class="how-it-works">
        <div class="section-header">
          <p class="section-label">Getting started</p>
          <h2>Simple as 1, 2, 3</h2>
          <p class="section-desc">Dive in immediately — no sign-up needed</p>
        </div>

        <div class="steps-row">
          <div class="step-card">
            <div class="step-number">01</div>
            <div class="step-visual">🐾</div>
            <h3>Pick a Section</h3>
            <p>Head to Discover, the Voting Arena, Breed Explorer, or your Favorites — all accessible from the top nav.</p>
          </div>

          <div class="step-connector">
            <div class="connector-line"></div>
            <mat-icon>arrow_forward</mat-icon>
          </div>

          <div class="step-card">
            <div class="step-number">02</div>
            <div class="step-visual">🐱</div>
            <h3>Interact with Cats</h3>
            <p>Vote on inspiring cat photos, explore breed traits, save favorites, and track your activity in real time.</p>
          </div>

          <div class="step-connector">
            <div class="connector-line"></div>
            <mat-icon>arrow_forward</mat-icon>
          </div>

          <div class="step-card">
            <div class="step-number">03</div>
            <div class="step-visual">🏆</div>
            <h3>Unlock Achievements</h3>
            <p>Earn points and badges as you vote and explore. Check your Dashboard to see every achievement unlocked.</p>
          </div>
        </div>
      </section>

      <!-- ====== FINAL CTA ====== -->
      <section class="final-cta">
        <div class="final-cta-inner">
          <div class="final-emoji">🐈‍⬛</div>
          <h2>Ready to Meet Your Next Favorite Cat?</h2>
          <p>Jump in and start exploring hundreds of adorable cats right now.</p>
          <a routerLink="/discover" class="cta-primary">
            <mat-icon>explore</mat-icon>
            Start Exploring Now
          </a>
        </div>
      </section>

    </div>
  `,
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {}
