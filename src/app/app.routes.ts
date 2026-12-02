import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login';
import { Forestillinger } from './components/forestillinger/forestillinger';
import { ForestillingDetaljer } from './components/forestilling-detaljer/forestilling-detaljer';
import { Billetbestilling } from './components/billetbestilling/billetbestilling';
import { Opsummering } from './components/opsummering/opsummering';
import { Ordrebekraeftelse } from './components/ordrebekraeftelse/ordrebekraeftelse';
import { OpretForestilling } from './components/opret-forestilling/opret-forestilling';

// Definerer alle navigationsruter i applikationen
export const routes: Routes = [
  // Omdirigerer startsiden til oversigten over forestillinger
  {
    path: '',
    redirectTo: 'forestillinger',
    pathMatch: 'full',
  },

  // Viser login-siden
  {
    path: 'login',
    component: LoginComponent,
  },

  // Viser oversigten over alle forestillinger
  {
    path: 'forestillinger',
    component: Forestillinger,
  },

  // Viser detaljer om den valgte forestilling via dens ID
  {
    path: 'forestilling-detaljer/:id',
    component: ForestillingDetaljer,
  },

  // Viser billetbestillingssiden for den valgte opførelse via dens ID
  {
    path: 'billetbestilling/:id',
    component: Billetbestilling,
  },

  // Viser opsummeringen af kundens bestilling
  {
    path: 'opsummering',
    component: Opsummering,
  },

  // Viser bekræftelsen af den gennemførte bestilling
  {
    path: 'ordrebekraeftelse',
    component: Ordrebekraeftelse,
  },

  // Viser administrationssiden til oprettelse af forestillinger
  {
    path: 'admin',
    component: OpretForestilling,
  },

  // Omdirigerer ukendte adresser til oversigten over forestillinger
  {
    path: '**',
    redirectTo: 'forestillinger',
  },
];
