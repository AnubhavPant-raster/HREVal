import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupervisorAssessment } from './supervisor-assessment';

describe('SupervisorAssessment', () => {
  let component: SupervisorAssessment;
  let fixture: ComponentFixture<SupervisorAssessment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupervisorAssessment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupervisorAssessment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
