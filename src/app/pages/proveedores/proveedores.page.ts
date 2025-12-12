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
import { ProveedoresService } from 'src/app/services/proveedores.service';
import { GastosService } from 'src/app/services/gastos.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { ProveedoresTiposDeGastosService } from 'src/app/services/proveedores-tipos-de-gastos.service';

interface filtros {
  nombre: any;
  filtro: any;
}

@Component({
  selector: 'app-proveedores',
  templateUrl: './proveedores.page.html',
  styleUrls: ['./proveedores.page.scss'],
})
export class ProveedoresPage   {
  isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];

  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Nombre', filtro: 'nombrE_PROVEEDOR' };
  filtros: any = [{ nombre: 'Nombre', filtro: 'nombrE_PROVEEDOR' }];

  sucursales: any[] = [];
  proveedor = {
    id:null,
    iD_SUCURSAL: 1,
    codigO_PROVEEDOR:null,
    nombrE_PROVEEDOR: null,
   cedulA_JURIDICA: null,
    correo: null,
    telefono:null,
    descripcion: null,
    estado: 'A',
   fechA_CREACION: new Date(),
   fechA_EDICION: null,
   creadO_POR:'sdeuser',
    editadO_POR: null
  };
  softland =  'N';
  proveedoresDB:any[]=[];
  proveedoresDBSoftland:any[]=[];
  tiposDeGastos:any[]=[];
  tipoDeGasto =  {
    id:null,
    iD_PROVEEDOR:null,
    iD_TIPO_DE_GASTO:null
  }
  tiposDeGastosProveedores: any[]=[];
  gestionarTipoDeGasto = false;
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
    public departamentosService: DepartamentosService,
    public proveedoresService: ProveedoresService,
   public tiposGastosService: TiposGastosService,
   public proveedoresTiposDeGastosService: ProveedoresTiposDeGastosService

  ) {
    this.checkScreenSize();
    this.cargarTiposDeGastos();
  }
  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.checkScreenSize();
  }
  checkScreenSize() {
    this.isSmallScreen = window.innerWidth < 768;
  }

  async eliminarTipoDeGasto(index){


if(this.tiposDeGastosProveedores[index].id){
await this.proveedoresTiposDeGastosService.syncDeleteProveedorTipoDeGastoToPromise(
  this.tiposDeGastosProveedores[index].id
)
}
 this.tiposDeGastosProveedores.slice(index, 1);
 this.cargarGastos();
  }

  resetear() {
  this.isOpen = false;

  this.data = [];
  this.temp = [];

  this.pageSize = 6;
  this.currentPage = 1;

  this.filtro = { nombre: 'Nombre', filtro: 'nombrE_PROVEEDOR' };
  this.filtros = [
    { nombre: 'Nombre', filtro: 'nombrE_PROVEEDOR' }
  ];

  this.sucursales = [];

  this.proveedor = {
    id: null,
    iD_SUCURSAL: 1, // Preserving initial default
    codigO_PROVEEDOR: null,
    nombrE_PROVEEDOR: null,
    cedulA_JURIDICA: null,
    correo: null,
    telefono: null,
    descripcion: null,
    estado: 'A',
    fechA_CREACION: new Date(),
    fechA_EDICION: null,
    creadO_POR: 'sdeuser',
    editadO_POR: null
  };

  this.softland = 'N';

  this.proveedoresDB = [];
  this.proveedoresDBSoftland = [];

  this.tiposDeGastos = [];

  this.tipoDeGasto = {
    id: null,
    iD_PROVEEDOR: null,
    iD_TIPO_DE_GASTO: null
  };

  this.tiposDeGastosProveedores = [];
  this.gestionarTipoDeGasto = false;
}

  async cargarGastos(){
    let tiposDeGastosProveedores: any  =
    await this.proveedoresTiposDeGastosService.syncGetProveedoresByIdProveedorPromise(
      this.proveedor.id
    );
    this.tiposDeGastosProveedores =  tiposDeGastosProveedores;
  }
