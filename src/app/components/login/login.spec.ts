import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { Login } from './login';

describe('LoginComponent', () =>
{
  let komponent: Login;
  let testKomponent: ComponentFixture<Login>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    testKomponent = TestBed.createComponent(Login);
    komponent = testKomponent.componentInstance;
    await testKomponent.whenStable();
  });

  it('skal kunne oprettes', () => {
    expect(komponent).toBeTruthy();
  });
});
