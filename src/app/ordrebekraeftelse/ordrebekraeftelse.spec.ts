import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Ordrebekraeftelse } from './ordrebekraeftelse';

describe('Ordrebekraeftelse', () => {
  let component: Ordrebekraeftelse;
  let fixture: ComponentFixture<Ordrebekraeftelse>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ordrebekraeftelse],
    }).compileComponents();

    fixture = TestBed.createComponent(Ordrebekraeftelse);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
