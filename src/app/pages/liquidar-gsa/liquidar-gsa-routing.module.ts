import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { LiquidarGsaPage } from './liquidar-gsa.page';

const routes: Routes = [
  {
    path: '',
    component: LiquidarGsaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LiquidarGsaPageRoutingModule {}
