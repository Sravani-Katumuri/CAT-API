import { Component, signal } from '@angular/core';
import { CatApiService } from '../../core/cat-api.service';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule],
  templateUrl: './favorites.component.html',
  styleUrls: ['./favorites.component.scss']
})
export class FavoritesComponent {
  favorites = signal<any[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  constructor(private catApi: CatApiService) {
    this.loadFavorites();
  }

  loadFavorites() {
    this.isLoading.set(true);
    this.error.set(null);

    this.catApi.getFavorites().subscribe({
      next: (data: any) => {
        this.favorites.set(Array.isArray(data) ? data : []);
        this.isLoading.set(false);
      },
      error: (err: any) => {
        console.error('Favorites load error:', err);
        this.error.set('Unable to load favorites. Check your API key / network.');
        this.favorites.set([]);
        this.isLoading.set(false);
      },
    });
  }

  removeFavorite(favId: string) {
    // Optional: implement DELETE if API supports it
    console.log('Remove favorite with id:', favId);
  }
}
