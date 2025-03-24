import { NgModule } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { EditarPeriodoLiquidacionGastosSinAnticipoPageRoutingModule } from './editar-periodo-liquidacion-gastos-sin-anticipo-routing.module';

import { EditarPeriodoLiquidacionGastosSinAnticipoPage } from './editar-periodo-liquidacion-gastos-sin-anticipo.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';
import { Select2Module } from 'ng-select2-component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    EditarPeriodoLiquidacionGastosSinAnticipoPageRoutingModule,
    ComponentModule,
    PipesModule,
    Select2Module,
        CurrencyPipe
  ],
  declarations: [EditarPeriodoLiquidacionGastosSinAnticipoPage]
})
export class EditarPeriodoLiquidacionGastosSinAnticipoPageModule {}
