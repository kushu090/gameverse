import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GamePlaceholder } from './game-placeholder';

describe('GamePlaceholder', () => {
  let component: GamePlaceholder;
  let fixture: ComponentFixture<GamePlaceholder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GamePlaceholder],
    }).compileComponents();

    fixture = TestBed.createComponent(GamePlaceholder);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
