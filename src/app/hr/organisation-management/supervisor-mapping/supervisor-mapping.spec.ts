import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupervisorMapping } from './supervisor-mapping';

describe('SupervisorMapping', () => {
  let component: SupervisorMapping;
  let fixture: ComponentFixture<SupervisorMapping>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupervisorMapping]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupervisorMapping);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
