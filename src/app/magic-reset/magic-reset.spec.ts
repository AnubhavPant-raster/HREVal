import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MagicReset } from './magic-reset';

describe('MagicReset', () => {
  let component: MagicReset;
  let fixture: ComponentFixture<MagicReset>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MagicReset]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MagicReset);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
