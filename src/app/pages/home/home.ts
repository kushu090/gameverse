import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameCard } from '../../components/game-card/game-card';
import { GAMES } from '../../data/games.data';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, GameCard],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  featuredGames = GAMES.filter(game => game.featured);

  categories = [
    { name: 'Board', icon: '🎲', label: 'Board Games' },
    { name: 'Puzzle', icon: '🧩', label: 'Puzzles' },
    { name: 'Arcade', icon: '🕹️', label: 'Arcade' },
    { name: 'Strategy', icon: '♟️', label: 'Strategy' },
    { name: 'Classic', icon: '🎯', label: 'Classics' }
  ];

  totalGames = GAMES.length;
}