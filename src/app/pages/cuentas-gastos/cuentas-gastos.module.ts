import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CuentasGastosPageRoutingModule } from './cuentas-gastos-routing.module';

import { CuentasGastosPage } from './cuentas-gastos.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';
import { Select2Module  } from 'ng-select2-component';
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CuentasGastosPageRoutingModule,
    ComponentModule,
    PipesModule,
    Select2Module
  ],
  declarations: [CuentasGastosPage]
})
export class CuentasGastosPageModule {}
