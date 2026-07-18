import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeltaThreshold } from './delta-threshold';

describe('DeltaThreshold', () => {
  let component: DeltaThreshold;
  let fixture: ComponentFixture<DeltaThreshold>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeltaThreshold]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeltaThreshold);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
