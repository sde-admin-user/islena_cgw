import { Component, HostListener, OnInit } from '@angular/core';
import { AlertasService } from 'src/app/services/alertas.service';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { ExcelService } from 'src/app/services/excel.service';
import { Router } from '@angular/router';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { EditarTipoGastoPage } from '../editar-tipo-gasto/editar-tipo-gasto.page';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { TipoGastoPage } from '../tipo-gasto/tipo-gasto.page';
import { UsuariosService } from 'src/app/services/usuarios.service';

@Component({
  selector: 'app-tipos-gastos',
  templateUrl: './tipos-gastos.page.html',
  styleUrls: ['./tipos-gastos.page.scss'],
})
export class TiposGastosPage implements OnInit {
  isSmallScreen: boolean | any;
  data: any[] = [];
  temp = [];
  pageSize = 6;
  currentPage = 1;
  filtro: any = { nombre: 'Nombre', filtro: 'nombrE_GASTO' };
  filtros: any = [
    { nombre: 'Nombre', filtro: 'nombrE_GASTO' },
    { nombre: 'Código Gasto', filtro: 'codigO_GASTO' },
  ];

  constructor(
    public modalCtrl: ModalController,
    public router: Router,
    public excelservice: ExcelService,
    public alertCrl: AlertController,
    public alertasService: AlertasService,
    public tiposGastosService: TiposGastosService,
    public popoverController: PopoverController,
    public usuariosService:UsuariosService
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

  async ngOnInit() {
    this.cargarDatos();
  }
  async cargarDatos() {
    this.data = await this.tiposGastosService.getgastosToPromise();
    this.temp = [...this.data];
  }

  //  FILTRO BUSQUEDA

  updateFilter(event, filtro: any) {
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

  // EXPORTAR EXCEL

  descargarDatos() {
    this.excelservice.exportToExcel(
      this.data.filter((e) => e.seleccionado == true).length > 0
        ? this.data.filter((e) => e.seleccionado == true)
        : this.data,
      'TiposDeGastos'
    );
  }

  get ordersToDisplay(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  async editarElemento(gasto: any) {
    const modal = await this.modalCtrl.create({
      component: EditarTipoGastoPage,
      cssClass: 'ui-modal',
      mode: 'md',
      componentProps: {
        gasto: { ...gasto },
      },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
      this.cargarDatos();
    }
  }

  async crearTipoGasto() {
    const modal = await this.modalCtrl.create({
      component: TipoGastoPage,
      cssClass: 'ui-modal',
      mode: 'md',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
      this.cargarDatos();
    }
  }

  async borrarElemento(item: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar el tipo de gasto ${item.nombrE_GASTO}?`,
      mode: 'ios',
      buttons: [
        {
          text: 'cancelar',
          role: 'cancel',
          handler: () => {},
        },
        {
          text: 'continuar',
          role: 'confirm',
          handler: async () => {
            this.alertasService.presentaLoading('Borrando datos..');
            this.tiposGastosService.syncDeleteTipoGastoToPromise(item.id).then(
              async (resp) => {
                await this.alertasService.loadingDissmiss();
                this.cargarDatos();
              },
              async (error) => {
                await this.alertasService.loadingDissmiss();
                this.alertasService.message(
                  'Control de Viáticos',
                  'Lo sentimos algo salio mal...'
                );
              }
            );
          },
        },
      ],
    });
    alert.present();
  }
}
