import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssessmentCycle } from './assessment-cycle';

describe('AssessmentCycle', () => {
  let component: AssessmentCycle;
  let fixture: ComponentFixture<AssessmentCycle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssessmentCycle]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssessmentCycle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
