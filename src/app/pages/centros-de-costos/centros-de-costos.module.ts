import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CentrosDeCostosPageRoutingModule } from './centros-de-costos-routing.module';

import { CentrosDeCostosPage } from './centros-de-costos.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CentrosDeCostosPageRoutingModule,
    ComponentModule,
    PipesModule
  ],
  declarations: [CentrosDeCostosPage]
})
export class CentrosDeCostosPageModule {}
