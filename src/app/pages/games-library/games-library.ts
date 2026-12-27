import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { GameCard } from '../../components/game-card/game-card';
import { GAMES } from '../../data/games.data';
import { GameCategory } from '../../models/game.model';

@Component({
  selector: 'app-games-library',
  standalone: true,
  imports: [GameCard],
  templateUrl: './games-library.html',
  styleUrl: './games-library.css'
})
export class GamesLibrary {
  private route = inject(ActivatedRoute);

  games = GAMES;

  categories = [
    'All',
    'Board',
    'Puzzle',
    'Arcade',
    'Strategy',
    'Classic'
  ];

  searchTerm = signal('');
  difficulty = signal('All');

  selectedCategory = toSignal(
    this.route.queryParamMap.pipe(
      map(params => {
        const category = params.get('category') ?? 'All';

        return this.categories.includes(category)
          ? category
          : 'All';
      })
    ),
    { initialValue: 'All' }
  );

  filteredGames = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();
    const category = this.selectedCategory();
    const difficulty = this.difficulty();

    return this.games.filter(game => {
      const matchesSearch =
        game.name.toLowerCase().includes(search) ||
        game.description.toLowerCase().includes(search);

      const matchesCategory =
        category === 'All' ||
        game.category === category;

      const matchesDifficulty =
        difficulty === 'All' ||
        game.difficulty === difficulty;

      return matchesSearch &&
        matchesCategory &&
        matchesDifficulty;
    });
  });

  updateSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  updateDifficulty(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.difficulty.set(select.value);
  }
}