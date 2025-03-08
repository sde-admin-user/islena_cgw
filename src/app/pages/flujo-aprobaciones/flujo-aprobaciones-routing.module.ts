import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { FlujoAprobacionesPage } from './flujo-aprobaciones.page';

const routes: Routes = [
  {
    path: '',
    component: FlujoAprobacionesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FlujoAprobacionesPageRoutingModule {}
