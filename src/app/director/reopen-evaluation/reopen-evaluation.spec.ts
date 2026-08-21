import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReopenEvaluation } from './reopen-evaluation';

describe('ReopenEvaluation', () => {
  let component: ReopenEvaluation;
  let fixture: ComponentFixture<ReopenEvaluation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReopenEvaluation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReopenEvaluation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
