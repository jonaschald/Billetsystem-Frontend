
import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login';
import { Forestillinger } from './components/forestillinger/forestillinger';
import { ForestillingDetaljer } from './components/forestilling-detaljer/forestilling-detaljer';
import { Billetbestilling } from './components/billetbestilling/billetbestilling';
import { Opsummering } from './components/opsummering/opsummering';
import { Ordrebekraeftelse } from './components/ordrebekraeftelse/ordrebekraeftelse';
import { OpretForestilling } from './components/opret-forestilling/opret-forestilling';
import { OpretOpfoerelser } from './components/opret-opfoerelser/opret-opfoerelser';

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

  // Viser detaljer om den valgte forestilling
  {
    path: 'forestilling-detaljer/:id',
    component: ForestillingDetaljer,
  },

  // Viser billetbestillingssiden
  {
    path: 'billetbestilling/:id',
    component: Billetbestilling,
  },

  // Viser opsummeringen af bestillingen
  {
    path: 'opsummering/:id',
    component: Opsummering,
  },

  // Viser bekræftelsen af bestillingen
  {
    path: 'ordrebekraeftelse/:id',
    component: Ordrebekraeftelse,
  },

  // Viser administratorsiden til oprettelse af forestillinger
  {
    path: 'admin',
    component: OpretForestilling,
  },

  // Viser siden til oprettelse af opførelser
  {
    path: 'opret-opfoerelser',
    component: OpretOpfoerelser,
  },

  // Omdirigerer ukendte adresser til oversigten over forestillinger
  {
    path: '**',
    redirectTo: 'forestillinger',
  },
];
