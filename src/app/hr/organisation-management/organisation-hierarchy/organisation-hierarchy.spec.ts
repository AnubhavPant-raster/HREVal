import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganisationHierarchy } from './organisation-hierarchy';

describe('OrganisationHierarchy', () => {
  let component: OrganisationHierarchy;
  let fixture: ComponentFixture<OrganisationHierarchy>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganisationHierarchy]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrganisationHierarchy);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
