import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SnakeLadders } from './snake-ladders';

describe('SnakeLadders', () => {
  let component: SnakeLadders;
  let fixture: ComponentFixture<SnakeLadders>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SnakeLadders],
    }).compileComponents();

    fixture = TestBed.createComponent(SnakeLadders);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
