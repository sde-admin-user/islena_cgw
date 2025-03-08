import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { EditarTipoGastoPageRoutingModule } from './editar-tipo-gasto-routing.module';

import { EditarTipoGastoPage } from './editar-tipo-gasto.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    EditarTipoGastoPageRoutingModule
  ],
  declarations: [EditarTipoGastoPage]
})
export class EditarTipoGastoPageModule {}
