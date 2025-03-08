import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CuentasBancosPage } from './cuentas-bancos.page';

const routes: Routes = [
  {
    path: '',
    component: CuentasBancosPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CuentasBancosPageRoutingModule {}
