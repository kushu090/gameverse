import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GamesLibrary } from './games-library';

describe('GamesLibrary', () => {
  let component: GamesLibrary;
  let fixture: ComponentFixture<GamesLibrary>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GamesLibrary],
    }).compileComponents();

    fixture = TestBed.createComponent(GamesLibrary);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
