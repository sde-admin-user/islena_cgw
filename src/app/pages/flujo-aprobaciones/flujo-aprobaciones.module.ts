import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { FlujoAprobacionesPageRoutingModule } from './flujo-aprobaciones-routing.module';

import { FlujoAprobacionesPage } from './flujo-aprobaciones.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FlujoAprobacionesPageRoutingModule,
    ComponentModule,
    PipesModule
  ],
  declarations: [FlujoAprobacionesPage]
})
export class FlujoAprobacionesPageModule {}
