import { Component, signal } from '@angular/core';
import { CatApiService } from '../../core/cat-api.service';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-votes',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule],
  templateUrl: './votes.component.html',
  styleUrls: ['./votes.component.scss']
})
export class VotesComponent {
  cats = signal<any[]>([]);

  constructor(private catApi: CatApiService) {
    this.loadCats();
  }

  loadCats() {
    this.catApi.getRandomCats(6).subscribe((data: any) => {
      this.cats.set(data);
    });
  }

  vote(catId: string, value: number) {
    this.catApi.voteCat(catId, value).subscribe(() => {
      console.log(`Voted ${value} for cat ${catId}`);
    });
  }
}