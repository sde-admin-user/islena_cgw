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
import { BancosService } from 'src/app/services/bancos.service';
import { environment } from 'src/environments/environment';

interface filtros {
  nombre: any;
  filtro: any;
}

interface data {
  id: any;
  valor: any;
}

@Component({
  selector: 'app-bancos',
  templateUrl: './bancos.page.html',
  styleUrls: ['./bancos.page.scss'],
})
export class BancosPage {
  banco = {
    id: null,
   iD_COMPANIA:1,
    nombrE_BANCO: '',
    codigO_BANCO: '',
    descripcion: '',
    estado: 'A',
    fechA_CREACION: new Date(),
    fechA_EDICION: null,
    creadO_POR: 'sdeuser',
    editadO_POR: '',
  };
  isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];
  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Nombre Banco', filtro: 'codigO_BANCO' };
  filtros: any = [
    { nombre: 'Código Banco', filtro: 'codigO_BANCO' },
    { nombre: 'Nombre Banco', filtro: 'nombrE_BANCO' }
  ];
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
    public bancosService: BancosService,
    public menuCtrl: MenuController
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

  toggleMenu() {
    this.menuCtrl.toggle('cuentas-gastos-menu');
  }
  abrirMenu() {
    this.resetearDatos();
    this.toggleMenu();
  }

  resetearDatos() {
    this.banco = {
      id: null,
      iD_COMPANIA:1,
      nombrE_BANCO: '',
      codigO_BANCO: '',
      descripcion: '',
      estado: 'A',
      fechA_CREACION: new Date(),
      fechA_EDICION: null,
      creadO_POR: 'sdeuser',
      editadO_POR: '',
    };
  }
resetear() {
  this.banco = {
    id: null,
    iD_COMPANIA: 1,
    nombrE_BANCO: '',
    codigO_BANCO: '',
    descripcion: '',
    estado: 'A',
    fechA_CREACION: new Date(),
    fechA_EDICION: null,
    creadO_POR: 'sdeuser', // puedes reemplazar esto dinámicamente si es necesario
    editadO_POR: '',
  };

  this.isSmallScreen = null;
  this.isOpen = false;
  this.data = [];
  this.temp = [];
  this.pageSize = 6;
  this.currentPage = 1;

  this.filtro = { nombre: 'Nombre Banco', filtro: 'codigO_BANCO' };

  this.filtros = [
    { nombre: 'Código Banco', filtro: 'codigO_BANCO' },
    { nombre: 'Nombre Banco', filtro: 'nombrE_BANCO' }
  ];
}

  // Load user data
  cargarDatos() {
    this.resetear();
    this.alertasService.presentaLoading('Cargando datos...');
    this.bancosService.syncGetCompaniaBancosByIdToPromise(1).then(
      async (res) => {
        await this.alertasService.loadingDissmiss();
        this.temp = [...res];
        this.data = res;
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
      'Bancos'
    );
  }

  // Get total pages for pagination
  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  // Edit user element
  editarElemento(row) {
    this.resetearDatos();
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.banco = { ...this.data[i] };

      this.toggleMenu();
    }
  }
  // Delete user element
  borrarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.borrarUsuario(this.data[i]);
    }
  }

  // Convert model to data type
  async retornarArreglo(array: any[], id: string, valor: string) {
    let data: data[] = [];
    array.forEach((element, index) => {
      let item = {
        id: element[id],
        valor: element[valor],
      };
      data.push(item);

      if (index == array.length - 1) {
        return data;
      }
    });

    return data;
  }

  // Delete user
  async borrarUsuario(item: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar el banco ${item.nombrE_BANCO}?`,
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
            this.bancosService.syncDeleteCompaniaBancoToPromise(item.id).then(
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

  async guardarCompaniaBanco() {
    if (this.banco.id) {
      this.putCompaniaBanco();
    } else {
      this.postCompaniaBanco();
    }
  }
  async putCompaniaBanco() {
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp = await this.bancosService.syncPutCompaniaBancotoToPromise(
        this.banco
      );

      // Hide the loading indicator after the API call
      await this.alertasService.loadingDissmiss();

      // Reset and reload data
      this.resetearDatos();
      this.toggleMenu();
      this.cargarDatos();
    } catch (error) {
      // Hide the loading indicator in case of an error
      await this.alertasService.loadingDissmiss();

      // Show an error message
      this.alertasService.message(
        environment.appName,
        'Lo sentimos, algo salió mal...'
      );
    }
  }

  async postCompaniaBanco() {
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp = await this.bancosService.syncPostCompaniaBancoToPromise(
        this.banco
      );

      // Hide the loading indicator after the API call
      await this.alertasService.loadingDissmiss();

      // Reset and reload data
      this.resetearDatos();
      this.toggleMenu();
      this.cargarDatos();
    } catch (error) {
      // Hide the loading indicator in case of an error
      await this.alertasService.loadingDissmiss();

      // Show an error message
      this.alertasService.message(
        environment.appName,
        'Lo sentimos, algo salió mal...'
      );
    }
  }
}
