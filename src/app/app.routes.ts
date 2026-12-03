
import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login';
import { Forestillinger } from './components/forestillinger/forestillinger';
import { ForestillingDetaljer } from './components/forestilling-detaljer/forestilling-detaljer';
import { Billetbestilling } from './components/billetbestilling/billetbestilling';
import { Opsummering } from './components/opsummering/opsummering';
import { Ordrebekraeftelse } from './components/ordrebekraeftelse/ordrebekraeftelse';
// import { OpretForestilling } from './components/opret-forestilling/opret-forestilling';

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
  //{
    //path: 'admin',
    //component: OpretForestilling,
  //},
  {
    path: '**',
    redirectTo: 'forestillinger',
  },
];
