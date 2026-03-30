import { Component, signal } from '@angular/core';
import { CatApiService } from '../../core/cat-api.service';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-cats',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule],
  templateUrl: './cats.component.html',
  styleUrls: ['./cats.component.scss']
})
export class CatsComponent {
  cats = signal<any[]>([]);

  constructor(private catApi: CatApiService) {
    console.log('CatsComponent loaded');

    this.loadCats();
  }

  loadCats() {
    this.catApi.getRandomCats(8).subscribe((data: any) => {
      this.cats.set(data);
    });
  }
}