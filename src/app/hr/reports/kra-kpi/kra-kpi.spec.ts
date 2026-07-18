import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KraKpi } from './kra-kpi';

describe('KraKpi', () => {
  let component: KraKpi;
  let fixture: ComponentFixture<KraKpi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KraKpi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KraKpi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
