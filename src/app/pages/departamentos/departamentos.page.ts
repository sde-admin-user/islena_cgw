import { Component, HostListener } from '@angular/core';
import {
  AlertController,
  MenuController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { UsuariosMatrizAccesoService } from 'src/app/services/usuarios-matriz-acceso.service';
import { MatrizAccesoService } from 'src/app/services/matriz-acceso.service';
import { ExcelService } from 'src/app/services/excel.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { environment } from 'src/environments/environment';
import { DepartamentosService } from 'src/app/services/departamentos.service';

interface filtros {
  nombre: any;
  filtro: any;
}

@Component({
  selector: 'app-departamentos',
  templateUrl: './departamentos.page.html',
  styleUrls: ['./departamentos.page.scss'],
})
export class DepartamentosPage {
  isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];

  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Nombre', filtro: 'nombrE_DEPARTAMENTO' };
  filtros: any = [{ nombre: 'Nombre', filtro: 'nombrE_DEPARTAMENTO' }];

  departamento: any = {
    id: null,
    iD_SUCURSAL: null,
    codigO_DEPARTAMENTO: null,
    nombrE_DEPARTAMENTO: null,
    descripcion: null,
  };
  gestionarDepartamento = false;
  departamentos: any[] = [];
  indexDepartamento = null;
  sucursales: any[] = [];
  constructor(
    public usuariosService: UsuariosService,
    public alertasService: AlertasService,
    public modalCtrl: ModalController,
    public alertCrl: AlertController,
    public usuarioMatrizAccesoService: UsuariosMatrizAccesoService,
    public matrizAccesoService: MatrizAccesoService,
    public excelservice: ExcelService,
    public centroCostosService: UsuarioCentrosCostosService,
    public popoverController: PopoverController,
    public menuCtrl: MenuController,
    public sucursalesService: SucursalesService,
    public centrosDeCostoServie: UsuarioCentrosCostosService,
    public departamentosService: DepartamentosService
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
  resetearDatos() {
    this.indexDepartamento = null;
    this.departamentos = [];

    this.departamento = {
      id: null,
      iD_SUCURSAL: null,
      codigO_DEPARTAMENTO: null,
      nombrE_DEPARTAMENTO: null,
      descripcion: null,
    };
  }
  async cargarSucursales() {
    let sucursales = await this.sucursalesService.syncGetSucursalesToPromise();
    this.sucursales = sucursales.map((item) => ({
      value: item.id,
      label: item.nombrE_SUCURSAL,
    }));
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
  toggleMenu() {
    this.menuCtrl.toggle('sucursales-menu');
  }
  abrirMenu() {
    this.resetearDatos();
    this.toggleMenu();
  }
  // Load user data
  cargarDatos() {
    this.pageSize = 6;
    this.currentPage = 1;
    this.temp = [];
    this.data = [];
    this.alertasService.presentaLoading('Cargando datos...');
    this.departamentosService.syncGetDepartamentoToPromise().then(
      async (res) => {
        await this.alertasService.loadingDissmiss();
        this.temp = [...res];
        this.data = res;
        this.cargarSucursales();
      },
      async (error) => {
        await this.alertasService.loadingDissmiss();
        this.alertasService.message(
          'Control de Viáticos',
          'Error cargando usuarios...'
        );
      }
    );
  }

  // Lifecycle hook when the page is about to enter
  ionViewWillEnter() {
    this.cargarDatos();
  }

  // Update filter based on user input
  updateFilter(event, filtro: filtros) {
    const val = event.target.value.toLowerCase();
    const temp = this.temp.filter(function (d) {
      return d[filtro.filtro].toLowerCase().indexOf(val) !== -1 || !val;
    });
    this.data = temp;
  }

  // Export data to Excel
  descargarDatos() {
    this.excelservice.exportToExcel(
      this.data.filter((e) => e.seleccionado == true).length > 0
        ? this.data.filter((e) => e.seleccionado == true)
        : this.data,
      'ControlUsuarios'
    );
  }

  // Get total pages for pagination
  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  // Edit user element
  async editarElemento(row) {
    this.resetearDatos();
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.departamento = { ...this.data[i] };
      this.toggleMenu();
    }
  }

  // Delete user element
  borrarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.borrarSucursal(this.data[i]);
    }
  }

  // Delete user
  async borrarSucursal(departamento: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar el departamento ${departamento.nombrE_DEPARTAMENTO}?`,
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
            this.departamentosService
              .syncDeleteDepartamentoToPromise(departamento.id)
              .then(
                async (resp) => {
                  await this.alertasService.loadingDissmiss();
                  this.cargarDatos();
                },
                async (error) => {
                  await this.alertasService.loadingDissmiss();
                  this.alertasService.message(
                    environment.appName,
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

  // Paginated data

  // Get paginated data for the current page
  get paginatedData(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  // Go to the next page
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  // Go to the previous page
  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  // Select or deselect all items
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

  agregarDepartamento() {
    this.gestionarDepartamento = !this.gestionarDepartamento;
  }
  guardarDepartamento() {
    if (this.departamento.id) {
      this.putDepartamento();
    } else {
      this.postDepartamento();
    }
    this.toggleMenu();
  }

  async postDepartamento() {
    await this.alertasService.presentaLoading('Guardando cambios...');
    console.log(
      'postDepartamento',
      this.departamento,
      this.departamento,
      'sucu'
    );
    this.departamentosService
      .syncPostDepartamentoToPromise(this.departamento)
      .then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();
          this.cargarDatos();
        },
        async (error) => {
          await this.alertasService.loadingDissmiss();
        }
      );
  }
  async putDepartamento() {
    await this.alertasService.presentaLoading('Guardando cambios...');
    this.departamentosService
      .syncPutDepartamentoToPromise(this.departamento)
      .then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();
          this.cargarDatos();
        },
        async (error) => {
          await this.alertasService.loadingDissmiss();
        }
      );
  }

  editarDepartamento(item, index) {
    this.gestionarDepartamento = true;
    this.departamento = { ...item };
    this.indexDepartamento = index;
    console.log('this.indexDepartamento ', this.indexDepartamento);
  }

  async eliminarDepartamento(item, index) {
    if (this.departamento.id) {
      await this.departamentosService.syncDeleteDepartamentoToPromise(item.id);
      this.cargarDatos();
    } else {
      this.departamentos.splice(index, 1);
    }
  }
  actualizarSucursal($event) {
    console.log($event);
    this.departamento.iD_SUCURSAL = $event.value;
  }
}
