import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewAndEvaluation } from './review-and-evaluation';

describe('ReviewAndEvaluation', () => {
  let component: ReviewAndEvaluation;
  let fixture: ComponentFixture<ReviewAndEvaluation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewAndEvaluation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReviewAndEvaluation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
