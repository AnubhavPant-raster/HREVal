import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssessmentCycleOverview } from './assessment-cycle-overview';

describe('AssessmentCycleOverview', () => {
  let component: AssessmentCycleOverview;
  let fixture: ComponentFixture<AssessmentCycleOverview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssessmentCycleOverview]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssessmentCycleOverview);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
