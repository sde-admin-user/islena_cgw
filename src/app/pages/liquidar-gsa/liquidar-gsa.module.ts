import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { LiquidarGsaPageRoutingModule } from './liquidar-gsa-routing.module';

import { LiquidarGsaPage } from './liquidar-gsa.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LiquidarGsaPageRoutingModule
  ],
  declarations: [LiquidarGsaPage]
})
export class LiquidarGsaPageModule {}
