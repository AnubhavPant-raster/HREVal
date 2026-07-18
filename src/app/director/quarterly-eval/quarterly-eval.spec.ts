import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuarterlyEval } from './quarterly-eval';

describe('QuarterlyEval', () => {
  let component: QuarterlyEval;
  let fixture: ComponentFixture<QuarterlyEval>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuarterlyEval]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuarterlyEval);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
