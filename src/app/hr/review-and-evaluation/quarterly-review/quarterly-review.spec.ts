import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuarterlyReview } from './quarterly-review';

describe('QuarterlyReview', () => {
  let component: QuarterlyReview;
  let fixture: ComponentFixture<QuarterlyReview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuarterlyReview]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuarterlyReview);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
