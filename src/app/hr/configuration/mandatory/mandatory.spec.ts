import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Mandatory } from './mandatory';

describe('Mandatory', () => {
  let component: Mandatory;
  let fixture: ComponentFixture<Mandatory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Mandatory]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Mandatory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
