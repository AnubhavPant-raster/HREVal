import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EscalationRule } from './escalation-rule';

describe('EscalationRule', () => {
  let component: EscalationRule;
  let fixture: ComponentFixture<EscalationRule>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EscalationRule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EscalationRule);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
