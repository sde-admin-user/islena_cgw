import { Component, HostListener } from '@angular/core';
import {
  AlertController,
  MenuController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CrearUsuarioPage } from '../crear-usuario/crear-usuario.page';
import { EditarUsuarioPage } from '../editar-usuario/editar-usuario.page';
import { Usuarios } from 'src/app/models/usuarios';
import { UsuariosMatrizAccesoService } from 'src/app/services/usuarios-matriz-acceso.service';
import { MatrizAccesoService } from 'src/app/services/matriz-acceso.service';
import { ExcelService } from 'src/app/services/excel.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { BancosService } from 'src/app/services/bancos.service';
import { CuentasBancosService } from 'src/app/services/cuentas-bancos.service';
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
  selector: 'app-cuentas-bancos',
  templateUrl: './cuentas-bancos.page.html',
  styleUrls: ['./cuentas-bancos.page.scss'],
})
export class CuentasBancosPage {
  banco: any = {
    id: null,
    iD_COMPANIA: 1,
    iD_SUCURSAL: null,
    iD_MONEDA: 'C',
    iD_BANCO: null,
    iD_TIPO_CUENTA: null,
    nombrE_CUENTA: '',
    numerO_CUENTA: '',
    descripcion: '',
    predeterminado: 'N',
    estado: 'A', // Status of the branch ('A' for active, etc.)
    fechA_CREACION: new Date(), // Creation date (default to current date in actual DB)
    fechA_EDICION: new Date(), // Edit date (nullable)
    creadO_POR: 'sdeadmin', // User who created the record
    editadO_POR: null,
  };
  isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];
  matriz: data[] = [];
  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Nombre Cuenta', filtro: 'nombrE_CUENTA' };
  filtros: any = [
    { nombre: 'Nombre Cuenta', filtro: 'nombrE_CUENTA' },
    { nombre: 'Número Cuenta', filtro: 'numerO_CUENTA' },
  ];
  sucursales: any[] = [];
  bancos: any[] = [];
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
    public bancosService: BancosService,
    public cuentasBancosService: CuentasBancosService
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

  async cargarSucursales() {
    let sucursales = await this.sucursalesService.syncGetSucursalesToPromise();
    this.sucursales = sucursales;
    console.log('sucursales', sucursales);
  }

  async cargarBancos() {
    let bancos = await this.bancosService.syncGetCompaniaBancosByIdToPromise(1);
    this.bancos = bancos;
    console.log('bancos', bancos);
  }
  resetearDatos() {
    this.banco = {
      id: null,
      iD_COMPANIA: 1,
      iD_SUCURSAL: null,
      iD_BANCO: null,
      iD_MONEDA: 'C',
      iD_TIPO_CUENTA: null,
      nombrE_CUENTA: '',
      numerO_CUENTA: '',
      descripcion: '',
      predeterminado: 'N',
      estado: 'A', // Status of the branch ('A' for active, etc.)
      fechA_CREACION: new Date(), // Creation date (default to current date in actual DB)
      fechA_EDICION: new Date(), // Edit date (nullable)
      creadO_POR: 'sdeadmin', // User who created the record
      editadO_POR: null,
    };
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

  resetear() {
    this.banco = {
      id: null,
      iD_COMPANIA: 1,
      iD_SUCURSAL: null,
      iD_MONEDA: 'C',
      iD_BANCO: null,
      iD_TIPO_CUENTA: null,
      nombrE_CUENTA: '',
      numerO_CUENTA: '',
      descripcion: '',
      predeterminado: 'N',
      estado: 'A',
      fechA_CREACION: new Date(),
      fechA_EDICION: new Date(),
      creadO_POR: 'sdeadmin', // Reemplazar si necesitas que sea dinámico
      editadO_POR: null,
    };

    this.isSmallScreen = null;
    this.isOpen = false;
    this.data = [];
    this.temp = [];
    this.matriz = [];
    this.pageSize = 6;
    this.currentPage = 1;

    this.filtro = { nombre: 'Nombre Cuenta', filtro: 'nombrE_CUENTA' };

    this.filtros = [
      { nombre: 'Nombre Cuenta', filtro: 'nombrE_CUENTA' },
      { nombre: 'Número Cuenta', filtro: 'numerO_CUENTA' },
    ];

    this.sucursales = [];
    this.bancos = [];
  }

  // Load user data
  cargarDatos() {
    this.resetear();
    this.alertasService.presentaLoading('Cargando datos...');
    this.cuentasBancosService.syncGetCuentasBancosToPromise().then(
      async (res) => {
        await this.alertasService.loadingDissmiss();
        this.temp = [...res];
        this.data = res;
        this.cargarSucursales();
        this.cargarBancos();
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
      'CuentasBancos'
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
      this.borrarCuentaBanco(this.data[i]);
    }
  }

  // Edit user details
  async editarUsuario(usuario: Usuarios) {
    let rolesArray =
      await this.usuarioMatrizAccesoService.syncGetUsuariosMatrizAccesoByIDtoToPromise(
        usuario.id
      );
    let roles = [];
    if (rolesArray.length == 0) {
      this.editaUsuario(usuario, []);
    }
    rolesArray.forEach(async (role, index) => {
      roles.push(role.iD_MATRIZ_ACCESO);
      if (index == rolesArray.length - 1) {
        this.editaUsuario(usuario, roles);
      }
    });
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
  toggleMenu() {
    this.menuCtrl.toggle('cuentas-gastos-menu');
  }
  abrirMenu() {
    this.resetearDatos();
    this.toggleMenu();
  }
  // Edit user details (continue)
  async editaUsuario(usuario, roles) {
    const matriz =
      await this.matrizAccesoService.syncGetMatrizAccesotoToPromise();
    this.matriz = await this.retornarArreglo(
      matriz,
      'iD_MATRIZ_ACCESO',
      'nombre'
    );
    this.isOpen = true;

    const modal = await this.modalCtrl.create({
      component: EditarUsuarioPage,
      cssClass: 'ui-modal',
      mode: 'ios',
      componentProps: {
        usuario,
        roles,
        matriz: this.matriz,
      },
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data !== undefined) {
        this.cargarDatos();
      }
    }
  }

  // Delete user
  async borrarCuentaBanco(cuentaBanco: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar la cuenta ${cuentaBanco.numerO_CUENTA}?`,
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
            this.cuentasBancosService
              .syncDeleteCuentaBancoToPromise(cuentaBanco.id)
              .then(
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

  async guardarCuentaBanco() {
    if (this.banco.id) {
      this.putCuentaBanco();
    } else {
      this.postCuentaBanco();
    }
  }
  async putCuentaBanco() {
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp = await this.cuentasBancosService.syncPutCuentaBancoToPromise(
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

  async postCuentaBanco() {
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp = await this.cuentasBancosService.syncPostCuentaBancoToPromise(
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
