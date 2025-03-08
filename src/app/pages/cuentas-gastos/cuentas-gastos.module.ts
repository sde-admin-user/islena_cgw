import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CuentasGastosPageRoutingModule } from './cuentas-gastos-routing.module';

import { CuentasGastosPage } from './cuentas-gastos.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';
import { Select2, Select2Hint, Select2Label } from 'ng-select2-component';
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CuentasGastosPageRoutingModule,
    ComponentModule,
    PipesModule,
    Select2,
    Select2Hint,
    Select2Label,
    Select2Hint
  ],
  declarations: [CuentasGastosPage]
})
export class CuentasGastosPageModule {}
