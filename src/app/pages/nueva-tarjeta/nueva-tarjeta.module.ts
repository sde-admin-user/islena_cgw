import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { NuevaTarjetaPageRoutingModule } from './nueva-tarjeta-routing.module';

import { NuevaTarjetaPage } from './nueva-tarjeta.page';
import { Select2Module } from 'ng-select2-component';
import { PipesModule } from 'src/app/pipes/pipes.module';
import { ComponentModule } from 'src/app/components/component.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    NuevaTarjetaPageRoutingModule,
    ReactiveFormsModule,
    Select2Module,
    PipesModule,
    ComponentModule
  ],
  declarations: [NuevaTarjetaPage]
})
export class NuevaTarjetaPageModule {}
