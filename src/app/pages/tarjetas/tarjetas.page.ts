import { Component, HostListener } from '@angular/core';
import { AlertasService } from 'src/app/services/alertas.service';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { ExcelService } from 'src/app/services/excel.service';
import { Router } from '@angular/router';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { TarjetasService } from 'src/app/services/tarjetas.service';
import { HorarioTarjetasService } from 'src/app/services/horario-tarjetas.service';
import { TiposDeGastosTarjetasService } from 'src/app/services/tipos-de-gastos-tarjetas.service';
import { environment } from 'src/environments/environment';
@Component({
  selector: 'app-tarjetas',
  templateUrl: './tarjetas.page.html',
  styleUrls: ['./tarjetas.page.scss'],
})
export class TarjetasPage {
  isSmallScreen: boolean | any;
  data: any[] = [];
  temp = [];
  pageSize = 6;
  currentPage = 1;
  filtro: any = { nombre: 'Nombre Tarjeta', filtro: 'nombrE_TARJETA' };
  filtros: any = [{ nombre: 'Nombre Tarjeta', filtro: 'nombrE_TARJETA' }];
  constructor(
    public modalCtrl: ModalController,
    public router: Router,
    public excelservice: ExcelService,
    public alertCrl: AlertController,
    public alertasService: AlertasService,
    public tiposGastosService: TiposGastosService,
    public popoverController: PopoverController,
    public usuariosService: UsuariosService,
    public alertsService: AlertasService,
    public tarjetasService: TarjetasService,
    public horarioTarjetasService: HorarioTarjetasService,
    public tiposDeGastosTarjetasService: TiposDeGastosTarjetasService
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

  async ionViewWillEnter() {
    this.cargarDatos();
  }
  async cargarDatos() {
    this.data = await this.tarjetasService.syncGetTarjetasToPromise();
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
      'Tarjetas'
    );
  }

  get ordersToDisplay(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  async editarElemento(tarjeta: any) {
    this.router.navigateByUrl('/inicio/editar-tarjeta/' + tarjeta.id);
  }

  async borrarElemento(tarjeta: any) {
    const alert = await this.alertCrl.create({
      subHeader: environment.appName,
      message: `¿Desea borrar la tarjeta ${tarjeta.nombrE_TARJETA}?`,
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
            this.eliminarTarjeta(tarjeta);
          },
        },
      ],
    });
    alert.present();
  }

  async eliminarTarjeta(tarjeta) {
    try {
      this.alertasService.presentaLoading('Borrando datos...');

      // Obtener los datos relacionados con la tarjeta en paralelo
      const [horarioTarjeta, tiposDeGastosTarjeta] = await Promise.all([
        this.horarioTarjetasService.syncGetHorarioTarjetaToPromise(tarjeta.id),
        this.tiposDeGastosTarjetasService.syncGetTiposDeGastosTarjetaToPromise(
          tarjeta.id
        ),
      ]);

      // Eliminar horarios en paralelo
      await Promise.all(
        horarioTarjeta.map((h) =>
          this.horarioTarjetasService.syncDeleteHorarioTarjetaToPromise(h.id)
        )
      );

      // Eliminar tipos de gastos en paralelo
      await Promise.all(
        tiposDeGastosTarjeta.map((t) =>
          this.tiposDeGastosTarjetasService.syncDeleteTipoDeGastoTarjetaToPromise(
            t.id
          )
        )
      );

      // Eliminar la tarjeta
      await this.tarjetasService.syncDeleteTarjetaToPromise(tarjeta.id);

      // Cargar los datos nuevamente y ocultar el loading
      this.cargarDatos();
      await this.alertasService.loadingDissmiss();
    } catch (error) {
      await this.alertasService.loadingDissmiss();
      this.alertasService.message(
        environment.appName,
        'Lo sentimos, algo salió mal...'
      );
      console.error('Error al eliminar la tarjeta:', error);
    }
  }

  addCard() {
    this.router.navigateByUrl('/inicio/nueva-tarjeta');
  }
}
