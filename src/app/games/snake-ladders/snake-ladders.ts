import {
  Component,
  OnDestroy,
  computed,
  signal
} from '@angular/core';

import { RouterLink } from '@angular/router';

interface Player {
  id: number;
  name: string;
  position: number;
  color: string;
}

interface BoardSquare {
  number: number;
  type: 'normal' | 'snake' | 'ladder';
  destination?: number;
}

@Component({
  selector: 'app-snake-ladders',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './snake-ladders.html',
  styleUrl: './snake-ladders.css'
})
export class SnakeLadders implements OnDestroy {

  readonly playerColors = [
    '#ef4444',
    '#3b82f6',
    '#22c55e',
    '#eab308'
  ];

  readonly diceFaces = [
    '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'
  ];

  readonly snakes: Record<number, number> = {
    17: 7,
    54: 34,
    62: 19,
    64: 60,
    87: 24,
    93: 73,
    95: 75,
    98: 79
  };

  readonly ladders: Record<number, number> = {
    4: 14,
    9: 31,
    20: 38,
    28: 84,
    40: 59,
    51: 67,
    63: 81,
    71: 91
  };

  readonly board: BoardSquare[] = this.createBoard();

  playerCount = signal(2);

  players = signal<Player[]>([]);

  currentPlayerIndex = signal(0);

  diceValue = signal(1);

  isRolling = signal(false);

  isMoving = signal(false);

  gameStarted = signal(false);

  winner = signal<Player | null>(null);

  message = signal(
    'Choose the number of players and start the game!'
  );

  moveHistory = signal<string[]>([]);

  currentPlayer = computed(() =>
    this.players()[this.currentPlayerIndex()] ?? null
  );

  private timers = new Set<ReturnType<typeof setTimeout>>();

