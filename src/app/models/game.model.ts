export type GameCategory =
  | 'Board'
  | 'Puzzle'
  | 'Arcade'
  | 'Strategy'
  | 'Classic';

export interface Game {
  id: number;
  slug: string;
  name: string;
  description: string;
  category: GameCategory;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  rating: number;
  icon: string;
  color: string;
  featured: boolean;
  players: string;
}