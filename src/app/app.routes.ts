import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login';
import { Forestillinger } from './components/forestillinger/forestillinger';
import { ForestillingDetaljer } from './components/forestilling-detaljer/forestilling-detaljer';
import { Billetbestilling } from './components/billetbestilling/billetbestilling';
import { Opsummering } from './components/opsummering/opsummering';
import { Ordrebekraeftelse } from './components/ordrebekraeftelse/ordrebekraeftelse';
import { OpretForestilling } from './components/opret-forestilling/opret-forestilling';
import { OpretOpfoerelser } from './components/opret-opfoerelser/opret-opfoerelser';
import { Billetkontrollor } from './components/billetkontrollor/billetkontrollor';
import { BilletkontrollorDetaljer } from './components/billetkontrollor-detaljer/billetkontrollor-detaljer';
import { BilletkontrollorBestilling } from './components/billetkontrollor-bestilling/billetkontrollor-bestilling';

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

  // Viser siden til billetkontrolløren
  {
    path: 'billetkontrollor',
    component: Billetkontrollor,
  },

  // Viser detaljer om forestillingen for billetkontrolløren
  {
    path: 'billetkontrollor-detaljer/:id',
    component: BilletkontrollorDetaljer,
  },

  // Viser bestillingssiden for billetkontrolløren
  {
    path: 'billetkontrollor-bestilling/:forestillingId/:opfoerelseId',
    component: BilletkontrollorBestilling,
  },

  // Omdirigerer ukendte adresser til oversigten over forestillinger
  {
    path: '**',
    redirectTo: 'forestillinger',
  },
];
