import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuarterlyYearlyReview } from './quarterly-yearly-review';

describe('QuarterlyYearlyReview', () => {
  let component: QuarterlyYearlyReview;
  let fixture: ComponentFixture<QuarterlyYearlyReview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuarterlyYearlyReview]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuarterlyYearlyReview);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
