import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EncabezadoComponent } from './encabezado/encabezado.component';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { MapaComponent } from './mapa/mapa.component';
import { PiePaginaComponent } from './pie-pagina/pie-pagina.component';
import { PieChartComponent } from './pie-chart/pie-chart.component';
import { NgChartsModule } from 'ng2-charts';
import { MenuButtonComponent } from './menu-button/menu-button.component';
import { MainHeaderComponent } from './main-header/main-header.component';
import { HomeAccountOptionsComponent } from './home-account-options/home-account-options.component';
import { TableOptionsComponent } from './table-options/table-options.component';
import { AlertMessageComponent } from './alert-message/alert-message.component';
import { CargaMasivaComponent } from './carga-masiva/carga-masiva.component';

@NgModule({
  declarations: [
    EncabezadoComponent,
    MapaComponent,
    PiePaginaComponent,
    PieChartComponent,
    MenuButtonComponent,
    MainHeaderComponent,
    HomeAccountOptionsComponent,
    TableOptionsComponent,
    AlertMessageComponent,
    CargaMasivaComponent

  ],
  imports: [
    CommonModule,
    IonicModule,
    RouterModule,
    NgChartsModule
  ],
  exports: [
    EncabezadoComponent,
    MapaComponent,
    PiePaginaComponent,
    PieChartComponent,
    MenuButtonComponent,
    MainHeaderComponent,
    HomeAccountOptionsComponent,
    TableOptionsComponent,
    AlertMessageComponent,
    CargaMasivaComponent
  ]
})
export class ComponentModule { }

