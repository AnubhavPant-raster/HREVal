import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupCycles } from './group-cycles';

describe('GroupCycles', () => {
  let component: GroupCycles;
  let fixture: ComponentFixture<GroupCycles>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroupCycles]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroupCycles);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
