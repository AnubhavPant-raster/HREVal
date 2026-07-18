import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayGrade } from './pay-grade';

describe('PayGrade', () => {
  let component: PayGrade;
  let fixture: ComponentFixture<PayGrade>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PayGrade]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PayGrade);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
