import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PeriodoLiquidacionGastosSinAnticipoPageRoutingModule } from './periodo-liquidacion-gastos-sin-anticipo-routing.module';

import { PeriodoLiquidacionGastosSinAnticipoPage } from './periodo-liquidacion-gastos-sin-anticipo.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';
import { Select2Module } from 'ng-select2-component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PeriodoLiquidacionGastosSinAnticipoPageRoutingModule,
    ComponentModule,
    PipesModule,
    Select2Module
  ],
  declarations: [PeriodoLiquidacionGastosSinAnticipoPage]
})
export class PeriodoLiquidacionGastosSinAnticipoPageModule {}
