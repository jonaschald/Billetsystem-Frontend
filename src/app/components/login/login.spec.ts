import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { LoginComponent } from './login';

describe('LoginComponent', () =>
{
  let komponent: LoginComponent;
  let testKomponent: ComponentFixture<LoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    testKomponent = TestBed.createComponent(LoginComponent);
    komponent = testKomponent.componentInstance;
    await testKomponent.whenStable();
  });

  it('skal kunne oprettes', () => {
    expect(komponent).toBeTruthy();
  });
});
