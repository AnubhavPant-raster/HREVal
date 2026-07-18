import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupervisorReviewList } from './supervisor-review-list';

describe('SupervisorReviewList', () => {
  let component: SupervisorReviewList;
  let fixture: ComponentFixture<SupervisorReviewList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupervisorReviewList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupervisorReviewList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
