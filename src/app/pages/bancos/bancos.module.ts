import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { BancosPageRoutingModule } from './bancos-routing.module';

import { BancosPage } from './bancos.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    BancosPageRoutingModule,
    ComponentModule,
    PipesModule
  ],
  declarations: [BancosPage]
})
export class BancosPageModule {}
