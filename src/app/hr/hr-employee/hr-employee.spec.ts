import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HrEmployee } from './hr-employee';

describe('HrEmployee', () => {
  let component: HrEmployee;
  let fixture: ComponentFixture<HrEmployee>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HrEmployee]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HrEmployee);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
