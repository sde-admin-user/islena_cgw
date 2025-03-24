import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { LimitesPageRoutingModule } from './limites-routing.module';

import { LimitesPage } from './limites.page';
import { ComponentModule } from 'src/app/components/component.module';
import { Select2Module } from 'ng-select2-component';
import { PipesModule } from 'src/app/pipes/pipes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LimitesPageRoutingModule,
    ComponentModule,
    Select2Module,
    PipesModule
  ],
  declarations: [LimitesPage]
})
export class LimitesPageModule {}
