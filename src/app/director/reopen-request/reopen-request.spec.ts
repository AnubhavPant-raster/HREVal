import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReopenRequest } from './reopen-request';

describe('ReopenRequest', () => {
  let component: ReopenRequest;
  let fixture: ComponentFixture<ReopenRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReopenRequest]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReopenRequest);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
