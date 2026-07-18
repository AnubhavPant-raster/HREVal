import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RatingScales } from './rating-scales';

describe('RatingScales', () => {
  let component: RatingScales;
  let fixture: ComponentFixture<RatingScales>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RatingScales]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RatingScales);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
