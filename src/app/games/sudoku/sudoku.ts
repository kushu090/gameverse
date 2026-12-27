import {
  Component,
  OnInit,
  OnDestroy,
  HostListener
} from '@angular/core';

import { RouterLink } from '@angular/router';

type Difficulty = 'Easy' | 'Medium' | 'Hard';

interface SudokuCell {
  value: number;
  fixed: boolean;
  error: boolean;
}

@Component({
  selector: 'app-sudoku',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './sudoku.html',
  styleUrl: './sudoku.css'
})
export class Sudoku implements OnInit, OnDestroy {

  board: SudokuCell[][] = [];
  solution: number[][] = [];
  initialBoard: number[][] = [];

  difficulty: Difficulty = 'Easy';

  readonly difficulties: Difficulty[] = [
    'Easy',
    'Medium',
    'Hard'
  ];

  readonly numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  selectedRow: number | null = null;
  selectedCol: number | null = null;

  seconds = 0;
  timerInterval: ReturnType<typeof setInterval> | null = null;

  mistakes = 0;
  readonly maxMistakes = 3;

  hintsUsed = 0;
  readonly maxHints = 3;

  gameWon = false;
  gameOver = false;

  bestTime: number | null = null;

  ngOnInit(): void {
    this.loadBestTime();
    this.newGame();
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  // =====================================
  // TIMER
  // =====================================

  startTimer(): void {
    this.stopTimer();

    this.timerInterval = setInterval(() => {
      if (!this.gameWon && !this.gameOver) {
        this.seconds++;
      }
    }, 1000);
  }

  stopTimer(): void {
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return (
      String(minutes).padStart(2, '0') +
      ':' +
      String(seconds).padStart(2, '0')
    );
  }

  get formattedTime(): string {
    return this.formatTime(this.seconds);
  }

  get formattedBestTime(): string {
    return this.bestTime === null
      ? '--:--'
      : this.formatTime(this.bestTime);
  }

  // =====================================
  // DIFFICULTY
  // =====================================

  changeDifficulty(level: Difficulty): void {
    if (this.difficulty === level) {
      return;
    }

    this.difficulty = level;
    this.loadBestTime();
    this.newGame();
  }

  get cellsToRemove(): number {
    switch (this.difficulty) {
      case 'Easy':
        return 35;

      case 'Medium':
        return 45;

      case 'Hard':
        return 52;
    }
  }

  // =====================================
  // SHUFFLE
  // =====================================

  private shuffle(values: number[]): number[] {
    const result = [...values];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [result[i], result[j]] = [
        result[j],
        result[i]
      ];
    }

    return result;
  }

  // =====================================
  // GENERATE SOLVED BOARD
  // =====================================

  private createSolvedBoard(): number[][] {
    const base = 3;
    const side = 9;

    const pattern = (row: number, col: number): number =>
      (
        base * (row % base) +
        Math.floor(row / base) +
        col
      ) % side;

    const rowGroups = this.shuffle([0, 1, 2]);
    const colGroups = this.shuffle([0, 1, 2]);

    const rows = rowGroups.flatMap(group =>
      this.shuffle([0, 1, 2]).map(
        row => group * 3 + row
      )
    );

    const cols = colGroups.flatMap(group =>
      this.shuffle([0, 1, 2]).map(
        col => group * 3 + col
      )
    );

    const numbers = this.shuffle([
      1, 2, 3, 4, 5, 6, 7, 8, 9
    ]);

    return rows.map(row =>
      cols.map(col =>
        numbers[pattern(row, col)]
      )
    );
  }

  // =====================================
  // VALIDATE PLACEMENT
  // =====================================

  private isValidPlacement(
    board: number[][],
    row: number,
    col: number,
    value: number
  ): boolean {

    for (let i = 0; i < 9; i++) {
      if (board[row][i] === value) {
        return false;
      }

      if (board[i][col] === value) {
        return false;
      }
    }

    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;

    for (let r = boxRow; r < boxRow + 3; r++) {
      for (let c = boxCol; c < boxCol + 3; c++) {
        if (board[r][c] === value) {
          return false;
        }
      }
    }

    return true;
  }

  // =====================================
  // COUNT SOLUTIONS
  // Ensures generated puzzles are unique
  // =====================================

