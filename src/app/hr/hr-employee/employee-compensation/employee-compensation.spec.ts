import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeCompensation } from './employee-compensation';

describe('EmployeeCompensation', () => {
  let component: EmployeeCompensation;
  let fixture: ComponentFixture<EmployeeCompensation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeCompensation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeCompensation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
