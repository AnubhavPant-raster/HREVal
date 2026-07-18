import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MandatoryKra } from './mandatory-kra';

describe('MandatoryKra', () => {
  let component: MandatoryKra;
  let fixture: ComponentFixture<MandatoryKra>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MandatoryKra]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MandatoryKra);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
