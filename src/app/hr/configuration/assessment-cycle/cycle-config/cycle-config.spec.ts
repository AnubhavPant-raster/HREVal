import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CycleConfig } from './cycle-config';

describe('CycleConfig', () => {
  let component: CycleConfig;
  let fixture: ComponentFixture<CycleConfig>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CycleConfig]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CycleConfig);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
