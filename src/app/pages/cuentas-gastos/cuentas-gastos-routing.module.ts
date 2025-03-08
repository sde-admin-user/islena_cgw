import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CuentasGastosPage } from './cuentas-gastos.page';

const routes: Routes = [
  {
    path: '',
    component: CuentasGastosPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CuentasGastosPageRoutingModule {}
