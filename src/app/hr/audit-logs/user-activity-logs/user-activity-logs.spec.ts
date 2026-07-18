import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserActivityLogs } from './user-activity-logs';

describe('UserActivityLogs', () => {
  let component: UserActivityLogs;
  let fixture: ComponentFixture<UserActivityLogs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserActivityLogs]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserActivityLogs);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
