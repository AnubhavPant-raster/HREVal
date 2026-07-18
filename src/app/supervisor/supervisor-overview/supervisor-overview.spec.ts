import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupervisorOverview } from './supervisor-overview';

describe('SupervisorOverview', () => {
  let component: SupervisorOverview;
  let fixture: ComponentFixture<SupervisorOverview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupervisorOverview]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupervisorOverview);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