  constructor() {
    this.startGame();
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  // =====================================
  // TIMER MANAGEMENT
  // =====================================

  private schedule(
    callback: () => void,
    delay: number
  ): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      callback();
    }, delay);

    this.timers.add(timer);
  }

  private clearTimers(): void {
    for (const timer of this.timers) {
      clearTimeout(timer);
    }

    this.timers.clear();
  }

  // =====================================
  // CREATE BOARD
  // =====================================

  private createBoard(): BoardSquare[] {
    const squares: BoardSquare[] = [];

    // Display rows from top to bottom.
    // The bottom row runs 1 to 10.
    // Every alternate row reverses direction.

    for (let row = 9; row >= 0; row--) {
      const start = row * 10 + 1;

      const numbers = Array.from(
        { length: 10 },
        (_, index) => start + index
      );

      if (row % 2 === 1) {
        numbers.reverse();
      }

      for (const number of numbers) {
        if (this.snakes[number]) {
          squares.push({
            number,
            type: 'snake',
            destination: this.snakes[number]
          });
        } else if (this.ladders[number]) {
          squares.push({
            number,
            type: 'ladder',
            destination: this.ladders[number]
          });
        } else {
          squares.push({
            number,
            type: 'normal'
          });
        }
      }
    }

    return squares;
  }

  // =====================================
  // PLAYER COUNT
  // =====================================

  setPlayerCount(count: number): void {
    if (this.isRolling() || this.isMoving()) {
      return;
    }

    if (![2, 3, 4].includes(count)) {
      return;
    }

    this.playerCount.set(count);
    this.startGame();
  }

  // =====================================
  // START / RESTART GAME
  // =====================================

  startGame(): void {
    this.clearTimers();

    const newPlayers: Player[] = Array.from(
      { length: this.playerCount() },
      (_, index) => ({
        id: index + 1,
        name: `Player ${index + 1}`,
        position: 0,
        color: this.playerColors[index]
      })
    );

    this.players.set(newPlayers);

    this.currentPlayerIndex.set(0);
    this.diceValue.set(1);

    this.isRolling.set(false);
    this.isMoving.set(false);

    this.gameStarted.set(true);
    this.winner.set(null);

    this.moveHistory.set([]);

    this.message.set(
      'Player 1, roll the dice to begin!'
    );
  }

  // =====================================
  // DICE ROLL
  // =====================================

  rollDice(): void {
    if (
      !this.gameStarted() ||
      this.isRolling() ||
      this.isMoving() ||
      this.winner()
    ) {
      return;
    }

    this.isRolling.set(true);

    this.message.set(
      `${this.currentPlayer()?.name} is rolling...`
    );

    let animationCount = 0;

    const animate = () => {
      if (animationCount >= 10) {
        const finalValue =
          Math.floor(Math.random() * 6) + 1;

        this.diceValue.set(finalValue);
        this.isRolling.set(false);

        this.movePlayer(finalValue);
        return;
      }

      this.diceValue.set(
        Math.floor(Math.random() * 6) + 1
      );

      animationCount++;

      this.schedule(animate, 80);
    };

    animate();
  }

  // =====================================
  // MOVE PLAYER
  // =====================================

  private movePlayer(steps: number): void {
  const player = this.currentPlayer();

  if (!player) {
    return;
  }

  this.isMoving.set(true);

  // NEW RULE:
  // A player must roll 1 or 6 to enter the board.
  if (player.position === 0 && steps !== 1 && steps !== 6) {

    this.message.set(
      `🚫 ${player.name} rolled ${steps}. Roll 1 or 6 to start!`
    );

    this.addHistory(
      `${player.name} rolled ${steps} and remains at START.`
    );

    this.schedule(() => {
      this.isMoving.set(false);
      this.nextTurn();
    }, 1200);

    return;
  }

  const targetPosition = player.position + steps;

  // Exact roll required to reach square 100.
  if (targetPosition > 100) {

    this.message.set(
      `${player.name} needs exactly ${
        100 - player.position
      } to win!`
    );

    this.addHistory(
      `${player.name} rolled ${steps}, but cannot move.`
    );

    this.schedule(() => {
      this.isMoving.set(false);
      this.nextTurn();
    }, 1000);

    return;
  }

  this.message.set(
    `${player.name} rolled ${steps}!`
  );

  const moveOneStep = () => {
    const activePlayer = this.currentPlayer();

    if (!activePlayer) {
      this.isMoving.set(false);
      return;
    }

    if (activePlayer.position >= targetPosition) {
      this.handleLanding(steps);
      return;
    }

    this.updatePlayerPosition(
      activePlayer.id,
      activePlayer.position + 1
    );

    this.schedule(moveOneStep, 220);
  };

  this.schedule(moveOneStep, 350);
}
  // =====================================
  // UPDATE PLAYER POSITION
  // =====================================

  private updatePlayerPosition(
    playerId: number,
    position: number
  ): void {
    this.players.update(players =>
      players.map(player =>
        player.id === playerId
          ? { ...player, position }
          : player
      )
    );
  }

  // =====================================
  // HANDLE SNAKES AND LADDERS
  // =====================================

  private handleLanding(rolledValue: number): void {
    const player = this.currentPlayer();

    if (!player) {
      this.isMoving.set(false);
      return;
    }

    const position = player.position;

    const snakeDestination = this.snakes[position];
    const ladderDestination = this.ladders[position];

    if (snakeDestination !== undefined) {
      this.message.set(
        `🐍 Oh no! ${player.name} was bitten by a snake!`
      );

      this.addHistory(
        `${player.name}: Snake ${position} → ${snakeDestination}`
      );

      this.schedule(() => {
        this.updatePlayerPosition(
          player.id,
          snakeDestination
        );

        this.finishTurn(rolledValue);
      }, 900);

      return;
    }

    if (ladderDestination !== undefined) {
      this.message.set(
        `🪜 Amazing! ${player.name} climbed a ladder!`
      );

      this.addHistory(
        `${player.name}: Ladder ${position} → ${ladderDestination}`
      );

      this.schedule(() => {
        this.updatePlayerPosition(
          player.id,
          ladderDestination
        );

        this.finishTurn(rolledValue);
      }, 900);

      return;
    }

    this.addHistory(
      `${player.name} rolled ${rolledValue} and reached ${position}.`
    );

    this.finishTurn(rolledValue);
  }

  // =====================================
  // FINISH TURN
  // =====================================

  private finishTurn(rolledValue: number): void {
    const player = this.currentPlayer();

    if (!player) {
      return;
    }

    if (player.position === 100) {
      this.winner.set({ ...player });
      this.gameStarted.set(false);
      this.isMoving.set(false);

      this.message.set(
        `🏆 ${player.name} wins the game!`
      );

      this.addHistory(
        `${player.name} won the game!`
      );

      return;
    }

    this.schedule(() => {
      this.isMoving.set(false);

      if (rolledValue === 6) {
        this.message.set(
          `🎲 ${player.name} rolled a six! Roll again.`
        );
      } else {
        this.nextTurn();
      }
    }, 650);
  }

  // =====================================
  // NEXT TURN
  // =====================================

  private nextTurn(): void {
    if (this.winner()) {
      return;
    }

    this.currentPlayerIndex.update(index =>
      (index + 1) % this.players().length
    );

    this.message.set(
      `${this.currentPlayer()?.name}, it's your turn!`
    );
  }

  // =====================================
  // HISTORY
  // =====================================

  private addHistory(entry: string): void {
    this.moveHistory.update(history =>
      [entry, ...history].slice(0, 8)
    );
  }

  // =====================================
  // BOARD HELPERS
  // =====================================

  getPlayersAtPosition(position: number): Player[] {
    return this.players().filter(
      player => player.position === position
    );
  }

  get diceFace(): string {
    return this.diceFaces[this.diceValue() - 1];
  }

  get isBusy(): boolean {
    return this.isRolling() || this.isMoving();
  }
}