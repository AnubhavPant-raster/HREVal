import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YearlyEval } from './yearly-eval';

describe('YearlyEval', () => {
  let component: YearlyEval;
  let fixture: ComponentFixture<YearlyEval>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YearlyEval]
    })
    .compileComponents();

    fixture = TestBed.createComponent(YearlyEval);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
