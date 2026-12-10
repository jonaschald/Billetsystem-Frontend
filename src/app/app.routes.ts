
import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login';
import { Forestillinger } from './components/kunde-sider/forestillinger/forestillinger';
import { ForestillingDetaljer } from './components/kunde-sider/forestilling-detaljer/forestilling-detaljer';
import { Billetbestilling } from './components/kunde-sider/billetbestilling/billetbestilling';
import { Opsummering } from './components/kunde-sider/opsummering/opsummering';
import { Ordrebekraeftelse } from './components/kunde-sider/ordrebekraeftelse/ordrebekraeftelse';
import { OpretForestilling } from './components/admin-sider/opret-forestilling/opret-forestilling';
import { OpretOpfoerelser } from './components/admin-sider/opret-opfoerelser/opret-opfoerelser';
import { Billetkontrollor } from './components/billetkontrollor-sider/billetkontrollor/billetkontrollor';
import { BilletkontrollorDetaljer } from './components/billetkontrollor-sider/billetkontrollor-detaljer/billetkontrollor-detaljer';
import { BilletkontrollorBestilling } from './components/billetkontrollor-sider/billetkontrollor-bestilling/billetkontrollor-bestilling';
import { BilletkontrollorOpsummering } from './components/billetkontrollor-sider/billetkontrollor-opsummering/billetkontrollor-opsummering';
import { BilletkontrollorOrdrebekraeftelse } from './components/billetkontrollor-sider/billetkontrollor-ordrebekraeftelse/billetkontrollor-ordrebekraeftelse';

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
