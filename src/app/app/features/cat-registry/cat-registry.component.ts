import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CatRegistryService, RegistryCat } from '../../core/services/cat-registry.service';

@Component({
  selector: 'app-cat-registry',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="registry-container">
      <div class="header">
        <h1>Cat Registry</h1>
        <p>Manage your custom cat collection using our dedicated Amazon CRUD API.</p>
        <button mat-raised-button color="primary" (click)="showForm = true">
          <mat-icon>add</mat-icon> Register New Cat
        </button>
      </div>

      <!-- Loading State -->
      <div class="loading-overlay" *ngIf="isLoading()">
        <mat-spinner diameter="50"></mat-spinner>
        <span>Accessing Registry...</span>
      </div>

      <!-- Registry Form (Overlay Card) -->
      <div class="form-overlay" *ngIf="showForm" (click)="$event.target === overlay && cancelEdit()" #overlay>
        <mat-card class="registry-form-card premium-card">
          <div class="form-header">
            <div class="header-icon">
              <mat-icon>{{ editingId ? 'auto_stories' : 'add_task' }}</mat-icon>
            </div>
            <div class="header-text">
              <mat-card-title>{{ editingId ? 'Edit Cat Profile' : 'Register New Explorer' }}</mat-card-title>
              <mat-card-subtitle>Update the global feline records</mat-card-subtitle>
            </div>
            <button mat-icon-button class="close-btn" (click)="cancelEdit()">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          
          <mat-card-content>
            <form #catForm="ngForm" class="cat-form">
              <div class="form-row">
                <mat-form-field appearance="outline" class="flex-2">
                  <mat-label>Cat Name</mat-label>
                  <mat-icon matPrefix>badge</mat-icon>
                  <input matInput name="name" [(ngModel)]="currentCat.name" required placeholder="e.g. Luna">
                  <mat-hint>Enter the name of your cat</mat-hint>
                </mat-form-field>

                <mat-form-field appearance="outline" class="flex-1">
                  <mat-label>Age</mat-label>
                  <mat-icon matPrefix>history_toggle_off</mat-icon>
                  <input matInput name="age" [(ngModel)]="currentCat.age" required placeholder="e.g. 3y">
                  <mat-hint>Age or lifespan</mat-hint>
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Detailed Description</mat-label>
                <mat-icon matPrefix>description</mat-icon>
                <textarea matInput name="description" [(ngModel)]="currentCat.description" rows="4" 
                          required placeholder="Describe characteristics, temperament, and history..."></textarea>
              </mat-form-field>
            </form>
          </mat-card-content>

          <mat-card-actions align="end">
            <button mat-stroked-button (click)="cancelEdit()">Discard</button>
            <button mat-flat-button color="primary" [disabled]="!catForm.form.valid || isLoading()" (click)="saveCat()">
              <mat-icon>{{ editingId ? 'published_with_changes' : 'rocket_launch' }}</mat-icon>
              {{ editingId ? 'Update Record' : 'Deploy Registration' }}
            </button>
          </mat-card-actions>
        </mat-card>
      </div>

      <!-- Cat List (Card Grid - No Tables!) -->
      <div class="cat-grid" *ngIf="!isLoading()">
        <div class="no-data" *ngIf="cats().length === 0">
          <mat-icon>inventory_2</mat-icon>
          <p>No cats registered yet. Start by adding your first feline!</p>
        </div>

        <mat-card class="cat-card" *ngFor="let cat of cats()">
          <div class="card-avatar">
            <mat-icon>pets</mat-icon>
          </div>
          <mat-card-content>
            <h3>{{ cat.name }}</h3>
            <div class="age-badge">
              <mat-icon>event</mat-icon> {{ cat.age }}
            </div>
            <p class="description">{{ cat.description }}</p>
          </mat-card-content>
          <mat-card-actions>
            <button mat-icon-button color="accent" (click)="editCat(cat)" matTooltip="Edit Record">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button color="warn" (click)="deleteCat(cat)" matTooltip="Delete Record">
              <mat-icon>delete</mat-icon>
            </button>
          </mat-card-actions>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .registry-container {
      padding: 40px;
      max-width: 1200px;
      margin: 0 auto;
      min-height: 100vh;
      position: relative;
    }

    .header {
      margin-bottom: 40px;
      text-align: center;
      
      h1 {
        font-family: 'Fredoka', sans-serif;
        font-size: 42px;
        color: var(--brand-primary);
        margin-bottom: 8px;
      }
      
      p {
        color: var(--text-secondary);
        font-size: 18px;
        margin-bottom: 24px;
      }
    }

    .loading-overlay {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 80px;
      color: var(--text-secondary);
    }

    .form-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.5);
      backdrop-filter: blur(8px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    /* Premium Form Card Styles */
    .registry-form-card {
      width: 100%;
      max-width: 600px;
      border-radius: 28px;
      padding: 0;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.3);
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      animation: modalSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      
      .form-header {
        background: linear-gradient(135deg, var(--brand-primary), var(--brand-accent));
        padding: 24px 32px;
        display: flex;
        align-items: center;
        gap: 20px;
        color: white;
        position: relative;

        .header-icon {
          width: 54px;
          height: 54px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          
          mat-icon { font-size: 28px; width: 28px; height: 28px; }
        }

        .header-text {
          flex: 1;
          mat-card-title { font-family: 'Fredoka', sans-serif; font-size: 22px; margin: 0; font-weight: 700; color: white !important; }
          mat-card-subtitle { font-size: 14px; margin: 4px 0 0 0; color: rgba(255,255,255,0.8) !important; }
        }

        .close-btn { color: white; opacity: 0.7; transition: opacity 0.2s; &:hover { opacity: 1; } }
      }

      mat-card-content {
        padding: 32px;
        
        .cat-form { display: flex; flex-direction: column; gap: 20px; }
        
        .form-row {
          display: flex;
          gap: 20px;
          
          @media (max-width: 600px) { flex-direction: column; gap: 0; }
        }
        
        .flex-1 { flex: 1; }
        .flex-2 { flex: 2; }
        .full-width { width: 100%; }

        ::ng-deep .mat-mdc-form-field-subscript-wrapper { font-size: 11px; }
      }

      mat-card-actions {
        padding: 16px 32px 32px;
        gap: 12px;
        
        button {
          height: 48px;
          padding: 0 24px;
          border-radius: 12px;
          font-weight: 600;
          
          mat-icon { margin-right: 8px; }
        }
      }
    }

    @keyframes modalSlideUp {
      from { transform: translateY(40px) scale(0.95); opacity: 0; }
      to { transform: translateY(0) scale(1); opacity: 1; }
    }

    /* Restored Grid & Card Styles */
    .cat-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
      margin-top: 32px;
    }

    .no-data {
      grid-column: 1 / -1;
      text-align: center;
      padding: 100px;
      color: var(--text-muted);
      
      mat-icon { font-size: 80px; height: 80px; width: 80px; margin-bottom: 16px; }
      p { font-size: 20px; }
    }

    .cat-card {
      border-radius: 20px;
      overflow: hidden;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      border: 1px solid var(--border-light);
      display: flex;
      flex-direction: column;
      background: var(--bg-surface);

      &:hover {
        transform: translateY(-8px);
        box-shadow: 0 12px 30px rgba(0,0,0,0.1);
        border-color: var(--brand-primary);
      }

      .card-avatar {
        height: 80px;
        background: var(--bg-secondary);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--brand-primary);
        
        mat-icon { font-size: 40px; height: 40px; width: 40px; }
      }

      mat-card-content {
        padding: 24px;
        flex-grow: 1;

        h3 { font-size: 24px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px; }

        .age-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(99, 102, 241, 0.1);
          color: var(--brand-primary);
          padding: 4px 12px;
          border-radius: 100px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 16px;
          mat-icon { font-size: 16px; height: 16px; width: 16px; }
        }

        .description {
          color: var(--text-secondary);
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      }

      mat-card-actions {
        padding: 12px 24px;
        border-top: 1px solid var(--border-light);
        display: flex;
        justify-content: flex-end;
        gap: 8px;
      }
    }
  `]
})
export class CatRegistryComponent implements OnInit {
  private readonly _cats = signal<RegistryCat[]>([]);
  private readonly _isLoading = signal(false);
  
  cats = this._cats.asReadonly();
  isLoading = this._isLoading.asReadonly();
  
  showForm = false;
  editingId: string | null = null;
  currentCat: RegistryCat = { name: '', age: '', description: '' };

  constructor(
    private registryService: CatRegistryService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.fetchCats();
  }

  fetchCats(): void {
    this._isLoading.set(true);
    this.registryService.listCats().subscribe({
      next: (data) => {
        this._cats.set(Array.isArray(data) ? data : [data]);
        this._isLoading.set(false);
      },
      error: (err) => {
        this.snackBar.open('Error fetching registry', 'Close', { duration: 3000 });
        this._isLoading.set(false);
      }
    });
  }

  saveCat(): void {
    this._isLoading.set(true);
    
    const operation = this.editingId 
      ? this.registryService.updateCat(this.editingId, this.currentCat)
      : this.registryService.createCat(this.currentCat);

    operation.subscribe({
      next: () => {
        this.snackBar.open(this.editingId ? 'Record updated!' : 'Cat registered!', 'Close', { duration: 2000 });
        this.cancelEdit();
        this.fetchCats();
      },
      error: (err) => {
        this.snackBar.open(err.message || 'Error saving record', 'Close', { duration: 3000 });
        this._isLoading.set(false);
      }
    });
  }

  editCat(cat: RegistryCat): void {
    this.editingId = cat.id || null;
    this.currentCat = { ...cat };
    this.showForm = true;
  }

  deleteCat(cat: RegistryCat): void {
    if (!cat.id) return;
    if (confirm(`Are you sure you want to remove ${cat.name} from the registry?`)) {
      this._isLoading.set(true);
      this.registryService.deleteCat(cat.id).subscribe({
        next: () => {
          this.snackBar.open('Record deleted', 'Close', { duration: 2000 });
          this.fetchCats();
        },
        error: (err) => {
          this.snackBar.open(err.message || 'Error deleting record', 'Close', { duration: 3000 });
          this._isLoading.set(false);
        }
      });
    }
  }

  cancelEdit(): void {
    this.showForm = false;
    this.editingId = null;
    this.currentCat = { name: '', age: '', description: '' };
  }
}
