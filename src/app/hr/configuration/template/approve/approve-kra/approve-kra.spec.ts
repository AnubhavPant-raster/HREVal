import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApproveKra } from './approve-kra';

describe('ApproveKra', () => {
  let component: ApproveKra;
  let fixture: ComponentFixture<ApproveKra>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApproveKra]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApproveKra);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
