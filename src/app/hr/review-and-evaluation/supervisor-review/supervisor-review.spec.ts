import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupervisorReview } from './supervisor-review';

describe('SupervisorReview', () => {
  let component: SupervisorReview;
  let fixture: ComponentFixture<SupervisorReview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupervisorReview]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupervisorReview);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