async   agregarTipoDeGasto(){

    if(this.proveedor.id){
      this.tipoDeGasto.iD_PROVEEDOR = this.proveedor.id;
      this.tipoDeGasto.iD_TIPO_DE_GASTO = Number(this.tipoDeGasto.iD_TIPO_DE_GASTO );
      console.log(  this.tipoDeGasto);
    await  this.proveedoresTiposDeGastosService.syncPostProveedorTipoDeGastoToPromise(
        this.tipoDeGasto
      );
      this.cargarGastos();

    }else {
      this.tiposDeGastosProveedores.push(this.tipoDeGasto);
    }
    this.gestionarTipoDeGasto = false;
    this.tipoDeGasto =  {
      id:null,
      iD_PROVEEDOR:null,
      iD_TIPO_DE_GASTO:null
    }
  }

  async cargarTiposDeGastos(){
    let tiposDeGastos:any = await this.tiposGastosService.getgastosToPromise();
    this.tiposDeGastos = tiposDeGastos.map((item) => ({
      value: item.id,
      label: item.nombrE_GASTO, // Asegurar que la propiedad está bien escrita
    }));
    console.log('tiposDeGastos',tiposDeGastos);
  }
  resetearDatos() {
this.proveedor = {
  id:null,
  iD_SUCURSAL: 1,
  codigO_PROVEEDOR:null,
  nombrE_PROVEEDOR: null,
 cedulA_JURIDICA: null,
  correo: null,
  telefono:null,
  descripcion: null,
  estado: 'A',
 fechA_CREACION: new Date(),
 fechA_EDICION: null,
 creadO_POR:'sdeuser',
  editadO_POR: null
};
this.tiposDeGastosProveedores = [];
this.gestionarTipoDeGasto = false;
this.tipoDeGasto =  {
  id:null,
  iD_PROVEEDOR:null,
  iD_TIPO_DE_GASTO:''
}

  }

  actualizarSucursal($event){
    this.proveedor.iD_SUCURSAL = $event.value;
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
  this.resetear();
    this.alertasService.presentaLoading('Cargando datos...');
    this.proveedoresService.syncGetProveedoresToPromise().then(
      async (res) => {
        await this.alertasService.loadingDissmiss();
        this.temp = [...res];
        this.data = res;
        this.cargarSucursales();
      },
      async (error) => {
        await this.alertasService.loadingDissmiss();
        this.alertasService.message(
          environment.appName,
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
      'Proveedores'
    );
  }

  // Get total pages for pagination
  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  // Edit user element
  async editarElemento(row) {
    this.softland =  'N';
    this.proveedoresDB = [];
    this.proveedoresDBSoftland = [];
    this.resetearDatos();
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.proveedor = { ...this.data[i] };
      this.cargarGastos();
      this.toggleMenu();
    }
  }

  // Delete user element
  async borrarElemento(row) {
    console.log('row',row)
    let tiposDeGastosProveedores: any  =
    await this.proveedoresTiposDeGastosService.syncGetProveedoresByIdProveedorPromise(
      row.id
    );
    console.log('tiposDeGastosProveedores',tiposDeGastosProveedores)
    if (tiposDeGastosProveedores.length > 0) {

      this.alertasService.message(
        environment.appName,
        'Debes eliminar los tipos de gastos antes de continuar.'
      );
      return
    }
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.borrarProveedor(this.data[i]);
    }
  }

  // Delete user
  async borrarProveedor(proveedor: any) {
    const alert = await this.alertCrl.create({
      subHeader:   environment.appName,
      message: `¿Desea borrar el proveedor ${proveedor.nombrE_PROVEEDOR}?`,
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
            this.proveedoresService
              .syncDeleteProveedorToPromise(proveedor.id)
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


  guardarProveedor() {
    if (this.proveedor.id) {
      this.putProveedor();
    } else {
      this.postProveedor();
    }
    this.toggleMenu();
  }

  async postProveedor() {
    await this.alertasService.presentaLoading('Guardando cambios...');

    this.proveedoresService
      .syncPostProveedorToPromise(this.proveedor)
      .then(
        async (resp:any) => {
          await this.alertasService.loadingDissmiss();
          for (let i = 0; i < this.tiposDeGastosProveedores.length; i++) {
            const item = this.tiposDeGastosProveedores[i];
            console.log(item, 'item');

            if (!item.id) {
              item.iD_PROVEEDOR = resp.id;
              await this.proveedoresTiposDeGastosService.syncPostProveedorTipoDeGastoToPromise(item);
            }
          }

          this.cargarDatos();
        },
        async (error) => {
          await this.alertasService.loadingDissmiss();
        }
      );
  }
  async putProveedor() {
    await this.alertasService.presentaLoading('Guardando cambios...');
    this.proveedoresService
      .syncPutProveedorToPromise(this.proveedor)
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

 async  proveedoresSoftland(){
  if(!this.softland) return
  await this.alertasService.presentaLoading('Cargando proveedores...');
let proveedores = await this.proveedoresService.syncGetProveedoresSoftlandToPromise();
this.proveedoresDB = proveedores;
this.proveedoresDBSoftland = proveedores.map((item) =>({
  value:item.codigO_PROVEEDOR,
  label:item.nombrE_PROVEEDOR,

}))
await this.alertasService.loadingDissmiss();
console.log('proveedores',proveedores);
  }

  actualizarProveedor($event){
    let id = $event.value;
    let proveedor = this.proveedoresDB.find( p => p.codigO_PROVEEDOR ===  id);
    this.proveedor.codigO_PROVEEDOR = proveedor.codigO_PROVEEDOR;
    this.proveedor.nombrE_PROVEEDOR = proveedor.nombrE_PROVEEDOR;
    this.proveedor.correo = proveedor.correo;
    this.proveedor.telefono = proveedor.telefono;
    console.log('proveedor',proveedor);

  }

}
