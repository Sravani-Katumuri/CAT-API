import { Component, signal } from '@angular/core';
import { CatApiService } from '../../core/cat-api.service';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-breeds',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  templateUrl: './breeds.component.html',
  styleUrls: ['./breeds.component.scss']
})
export class BreedsComponent {
  breeds = signal<any[]>([]);

  constructor(private catApi: CatApiService) {
     console.log('🐾 BreedsComponent loaded');

    this.loadBreeds();
  }

  loadBreeds() {
    this.catApi.getBreeds().subscribe((data: any) => {
      this.breeds.set(data);
    });
  }
}