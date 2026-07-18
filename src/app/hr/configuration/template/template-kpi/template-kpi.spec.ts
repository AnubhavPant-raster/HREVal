import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TemplateKpi } from './template-kpi';

describe('TemplateKpi', () => {
  let component: TemplateKpi;
  let fixture: ComponentFixture<TemplateKpi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TemplateKpi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TemplateKpi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
