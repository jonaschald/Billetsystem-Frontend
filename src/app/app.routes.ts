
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
import { BilletkontrollorOpsummering } from './components/billetkontrollor-opsummering/billetkontrollor-opsummering';
import { BilletkontrollorOrdrebekraeftelse } from './components/billetkontrollor-ordrebekraeftelse/billetkontrollor-ordrebekraeftelse';

// Definerer alle navigationsruter i applikationen
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'forestillinger',
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'forestillinger',
    component: Forestillinger,
  },
  {
    path: 'forestilling-detaljer/:id',
    component: ForestillingDetaljer,
  },
  {
    path: 'billetbestilling/:id',
    component: Billetbestilling,
  },
  {
    path: 'opsummering/:id',
    component: Opsummering,
  },
  {
    path: 'ordrebekraeftelse/:id',
    component: Ordrebekraeftelse,
  },
  {
    path: 'admin',
    component: OpretForestilling,
  },
  {
    path: 'opret-opfoerelser',
    component: OpretOpfoerelser,
  },
  {
    path: 'billetkontrollor',
    component: Billetkontrollor,
  },
  {
    path: 'billetkontrollor-detaljer/:id',
    component: BilletkontrollorDetaljer,
  },
  {
    path: 'billetkontrollor-bestilling/:forestillingId/:opfoerelseId',
    component: BilletkontrollorBestilling,
  },

  // Viser billetkontrollørens opsummering
  {
    path: 'billetkontrollor-opsummering/:forestillingId/:opfoerelseId',
    component: BilletkontrollorOpsummering,
  },

  // Viser billetkontrollørens ordrebekræftelse
  {
    path: 'billetkontrollor-ordrebekraeftelse/:forestillingId/:opfoerelseId',
    component: BilletkontrollorOrdrebekraeftelse,
  },

  {
    path: '**',
    redirectTo: 'forestillinger',
  },
];
