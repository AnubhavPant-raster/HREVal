import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MagicResetError } from './magic-reset-error';

describe('MagicResetError', () => {
  let component: MagicResetError;
  let fixture: ComponentFixture<MagicResetError>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MagicResetError]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MagicResetError);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
