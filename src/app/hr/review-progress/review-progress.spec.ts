import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewProgress } from './review-progress';

describe('ReviewProgress', () => {
  let component: ReviewProgress;
  let fixture: ComponentFixture<ReviewProgress>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewProgress]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReviewProgress);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
