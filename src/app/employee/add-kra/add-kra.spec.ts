import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddKra } from './add-kra';

describe('AddKra', () => {
  let component: AddKra;
  let fixture: ComponentFixture<AddKra>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddKra]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddKra);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
