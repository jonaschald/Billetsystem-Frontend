import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('skal kunne oprette applikationen', () => {
    const testKomponent = TestBed.createComponent(App);
    const komponent = testKomponent.componentInstance;
    expect(komponent).toBeTruthy();
  });
});
