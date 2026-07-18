import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MagicLogin } from './magic-login';

describe('MagicLogin', () => {
  let component: MagicLogin;
  let fixture: ComponentFixture<MagicLogin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MagicLogin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MagicLogin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
