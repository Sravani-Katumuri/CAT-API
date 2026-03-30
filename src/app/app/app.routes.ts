import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { DiscoverComponent } from './features/discover/discover.component';
import { BreedExplorerComponent } from './features/breed-explorer/breed-explorer.component';
import { FavoritesManagerComponent } from './features/favorites-manager/favorites-manager.component';
import { VotingArenaComponent } from './features/voting-arena/voting-arena.component';
import { CatRegistryComponent } from './features/cat-registry/cat-registry.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'discover', component: DiscoverComponent },
  { path: 'voting-arena', component: VotingArenaComponent },
  { path: 'breeds', component: BreedExplorerComponent },
  { path: 'favorites', component: FavoritesManagerComponent },
  { path: 'registry', component: CatRegistryComponent },
  { path: '**', redirectTo: '' }
];
