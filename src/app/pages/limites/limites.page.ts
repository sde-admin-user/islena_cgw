import { Component, HostListener } from '@angular/core';
import {
  AlertController,
  MenuController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { EditarUsuarioPage } from '../editar-usuario/editar-usuario.page';
import { Usuarios } from 'src/app/models/usuarios';
import { UsuariosMatrizAccesoService } from 'src/app/services/usuarios-matriz-acceso.service';
import { MatrizAccesoService } from 'src/app/services/matriz-acceso.service';
import { ExcelService } from 'src/app/services/excel.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { environment } from 'src/environments/environment';
import { UsuarioCentroCosto } from 'src/app/models/usuarioCentroCosto';
import { DepartamentosService } from 'src/app/services/departamentos.service';
import { ProveedoresService } from 'src/app/services/proveedores.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { LimiteCuentasGastosService } from 'src/app/services/limite-cuentas-gastos.service';

interface filtros {
  nombre: any;
  filtro: any;
}

interface data {
  id: any;
  valor: any;
}
@Component({
  selector: 'app-limites',
  templateUrl: './limites.page.html',
  styleUrls: ['./limites.page.scss'],
})
export class LimitesPage  {
  isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];
  matriz: data[] = [];
  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Nombre', filtro: 'nombre' };
  filtros: any = [
    { nombre: 'Usuario', filtro: 'usuario' },
    { nombre: 'Nombre', filtro: 'nombre' },
    { nombre: 'Apellido', filtro: 'apellido' },
  ];
departamentos:any[]=[];
proveedores:any[]=[];
 limiteTipoGasto = {
  id: null, // Primary Key, Auto-incremented
  iD_USUARIO: null, // Foreign Key to USUARIOS_SUCURSALES (ID)
  iD_TIPO_GASTO: null,
  iD_DEPARTAMENTO: null,
  iD_PROVEEDOR: null,
  iD_CATEGORIA: "G", // VARCHAR(50)
  iD_TIPO_LIMITE: "", // VARCHAR(50)
 nombrE_LIMITE: "", // VARCHAR(255)
montO_LIMITE: 0, // DECIMAL(18,2)
 porcentajE_TOLERANCIA: 0, // DECIMAL(18,2)
fechA_CREACION: new Date(), // Default to current timestamp
  fechA_EDICION: null, // Nullable
  creadO_POR: this.usuariosService.usuario.usuario, // VARCHAR(25) (NOT NULL)
  editadO_POR: null // Nullable
};
tiposDeGastos:any[] =[];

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
    public centrosDeCostosService: UsuarioCentrosCostosService,
    public departamentosService:DepartamentosService,
    public proveedoresService: ProveedoresService,
  public tiposGastosService: TiposGastosService,
  public limitesTiposDeGastosService: LimiteCuentasGastosService
  ) {
    this.checkScreenSize();
    this.cargarTiposDeGastos()
  }
  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.checkScreenSize();
  ;
  }
  checkScreenSize() {
    this.isSmallScreen = window.innerWidth < 768;
  }
  async cargarTiposDeGastos(){
    let tiposDeGastos:any = await this.tiposGastosService.getgastosToPromise();
    this.tiposDeGastos = tiposDeGastos.map((item) => ({
      value: item.id,
      label: item.nombrE_GASTO, // Asegurar que la propiedad está bien escrita
    }));
    console.log('tiposDeGastos',this.tiposDeGastos);
  }
async cargarProveedores(){
  this.proveedores =
  await this.proveedoresService.syncGetProveedoresToPromise();

}
async cargarDepartamentos(){
  this.departamentos =
  await this.departamentosService.syncGetDepartamentoToPromise();

}

resetearDatos() {
  this.isOpen = false;
  // this.isSmallScreen = false;
  // this.data = [];
  // this.temp = [];
  // this.matriz = [];
  // this.pageSize = 6;
  // this.currentPage = 1;
  // this.filtro = { nombre: "Nombre", filtro: "nombre" };
  // this.filtros = [
  //   { nombre: "Usuario", filtro: "usuario" },
  //   { nombre: "Nombre", filtro: "nombre" },
  //   { nombre: "Apellido", filtro: "apellido" }
  // ];
  // this.departamentos = [];
  // this.proveedores = [];
  // this.tiposDeGastos = [];

  this.limiteTipoGasto = {
    id: null, // Primary Key, Auto-incremented
    iD_USUARIO: null, // Foreign Key to USUARIOS_SUCURSALES (ID)
    iD_TIPO_GASTO: null,
    iD_DEPARTAMENTO: null,
    iD_PROVEEDOR: null,
    iD_CATEGORIA: "G", // VARCHAR(50)
    iD_TIPO_LIMITE: "", // VARCHAR(50)
    nombrE_LIMITE: "", // VARCHAR(255)
    montO_LIMITE: 0, // DECIMAL(18,2)
    porcentajE_TOLERANCIA: 0, // DECIMAL(18,2)
    fechA_CREACION: new Date(), // Default to current timestamp
    fechA_EDICION: null, // Nullable
    creadO_POR: this.usuariosService.usuario.usuario, // VARCHAR(25) (NOT NULL)
    editadO_POR: null // Nullable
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
  // Load user data
  cargarDatos() {
    this.alertasService.presentaLoading('Cargando datos...');
    this.limitesTiposDeGastosService.syncGetLimiteCuentasGastosToPromise().then(
      async (res) => {
        await this.alertasService.loadingDissmiss();
        this.temp = [...res];
        this.data = res;
        this.cargarDepartamentos();
        this.cargarProveedores();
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
  editarElemento(row) {
    this.resetearDatos();
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.limiteTipoGasto =  {...this.data[i]};
       this.toggleMenu();
    }
  }


  // Delete user element
  borrarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.borrarLimite(this.data[i]);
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
  toggleMenu(){
    this.menuCtrl.toggle('cuentas-gastos-menu');
  }
  abrirMenu(){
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
  async borrarLimite(limite: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar el centro de costo ${limite.nombrE_LIMITE}?`,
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
            this.limitesTiposDeGastosService.syncDeleteLimiteCuentaGastoToPromise(limite.id).then(
             async  (resp) => {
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



    async guardarLimite() {

      if(this.limiteTipoGasto.id){
        this.putLimite();

      }else {
        this.postLimite();

      }

    }
    async putLimite(){
      try {
        // Show loading indicator
        await this.alertasService.presentaLoading('Guardando cambios...');

        // Perform the API call
       const resp = await this.limitesTiposDeGastosService.syncPutLimiteCuentaGastoToPromise(this.limiteTipoGasto);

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
        this.alertasService.message(environment.appName, 'Lo sentimos, algo salió mal...');
      }
    }

    async postLimite(){
      try {
        // Show loading indicator
        await this.alertasService.presentaLoading('Guardando cambios...');

        // Perform the API call
       const resp = await this.limitesTiposDeGastosService.syncPostLimiteCuentaGastoToPromise(this.limiteTipoGasto);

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
        this.alertasService.message(environment.appName, 'Lo sentimos, algo salió mal...');
      }
    }


}

