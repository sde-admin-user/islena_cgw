import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CentrosDeCostosPage } from './centros-de-costos.page';

const routes: Routes = [
  {
    path: '',
    component: CentrosDeCostosPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CentrosDeCostosPageRoutingModule {}
