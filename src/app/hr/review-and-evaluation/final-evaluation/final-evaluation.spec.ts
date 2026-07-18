import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalEvaluation } from './final-evaluation';

describe('FinalEvaluation', () => {
  let component: FinalEvaluation;
  let fixture: ComponentFixture<FinalEvaluation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinalEvaluation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinalEvaluation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
