import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TemplateKra } from './template-kra';

describe('TemplateKra', () => {
  let component: TemplateKra;
  let fixture: ComponentFixture<TemplateKra>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TemplateKra]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TemplateKra);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
