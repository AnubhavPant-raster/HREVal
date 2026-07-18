import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApproveKpi } from './approve-kpi';

describe('ApproveKpi', () => {
  let component: ApproveKpi;
  let fixture: ComponentFixture<ApproveKpi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApproveKpi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApproveKpi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
