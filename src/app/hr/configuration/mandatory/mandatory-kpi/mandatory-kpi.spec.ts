import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MandatoryKpi } from './mandatory-kpi';

describe('MandatoryKpi', () => {
  let component: MandatoryKpi;
  let fixture: ComponentFixture<MandatoryKpi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MandatoryKpi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MandatoryKpi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
