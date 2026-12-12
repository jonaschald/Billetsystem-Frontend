import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Starter Angular-applikationen med den fælles konfiguration
bootstrapApplication(App, appConfig).catch((fejl) => console.error(fejl));
