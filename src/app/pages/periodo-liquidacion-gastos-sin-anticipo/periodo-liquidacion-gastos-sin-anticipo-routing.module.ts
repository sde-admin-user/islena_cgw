import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PeriodoLiquidacionGastosSinAnticipoPage } from './periodo-liquidacion-gastos-sin-anticipo.page';

const routes: Routes = [
  {
    path: '',
    component: PeriodoLiquidacionGastosSinAnticipoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PeriodoLiquidacionGastosSinAnticipoPageRoutingModule {}