  private countSolutions(
    board: number[][],
    limit = 2
  ): number {

    let emptyRow = -1;
    let emptyCol = -1;

    let bestCandidates: number[] = [];

    outer:
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {

        if (board[row][col] !== 0) {
          continue;
        }

        const candidates: number[] = [];

        for (let value = 1; value <= 9; value++) {
          if (
            this.isValidPlacement(
              board,
              row,
              col,
              value
            )
          ) {
            candidates.push(value);
          }
        }

        if (candidates.length === 0) {
          return 0;
        }

        if (
          emptyRow === -1 ||
          candidates.length < bestCandidates.length
        ) {
          emptyRow = row;
          emptyCol = col;
          bestCandidates = candidates;

          if (candidates.length === 1) {
            break outer;
          }
        }
      }
    }

    if (emptyRow === -1) {
      return 1;
    }

    let solutions = 0;

    for (const value of bestCandidates) {
      board[emptyRow][emptyCol] = value;

      solutions += this.countSolutions(
        board,
        limit - solutions
      );

      board[emptyRow][emptyCol] = 0;

      if (solutions >= limit) {
        return solutions;
      }
    }

    return solutions;
  }

  // =====================================
  // CREATE PUZZLE
  // =====================================

  private createPuzzle(
    solution: number[][]
  ): number[][] {

    const puzzle = solution.map(
      row => [...row]
    );

    const positions = this.shuffle(
      Array.from(
        { length: 81 },
        (_, index) => index
      )
    );

    let removed = 0;

    for (const position of positions) {
      if (removed >= this.cellsToRemove) {
        break;
      }

      const row = Math.floor(position / 9);
      const col = position % 9;

      const original = puzzle[row][col];

      puzzle[row][col] = 0;

      const copy = puzzle.map(
        line => [...line]
      );

      if (this.countSolutions(copy) === 1) {
        removed++;
      } else {
        puzzle[row][col] = original;
      }
    }

    return puzzle;
  }

  // =====================================
  // START NEW GAME
  // =====================================

  newGame(): void {
    this.stopTimer();

    this.seconds = 0;
    this.mistakes = 0;
    this.hintsUsed = 0;

    this.gameWon = false;
    this.gameOver = false;

    this.selectedRow = null;
    this.selectedCol = null;

    this.solution = this.createSolvedBoard();

    const puzzle = this.createPuzzle(
      this.solution
    );

    this.initialBoard = puzzle.map(
      row => [...row]
    );

    this.board = puzzle.map(row =>
      row.map(value => ({
        value,
        fixed: value !== 0,
        error: false
      }))
    );

    this.startTimer();
  }

  // =====================================
  // SELECT CELL
  // =====================================

  selectCell(row: number, col: number): void {
    if (this.gameWon || this.gameOver) {
      return;
    }

    this.selectedRow = row;
    this.selectedCol = col;
  }

  isSelected(row: number, col: number): boolean {
    return (
      this.selectedRow === row &&
      this.selectedCol === col
    );
  }

  isRelated(row: number, col: number): boolean {
    if (
      this.selectedRow === null ||
      this.selectedCol === null
    ) {
      return false;
    }

    const sameRow = row === this.selectedRow;
    const sameCol = col === this.selectedCol;

    const sameBox =
      Math.floor(row / 3) ===
        Math.floor(this.selectedRow / 3) &&
      Math.floor(col / 3) ===
        Math.floor(this.selectedCol / 3);

    return sameRow || sameCol || sameBox;
  }

  // =====================================
  // ENTER NUMBER
  // =====================================

  enterNumber(value: number): void {
    if (
      this.gameWon ||
      this.gameOver ||
      this.selectedRow === null ||
      this.selectedCol === null
    ) {
      return;
    }

    const row = this.selectedRow;
    const col = this.selectedCol;

    const cell = this.board[row][col];

    if (cell.fixed) {
      return;
    }

    if (cell.value === value) {
      return;
    }

    cell.value = value;

    if (value === 0) {
      cell.error = false;
      return;
    }

    cell.error =
      value !== this.solution[row][col];

    if (cell.error) {
      this.mistakes++;

      if (this.mistakes >= this.maxMistakes) {
        this.gameOver = true;
        this.stopTimer();
      }

      return;
    }

    this.checkVictory();
  }

  eraseCell(): void {
    this.enterNumber(0);
  }

  // =====================================
  // KEYBOARD SUPPORT
  // =====================================

  @HostListener('window:keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent): void {

    const target = event.target as HTMLElement;

    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'SELECT' ||
      target.tagName === 'TEXTAREA'
    ) {
      return;
    }

    if (/^[1-9]$/.test(event.key)) {
      this.enterNumber(Number(event.key));
    }

    if (
      event.key === 'Backspace' ||
      event.key === 'Delete'
    ) {
      event.preventDefault();
      this.eraseCell();
    }

    if (
      this.selectedRow === null ||
      this.selectedCol === null
    ) {
      return;
    }

    const directions: Record<
      string,
      [number, number]
    > = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1]
    };

    const direction = directions[event.key];

    if (direction) {
      event.preventDefault();

      this.selectedRow =
        (this.selectedRow + direction[0] + 9) % 9;

      this.selectedCol =
        (this.selectedCol + direction[1] + 9) % 9;
    }
  }

  // =====================================
  // HINT SYSTEM
  // =====================================

  useHint(): void {
    if (
      this.gameWon ||
      this.gameOver ||
      this.hintsUsed >= this.maxHints
    ) {
      return;
    }

    let row = this.selectedRow;
    let col = this.selectedCol;

    const selectedNeedsHint =
      row !== null &&
      col !== null &&
      !this.board[row][col].fixed &&
      this.board[row][col].value !==
        this.solution[row][col];

    if (!selectedNeedsHint) {
      const candidates: [number, number][] = [];

      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (
            !this.board[r][c].fixed &&
            this.board[r][c].value !==
              this.solution[r][c]
          ) {
            candidates.push([r, c]);
          }
        }
      }

      if (candidates.length === 0) {
        return;
      }

      [row, col] = candidates[
        Math.floor(
          Math.random() * candidates.length
        )
      ];
    }

    if (row === null || col === null) {
      return;
    }

    this.board[row][col].value =
      this.solution[row][col];

    this.board[row][col].error = false;
    this.board[row][col].fixed = true;

    this.selectedRow = row;
    this.selectedCol = col;

    this.hintsUsed++;

    this.checkVictory();
  }

  // =====================================
  // RESET CURRENT PUZZLE
  // =====================================

  resetGame(): void {
    this.stopTimer();

    this.board = this.initialBoard.map(row =>
      row.map(value => ({
        value,
        fixed: value !== 0,
        error: false
      }))
    );

    this.seconds = 0;
    this.mistakes = 0;
    this.hintsUsed = 0;

    this.gameWon = false;
    this.gameOver = false;

    this.selectedRow = null;
    this.selectedCol = null;

    this.startTimer();
  }

  // =====================================
  // CHECK VICTORY
  // =====================================

  checkVictory(): void {
    const completed = this.board.every(
      (row, r) =>
        row.every(
          (cell, c) =>
            cell.value === this.solution[r][c]
        )
    );

    if (!completed) {
      return;
    }

    this.gameWon = true;

    this.stopTimer();
    this.saveBestTime();
  }

  // =====================================
  // BEST TIME STORAGE
  // =====================================

  private get bestTimeKey(): string {
    return (
      'gameverse-sudoku-best-' +
      this.difficulty
    );
  }

  loadBestTime(): void {
    try {
      const saved = localStorage.getItem(
        this.bestTimeKey
      );

      const parsed =
        saved === null ? null : Number(saved);

      this.bestTime =
        parsed !== null &&
        Number.isFinite(parsed) &&
        parsed >= 0
          ? parsed
          : null;

    } catch {
      this.bestTime = null;
    }
  }

  saveBestTime(): void {
    if (
      this.bestTime === null ||
      this.seconds < this.bestTime
    ) {
      this.bestTime = this.seconds;

      try {
        localStorage.setItem(
          this.bestTimeKey,
          String(this.seconds)
        );
      } catch {
        // Game continues without storage.
      }
    }
  }

  // =====================================
  // REMAINING CELLS
  // =====================================

  get remainingCells(): number {
    return this.board.reduce(
      (total, row, r) =>
        total +
        row.filter(
          (cell, c) =>
            cell.value !== this.solution[r][c]
        ).length,
      0
    );
  }
}