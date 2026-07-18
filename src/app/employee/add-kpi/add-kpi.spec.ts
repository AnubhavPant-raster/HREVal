import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddKpi } from './add-kpi';

describe('AddKpi', () => {
  let component: AddKpi;
  let fixture: ComponentFixture<AddKpi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddKpi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddKpi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
