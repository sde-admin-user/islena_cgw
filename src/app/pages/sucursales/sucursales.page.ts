import { Component, HostListener } from '@angular/core';
import {
  AlertController,
  MenuController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { Usuarios } from 'src/app/models/usuarios';
import { UsuariosMatrizAccesoService } from 'src/app/services/usuarios-matriz-acceso.service';
import { MatrizAccesoService } from 'src/app/services/matriz-acceso.service';
import { ExcelService } from 'src/app/services/excel.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { SucursalesService } from 'src/app/services/sucursales.service';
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
  selector: 'app-sucursales',
  templateUrl: './sucursales.page.html',
  styleUrls: ['./sucursales.page.scss'],
})
export class SucursalesPage   {
isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];

  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Nombre', filtro: 'nombre' };
  filtros: any = [
    { nombre: 'Usuario', filtro: 'usuario' },
    { nombre: 'Nombre', filtro: 'nombre' },
    { nombre: 'Apellido', filtro: 'apellido' },
  ];
  sucursal = {
    id: null,                                // ID autoincrementable (starts from 1)
    nombrE_SUCURSAL: null,   // Name of the branch
    codigO_SUCURSAL: null,            // Branch code
    telefono: null,              // Phone number of the branch
    correO_ELECTRONICO:null,  // Email address
    descripcion: null,   // Description of the branch (optional)
    estado: "A",                          // Status of the branch ('A' for active, etc.)
    fechA_CREACION: new Date(), // Creation date (default to current date in actual DB)
    fechA_EDICION: new Date(),                  // Edit date (nullable)
    creadO_POR: "sdeadmin",                  // User who created the record
    editadO_POR: null                     // User who edited the record (nullable)
};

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
    public menuCtrl:MenuController,
    public sucursalesService:SucursalesService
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
  resetearDatos(){
    this.sucursal = {
      id: null,                                // ID autoincrementable (starts from 1)
      nombrE_SUCURSAL: null,   // Name of the branch
      codigO_SUCURSAL: null,            // Branch code
      telefono: null,              // Phone number of the branch
      correO_ELECTRONICO:null,  // Email address
      descripcion: null,   // Description of the branch (optional)
      estado: "A",                          // Status of the branch ('A' for active, etc.)
      fechA_CREACION: new Date(), // Creation date (default to current date in actual DB)
      fechA_EDICION: new Date(),                  // Edit date (nullable)
      creadO_POR: "sdeadmin",                  // User who created the record
      editadO_POR: null                     // User who edited the record (nullable)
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
  toggleMenu(){
    this.menuCtrl.toggle('sucursales-menu');
  }
  abrirMenu(){
    this.resetearDatos();
    this.toggleMenu();
  }
  // Load user data
  cargarDatos() {
    this.alertasService.presentaLoading('Cargando datos...');
    this.sucursalesService.syncGetSucursalesToPromise().then(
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
       this.sucursal =  {...this.data[i]};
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
      roles.push(role.iD_ONE_MATRIZ_ACCESO);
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

  // Edit user details (continue)
  async editaUsuario(usuario, roles) {

  }

  // Delete user
  async borrarSucursal(sucursal: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar la sucursal ${sucursal.nombrE_SUCURSAL}?`,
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
            this.sucursalesService.syncDeleteSucursalToPromise(sucursal.id).then(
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



  async guardarSucursal() {

    if(this.sucursal.id){
      this.putSucursal();

    }else {
      this.postSucursal();

    }

  }
  async putSucursal(){
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp = await this.sucursalesService.syncPutSucursalToPromise(this.sucursal);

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

  async postSucursal(){
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp = await this.sucursalesService.syncPostSucursalToPromise(this.sucursal);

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
