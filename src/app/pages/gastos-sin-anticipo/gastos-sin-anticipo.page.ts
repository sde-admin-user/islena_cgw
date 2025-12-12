import { Component, HostListener } from '@angular/core';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { AlertasService } from 'src/app/services/alertas.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { Router } from '@angular/router';
import { CompaniasService } from 'src/app/services/companias.service';
import { FiltroGastosSinAnticipoPage } from '../filtro-gastos-sin-anticipo/filtro-gastos-sin-anticipo.page';
import { format } from 'date-fns';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { LiquidacionSinAnticipoService } from 'src/app/services/liquidacion-sin-anticipo.service';

import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { PeriodosLiquidacionesService } from 'src/app/services/periodos-liquidaciones.service';
import { ExcelService } from 'src/app/services/excel.service';
interface filtros {
  nombre: any;
  filtro: any;
}
@Component({
  selector: 'app-gastos-sin-anticipo',
  templateUrl: './gastos-sin-anticipo.page.html',
  styleUrls: ['./gastos-sin-anticipo.page.scss'],
})
export class GastosSinAnticipoPage {
  isSmallScreen: boolean | any;
  gastosSinAnticipo: GastoSinAnticipo[] = [];
  isOpen: boolean = false;
  compania = null;
  data: any[] = [];
  multi: any = 'multi';
  temp = [];
  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Justificación', filtro: 'detalle' };
  filtros: any = [{ nombre: 'Justificación  ', filtro: 'detalle' }];
  gastos = [];
  liquidaciones = [];
  constructor(
    public alertasService: AlertasService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public modalCtrl: ModalController,
    public router: Router,
    public alertCtrl: AlertController,
    public companiasService: CompaniasService,
    public usuariosService: UsuariosService,
    public liquidacionesSinAnticipoService: LiquidacionSinAnticipoService,
    public popoverController: PopoverController,
    public periodosLiquidacionesService: PeriodosLiquidacionesService,
    public excelservice: ExcelService
  ) {
    this.checkScreenSize();
  }
  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.checkScreenSize();
  }
  checkScreenSize() {
    this.isSmallScreen = window.innerWidth < 768;
  }
  async tableOptions(e: Event) {
    const popover = await this.popoverController.create({
      component: TableOptionsComponent,
      event: e,
      componentProps: {
        filtros: this.filtros,
      },
    });

    await popover.present();

    const { data } = await popover.onDidDismiss();

    if (data) {
      this.filtro = data;
    }
  }

  ionViewWillEnter() {
    this.cargarDatos();
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  updateFilter(event, filtro: filtros) {
    const val = event.target.value.toLowerCase();
    // filter our data
    const temp = this.temp.filter(function (d) {
      return d[filtro.filtro].toLowerCase().indexOf(val) !== -1 || !val;
    });
    // update the data
    this.data = temp;
    // Whenever the filter changes, always go back to the first page
    // this.table.offset = 0;
  }

  async cargarDatos() {
    try {
      this.gastosSinAnticipoService.liquidacionAnticipo = null;
      await this.alertasService.presentaLoading('Cargando datos...');

      const resp =
        await this.periodosLiquidacionesService.syncGetPeriodoLiquidacionesBySucursalToPromise(
          1
        );
        
      console.log('Liquidaciones:', resp);

      this.liquidaciones = resp || []; // Asegura que no sea null
      this.data = resp || [];
      this.temp = [...this.data];

      await this.alertasService.loadingDissmiss();
    } catch (error) {
      console.error('Error al cargar datos:', error);
      await this.alertasService.loadingDissmiss();
    }
  }

  editarElemento(row) {
    this.router.navigate([
      '/inicio/editar-periodo-liquidacion-gastos-sin-anticipo/' + row.id,
    ]);
  }
  borrarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
    }
  }
  async filtroGastosSinAnticipo() {
    const modal = await this.modalCtrl.create({
      component: FiltroGastosSinAnticipoPage,
      cssClass: 'ui-modal',
      mode: 'ios',
    });

    modal.present();
    const { data } = await modal.onWillDismiss();
    if (data != undefined) {
      this.gastosSinAnticipoService.compania = null;
      this.gastosSinAnticipoService.filtro = data;
    }
  }

  async liquidarGSA() {
    this.router.navigateByUrl(
      '/inicio/periodo-liquidacion-gastos-sin-anticipo'
    );
  }

  get ordersToDisplay(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  // PAGINATED DATA
  get paginatedData(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  // NEXT PAGE
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  // PREVIOUS PAGE
  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  // SELECCIONAR TODO
  selectAll(event) {
    if (event.detail.checked) {
      this.data.forEach((item) => {
        item.seleccionado = true;
      });
    } else {
      this.data.forEach((item) => {
        item.seleccionado = false;
      });
    }
  }

  onSearchChange($event) {}

  async seleccionarCompania() {
    if (this.gastosSinAnticipoService.filtro.compania) {
      return this.liquidacionGastos();
    }
    let companias = await this.companiasService.syncGetCompaniasToPromise();
    let inputs = [];
    companias.forEach(async (compania, index) => {
      let label = {
        label: compania.nombre,
        type: 'radio',
        value: compania,
      };
      inputs.push(label);
      if (companias.length - 1 == index) {
        const alert = await this.alertCtrl.create({
          header: 'Control de Viáticos',
          subHeader: 'Seleccione una compañia',
          mode: 'ios',
          buttons: [
            {
              text: 'Cancel',
              role: 'cancel',
              handler: () => {},
            },
            {
              text: 'OK',
              role: 'confirm',
              handler: (data) => {
                this.gastosSinAnticipoService.filtro = {
                  compania: null,
                  moneda: null,
                  estado: null,
                  valor1: new Date(format(new Date(), 'yyy-MM-dd'))
                    .toISOString()
                    .split('T')[0],
                  valor2: new Date(format(new Date(), 'yyy-MM-dd'))
                    .toISOString()
                    .split('T')[0],
                };
                this.gastosSinAnticipoService.compania = data;
                this.liquidacionGastos();
              },
            },
          ],
          inputs: inputs,
        });

        await alert.present();
      }
    });
  }

  descargarDatos() {
    this.excelservice.exportToExcel(
      this.data.filter((e) => e.seleccionado == true).length > 0
        ? this.data.filter((e) => e.seleccionado == true)
        : this.data,
      'Periodos Liquidaciones'
    );
  }
  liquidarGastos() {
    this.alertasService.message(
      'Control de Viáticos',
      'Ajustando cambios en  modulo, estara diponible el dia Viernes en la reunion que tendremos.'
    );
  }
  liquidacionGastos() {
    if (this.gastosSinAnticipoService.moneda) {
      return this.router.navigateByUrl(
        '/inicio/liquidacion-gastos-sin-anticipo',
        { replaceUrl: true }
      );
    }
    let dolares = this.gastos.filter(
      (e) =>
        e.moneda == '$' &&
        e.compania == this.gastosSinAnticipoService.compania.nombre
    );
    let colones = this.gastos.filter(
      (e) =>
        e.moneda == '¢' &&
        e.compania == this.gastosSinAnticipoService.compania.nombre
    );

    if (dolares.length > 0 && colones.length > 0) {
      this.seleccionaeMoneda(dolares, colones);
      return;
    }

    if (dolares.length > 0) {
      this.gastosSinAnticipoService.moneda = '$';
    }

    if (colones.length > 0) {
      this.gastosSinAnticipoService.moneda = '¢';
    }

    this.gastosSinAnticipoService.gastos = this.gastos.filter((e) =>
      this.gastosSinAnticipoService.compania
        ? e.coD_COMPANIA == this.gastosSinAnticipoService.compania.nombre
        : e.compania == this.gastosSinAnticipoService.filtro.compania
    );

    this.router.navigateByUrl('/inicio/liquidacion-gastos-sin-anticipo', {
      replaceUrl: true,
    });
  }

  async seleccionaeMoneda(dolares, colones) {
    const alert = await this.alertCtrl.create({
      header: 'Seleccionar Moneda',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: (data) => {},
        },
        {
          text: 'OK',
          role: 'confirm',
          handler: (data) => {
            this.gastosSinAnticipoService.moneda = data;

            if (data == '¢') {
              this.gastosSinAnticipoService.gastos = colones;
            } else if (data == '$') {
              this.gastosSinAnticipoService.gastos = dolares;
            }
            this.liquidacionGastos();
          },
        },
      ],
      inputs: [
        // {
        //   label: 'Dolares',
        //   type: 'radio',
        //   value: '$',
        // },
        {
          label: 'Colones',
          type: 'radio',
          value: '¢',
        },
      ],
    });

    await alert.present();
  }
}
