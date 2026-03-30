import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { StatsService } from './app/core/services/stats.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatBadgeModule,
    MatDividerModule
  ],
  template: `
    <div class="app-layout">
      <!-- Top Navigation Bar -->
      <mat-toolbar class="top-navbar">
        <!-- Logo -->
        <a routerLink="/" class="logo-link">
          <mat-icon>pets</mat-icon>
          <span class="logo-text">Cat Explorer</span>
        </a>

        <!-- Main Navigation Links -->
        <nav class="nav-links">
          <a mat-button routerLink="/" routerLinkActive="active-link" [routerLinkActiveOptions]="{exact: true}">Home</a>
          <a mat-button routerLink="/dashboard" routerLinkActive="active-link">Dashboard</a>
          <a mat-button routerLink="/discover" routerLinkActive="active-link">Discover</a>
          <a mat-button routerLink="/voting-arena" routerLinkActive="active-link">Arena</a>
          <a mat-button routerLink="/breeds" routerLinkActive="active-link">Breeds</a>
          <a mat-button routerLink="/favorites" routerLinkActive="active-link">Favorites</a>
          <a mat-button routerLink="/registry" routerLinkActive="active-link">Registry</a>
        </nav>

        <div class="spacer"></div>

        <!-- Stats Badge -->
        <button mat-icon-button [matMenuTriggerFor]="statsMenu" class="stats-btn" matTooltip="Your Stats">
          <mat-icon [matBadge]="statsService.totalVotes()" matBadgeColor="warn">
            how_to_vote
          </mat-icon>
        </button>
      </mat-toolbar>

      <!-- Stats Menu -->
      <mat-menu #statsMenu="matMenu">
        <button mat-menu-item disabled>
          <mat-icon>how_to_vote</mat-icon>
          <span>{{ statsService.totalVotes() }} Votes</span>
        </button>
        <button mat-menu-item disabled>
          <mat-icon>favorite</mat-icon>
          <span>{{ statsService.totalFavorites() }} Favorites</span>
        </button>
        <button mat-menu-item disabled>
          <mat-icon>stars</mat-icon>
          <span>{{ statsService.userPoints() }} Points</span>
        </button>
        <mat-divider></mat-divider>
        <button mat-menu-item routerLink="/dashboard">
          <mat-icon>dashboard</mat-icon>
          <span>View Dashboard</span>
        </button>
      </mat-menu>

      <!-- Main Content -->
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  constructor(public statsService: StatsService) {
    console.log('🚀 AppComponent initialized with Top Navigation');
  }
}