import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { GamesLibrary } from './pages/games-library/games-library';
import { GamePlaceholder } from './pages/game-placeholder/game-placeholder';
import { Sudoku } from './games/sudoku/sudoku';
import { SnakeLadders } from './games/snake-ladders/snake-ladders';
export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'GameVerse | Home'
  },
  {
    path: 'games',
    component: GamesLibrary,
    title: 'GameVerse | All Games'
  },
  {
    path: 'games/sudoku',
    component: Sudoku,
    title: 'GameVerse | Sudoku'
  },
  {
    path: 'games/snake-ladders',
    component: SnakeLadders,
    title: 'GameVerse | Snake & Ladders'
  },
  {
    path: 'games/:slug',
    component: GamePlaceholder,
    title: 'GameVerse | Game Details'
  },
  {
    path: '**',
    redirectTo: ''
  }
];