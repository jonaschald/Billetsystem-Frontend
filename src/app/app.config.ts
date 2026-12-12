import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient } from '@angular/common/http';

// Fælles konfiguration af applikationen
export const appConfig: ApplicationConfig = {
  providers: [
    // Håndterer globale fejl i browseren
    provideBrowserGlobalErrorListeners(),

    // Tilføjer navigation og starter øverst på siden ved navigation til en ny side
    provideRouter(
      routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),

    // Gør det muligt at sende HTTP-forespørgsler til backenden
    provideHttpClient(),
  ],
};
