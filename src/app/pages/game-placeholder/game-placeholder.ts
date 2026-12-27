import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { GAMES } from '../../data/games.data';

@Component({
  selector: 'app-game-placeholder',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './game-placeholder.html',
  styleUrl: './game-placeholder.css'
})
export class GamePlaceholder {
  private route = inject(ActivatedRoute);

  private slug = toSignal(
    this.route.paramMap.pipe(
      map(params => params.get('slug'))
    )
  );

  game = computed(() =>
    GAMES.find(item => item.slug === this.slug())
  );
}