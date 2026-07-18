import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MagicLoginError } from './magic-login-error';

describe('MagicLoginError', () => {
  let component: MagicLoginError;
  let fixture: ComponentFixture<MagicLoginError>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MagicLoginError]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MagicLoginError);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
