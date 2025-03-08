import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { EditarTipoGastoPage } from './editar-tipo-gasto.page';

const routes: Routes = [
  {
    path: '',
    component: EditarTipoGastoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EditarTipoGastoPageRoutingModule {}
