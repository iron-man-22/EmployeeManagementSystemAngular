import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvalidUrl } from './invalid-url';

describe('InvalidUrl', () => {
  let component: InvalidUrl;
  let fixture: ComponentFixture<InvalidUrl>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvalidUrl]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InvalidUrl);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
