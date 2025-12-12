import { Component, HostListener } from '@angular/core';
import {
  AlertController,
  MenuController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { ExcelService } from 'src/app/services/excel.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { environment } from 'src/environments/environment';
import { CuentasGastosService } from '../../services/cuentas-gastos.service';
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
  selector: 'app-cuentas-gastos',
  templateUrl: './cuentas-gastos.page.html',
  styleUrls: ['./cuentas-gastos.page.scss'],
})
export class CuentasGastosPage   {
isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];

  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Gasto', filtro: 'nombrE_CUENTA' };
  filtros: any = [
    { nombre: 'Gasto', filtro: 'nombrE_CUENTA' },
    { nombre: 'Sucursal', filtro: 'nombrE_SUCURSAL' },
    { nombre: 'Número Cuenta', filtro: 'numerO_CUENTA' },
  ];
  limiteGasto = false;

  cuentaGasto = {
    id: null,
    iD_SUCURSAL:null,
    iD_TIPO_GASTO:'',
    iD_MONEDA:'C',
    subtipo:null,
    tipo:null,
    descripcioN_SUBTIPO:null,
    nombrE_CUENTA:'',
    numerO_CUENTA:'',
    descripcion:'',
    estado: "A",                          // Status of the branch ('A' for active, etc.)
    fechA_CREACION: new Date(), // Creation date (default to current date in actual DB)
    fechA_EDICION: new Date(),                  // Edit date (nullable)
    creadO_POR: "sdeadmin",                  // User who created the record
    editadO_POR: null,
      predeterminado:'N'
  }
tiposGastos:any[]=[];
sucursales:any[]=[];
accordion = 'first';

limiteGeneral = {
  id:null,
  iD_CUENTA_GASTO:this.cuentaGasto.id,
  iD_CATEGORIA:'G',// GENERAL G Y INDIVIDUAL I
  iD_TIPO_LIMITE:'G', // GENERAL G  // MULTIPLE M
  iD_USUARIO:null,
  nombrE_LIMITE:null,
  montO_LIMITE:0,
  porcentajE_TOLERANCIA:0,
  fechA_CREACION:new Date(),
  fechA_EDICION:null,
  creadO_POR:'sdeuser',
  editadO_POR:null
}
limitePorUsuario = {
  id:null,
  iD_CUENTA_GASTO:this.cuentaGasto.id,
  iD_CATEGORIA:'I',// GENERAL G Y INDIVIDUAL I
  iD_TIPO_LIMITE:'M', // GENERAL G  // MULTIPLE M
  iD_USUARIO:null,
  nombrE_LIMITE:null,
  montO_LIMITE:0,
  porcentajE_TOLERANCIA:0,
  fechA_CREACION:new Date(),
  fechA_EDICION:null,
  creadO_POR:'sdeuser',
  editadO_POR:null
}
limites:any[] = [];
eliminarLimitesGastosGenerales:any[]=[];
limitesPorUsuario:any[]=[];
agregarLimiteGeneral = false;
agregarLimiteUsuario = false;
usuarios:any[]=[];
rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
companyDomainApi = environment.companyDomainApi;
subtipos: any[] =[];
subtiposDB:any[] =[];
  constructor(
    public usuariosService: UsuariosService,
    public alertasService: AlertasService,
    public modalCtrl: ModalController,
    public alertCrl: AlertController,
    public excelservice: ExcelService,
    public popoverController: PopoverController,
    public menuCtrl: MenuController,
    public sucursalesService: SucursalesService,
    public cuentasGastosSErvice:CuentasGastosService,
    public tiposGastosService:TiposGastosService,
    public limitesCuentasGastosService:LimiteCuentasGastosService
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
  agregarlimites(){
    let limiteGeneral = {
      id:null,
      iD_CATEGORIA:'G',// GENERAL G Y INDIVIDUAL I
      iD_TIPO_LIMITE:'', // UNICO U // MULTIPLE M
      iD_USUARIO:null,
      iD_CUENTA_GASTO:null,
      montO_LIMITE:0,
      porcentajE_TOLERANCIA:0,
      fechA_CREACION:new Date(),
      fechA_EDICION:null,
      creadO_POR:'sdeuser',
      editadO_POR:null
    }
  }
  addLimiteGeneral() {
    let limite = {...this.limiteGeneral};
this.agregarLimiteGeneral = false;
  if(this.limiteGeneral.iD_CUENTA_GASTO){
    this.limites = [];
this.postLimite(limite);
  }else {
    this.limites.push(limite);
    if(this.limiteGeneral.iD_TIPO_LIMITE == 'M'){
      this.limiteGeneral = {
        id:null,
        iD_CUENTA_GASTO:this.cuentaGasto.id,
        iD_CATEGORIA:'G',// GENERAL G Y INDIVIDUAL I
        iD_TIPO_LIMITE:'M', // GENERAL G  // MULTIPLE M
        iD_USUARIO:null,
        nombrE_LIMITE:null,
        montO_LIMITE:0,
        porcentajE_TOLERANCIA:0,
        fechA_CREACION:new Date(),
        fechA_EDICION:null,
        creadO_POR:'sdeuser',
        editadO_POR:null
      }
        }else {
          this.limiteGeneral = {
            id:null,
            iD_CUENTA_GASTO:this.cuentaGasto.id,
            iD_CATEGORIA:'G',// GENERAL G Y INDIVIDUAL I
            iD_TIPO_LIMITE:'G', // GENERAL G  // MULTIPLE M
            iD_USUARIO:null,
            nombrE_LIMITE:null,
            montO_LIMITE:0,
            porcentajE_TOLERANCIA:0,
            fechA_CREACION:new Date(),
            fechA_EDICION:null,
            creadO_POR:'sdeuser',
            editadO_POR:null
          }
        }
  }


  }

  addLimitePorUsuario() {
    let limite = {...this.limitePorUsuario};
this.agregarLimiteUsuario = false;
console.log(limite,'limite')
  if(this.limitePorUsuario.iD_CUENTA_GASTO){
    this.limites = [];
this.postLimite(limite);
  }else {
    this.limites.push(limite);
  }
  this.limitePorUsuario = {
    id:null,
    iD_CUENTA_GASTO:this.cuentaGasto.id,
    iD_CATEGORIA:'I',// GENERAL G Y INDIVIDUAL I
    iD_TIPO_LIMITE:'M', // GENERAL G  // MULTIPLE M
    iD_USUARIO:null,
    nombrE_LIMITE:null,
    montO_LIMITE:0,
    porcentajE_TOLERANCIA:0,
    fechA_CREACION:new Date(),
    fechA_EDICION:null,
    creadO_POR:'sdeuser',
    editadO_POR:null
  }

  }
  async cargarUsuarios(){
    let usuarios = await this.usuariosService.syncGetUsuariosToPromise();
    this.usuarios =  usuarios.map((item) => ({
      value:item.id,
      label:item.nombre
    }))
  }
 async  postLimite(limite){
  console.log('post limite',limite);
   this.limitesCuentasGastosService.syncPostLimiteCuentaGastoToPromise(limite).then( resp =>{
    console.log('limite guardado', resp);
    this.cargarLimites();
   })
  }

  removeLimite(index: number) {

    this.borarLimite(this.limites[index], index);
  }
  resetearDatos(){
    this.limiteGasto = false;
    this.cuentaGasto = {
      id: null,
      iD_SUCURSAL:null,
      iD_MONEDA:'C',
      subtipo:null,
      tipo:null,
      iD_TIPO_GASTO:'',
      nombrE_CUENTA:'',
      numerO_CUENTA:'',
      descripcion:'',
      estado: "A",
      descripcioN_SUBTIPO:null,                // Status of the branch ('A' for active, etc.)
      fechA_CREACION: new Date(), // Creation date (default to current date in actual DB)
      fechA_EDICION: new Date(),                  // Edit date (nullable)
      creadO_POR: "sdeadmin",                  // User who created the record
      editadO_POR: null,
        predeterminado:'N'

    }
  }

  resetear() {
  this.isOpen = false;

  this.data = [];
  this.temp = [];

  this.pageSize = 6;
  this.currentPage = 1;

  this.filtro = { nombre: 'Gasto', filtro: 'nombrE_CUENTA' };
  this.filtros = [
    { nombre: 'Gasto', filtro: 'nombrE_CUENTA' },
    { nombre: 'Sucursal', filtro: 'nombrE_SUCURSAL' },
    { nombre: 'Número Cuenta', filtro: 'numerO_CUENTA' },
  ];

  this.limiteGasto = false;

  this.cuentaGasto = {
    id: null,
    iD_SUCURSAL: null,
    iD_TIPO_GASTO: '',
    iD_MONEDA: 'C',
    subtipo: null,
    tipo: null,
    descripcioN_SUBTIPO: null,
    nombrE_CUENTA: '',
    numerO_CUENTA: '',
    descripcion: '',
    estado: 'A',
    fechA_CREACION: new Date(),
    fechA_EDICION: new Date(),
    creadO_POR: 'sdeadmin',
    editadO_POR: null,
    predeterminado: 'N'
  };

  this.tiposGastos = [];
  this.sucursales = [];
  this.accordion = 'first';

  this.limiteGeneral = {
    id: null,
    iD_CUENTA_GASTO: null, // Reset to null because cuentaGasto.id is null
    iD_CATEGORIA: 'G',
    iD_TIPO_LIMITE: 'G',
    iD_USUARIO: null,
    nombrE_LIMITE: null,
    montO_LIMITE: 0,
    porcentajE_TOLERANCIA: 0,
    fechA_CREACION: new Date(),
    fechA_EDICION: null,
    creadO_POR: 'sdeuser',
    editadO_POR: null
  };

  this.limitePorUsuario = {
    id: null,
    iD_CUENTA_GASTO: null, // Reset to null because cuentaGasto.id is null
    iD_CATEGORIA: 'I',
    iD_TIPO_LIMITE: 'M',
    iD_USUARIO: null,
    nombrE_LIMITE: null,
    montO_LIMITE: 0,
    porcentajE_TOLERANCIA: 0,
    fechA_CREACION: new Date(),
    fechA_EDICION: null,
    creadO_POR: 'sdeuser',
    editadO_POR: null
  };

  this.limites = [];
  this.limitesPorUsuario = [];
  this.eliminarLimitesGastosGenerales = [];

  this.agregarLimiteGeneral = false;
  this.agregarLimiteUsuario = false;

  this.usuarios = [];
  this.subtipos = [];
  this.subtiposDB = [];

  // Constants (not usually reset, but reassigning to ensure consistency)
  this.rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
  this.companyDomainApi = environment.companyDomainApi;
}

  async cargarSucursales(){
    let sucursales = await this.sucursalesService.syncGetSucursalesToPromise();
    this.sucursales = sucursales;
    console.log('sucursales',sucursales)
      }
  async cargarTiposGastos(){
let tiposGastos = await this.tiposGastosService.getgastosToPromise();
this.tiposGastos = tiposGastos;
console.log('tiposGastos',tiposGastos)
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

  tipoLimiteGastogeneral(){

    switch(this.limiteGeneral.iD_TIPO_LIMITE){
      case 'G':
        this.limiteGeneral  = {
          id:null,
          iD_CATEGORIA:'G',// GENERAL G Y INDIVIDUAL I
          iD_TIPO_LIMITE:'G', // GENERAL G  // MULTIPLE M
          iD_USUARIO:null,
          iD_CUENTA_GASTO:this.cuentaGasto.id,
          nombrE_LIMITE:null,
          montO_LIMITE:0,
          porcentajE_TOLERANCIA:0,
          fechA_CREACION:new Date(),
          fechA_EDICION:null,
          creadO_POR:'sdeuser',
          editadO_POR:null
        }
        this.limites.forEach( (item, index) =>{
          if(item.id){
            this.eliminarLimitesGastosGenerales.push(item);
          }
          if(this.limites.length -1 ==  index){
            this.limites = [];
            console.log('eliminarLimitesGastosGenerales',this.eliminarLimitesGastosGenerales)
          }
        })
        break;
        case 'M':
          this.limiteGeneral  = {
            id:null,
            iD_CATEGORIA:'G',// GENERAL G Y INDIVIDUAL I
            iD_TIPO_LIMITE:'M', // GENERAL G  // MULTIPLE M
            iD_USUARIO:null,
            iD_CUENTA_GASTO:this.cuentaGasto.id,
            nombrE_LIMITE:null,
            montO_LIMITE:0,
            porcentajE_TOLERANCIA:0,
            fechA_CREACION:new Date(),
            fechA_EDICION:null,
            creadO_POR:'sdeuser',
            editadO_POR:null
          }
          break;
    }

  }
  datad   : any = [
    { value: 'foo', label: 'foo' },
    { value: 'bar', label: 'bar' },
    { value: 'baz', label: 'baz' },
];
  tipoGasto(){
    let index = this.tiposGastos.findIndex ( t => t.id == this.cuentaGasto.iD_TIPO_GASTO && t.incluyE_LIMITE);
    if(index >=0){
      this.limiteGasto = true;
    }else   {  this.limiteGasto = false;
  }
  }
  toggleMenu(){
    this.menuCtrl.toggle('cuentas-gastos-menu');
  }
  abrirMenu(){
    this.resetearDatos();
    this.toggleMenu();
  }
  // Load user data
  async cargarDatos() {
    this.resetear();
    this.alertasService.presentaLoading('Cargando datos...');
    await this.cargarSubtipos();
    this.cuentasGastosSErvice.syncGetCompaniaCuentaGastosByIdToPromise('ISLENA').then(
      async (res) => {
        await this.alertasService.loadingDissmiss();
        this.temp = [...res];
        this.data = res;
        this.cargarTiposGastos();
        this.cargarSucursales();
        this.cargarUsuarios();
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
async cargarSubtipos(){
  let subtipos =  await this.cuentasGastosSErvice.syncGetSubtiposDocumentosCpToPromise();
  this.subtiposDB =  subtipos;
  this.subtipos =  subtipos.map ((item) => ({
    value:item.subtipo,
    label:item.descripcion
  }))
      console.log('subtiposDB',this.subtiposDB);
      console.log('subtipos',this.subtipos);
}
  // Lifecycle hook when the page is about to enter
  ionViewWillEnter() {
    this.cargarDatos();
  }
  updateSubTipo($event){
    this.cuentaGasto.subtipo =  $event.value;
    let subtipo = this.subtiposDB.find( s => s.subtipo == this.cuentaGasto.subtipo);
    this.cuentaGasto.descripcioN_SUBTIPO =  subtipo.descripcion;
    console.log(subtipo,'subtipo', this.subtipos, this.cuentaGasto)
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
      'CuentasGastos'
    );
  }

  // Get total pages for pagination
  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  // Edit user element
  async editarElemento(row) {

    this.resetearDatos();
    console.log('row',row)
    this.cuentaGasto = {
      id: row.cuentA_ID,
      iD_SUCURSAL:row.iD_SUCURSAL,
      iD_TIPO_GASTO:row.gasto,
      iD_MONEDA:row.iD_MONEDA,
      tipo:row.tipo,
      descripcioN_SUBTIPO: row.descripcioN_SUBTIPO,
      subtipo:row.subtipo,
      nombrE_CUENTA:row.nombrE_CUENTA,
      numerO_CUENTA:row.numerO_CUENTA,
      descripcion:row.descripcion,
      estado: row.estadO_CUENTA,                     // Status of the branch ('A' for active, etc.)
      fechA_CREACION: row.fechA_CREACION,// Creation date (default to current date in actual DB)
      fechA_EDICION: row.fechA_EDICION,             // Edit date (nullable)
      creadO_POR: row.creadO_POR,        // User who created the record
      editadO_POR: row.editadO_POR,
        predeterminado:row.predeterminado,
    }
    this.limitePorUsuario = {
      id:null,
      iD_CUENTA_GASTO:this.cuentaGasto.id,
      iD_CATEGORIA:'I',// GENERAL G Y INDIVIDUAL I
      iD_TIPO_LIMITE:'M', // GENERAL G  // MULTIPLE M
      iD_USUARIO:null,
      nombrE_LIMITE:null,
      montO_LIMITE:0,
      porcentajE_TOLERANCIA:0,
      fechA_CREACION:new Date(),
      fechA_EDICION:null,
      creadO_POR:'sdeuser',
      editadO_POR:null
    }
    this.tipoGasto();
await this.cargarLimites();


     this.toggleMenu();
  }
async cargarLimitesPorUsuario(){
  let limitesPorUsuario =  await this.limitesCuentasGastosService.syncGetLimiteCuentasGastosByIdGastoToPromise(this.cuentaGasto.id);
  this.limitesPorUsuario = limitesPorUsuario;
  this.limitePorUsuario = {
    id:null,
    iD_CUENTA_GASTO:this.cuentaGasto.id,
    iD_CATEGORIA:'I',// GENERAL G Y INDIVIDUAL I
    iD_TIPO_LIMITE:'M', // GENERAL G  // MULTIPLE M
    iD_USUARIO:null,
    nombrE_LIMITE:null,
    montO_LIMITE:0,
    porcentajE_TOLERANCIA:0,
    fechA_CREACION:new Date(),
    fechA_EDICION:null,
    creadO_POR:'sdeuser',
    editadO_POR:null
  }
}

 async  cargarLimites(){
    let limites =  await this.limitesCuentasGastosService.syncGetLimiteCuentasGastosByIdGastoToPromise(this.cuentaGasto.id);
this.limites = limites;
if(limites.length == 1 && limites[0].iD_CATEGORIA == 'G' && limites[0].iD_TIPO_LIMITE == 'G'){
  this.limiteGeneral = {
    id:null,
    iD_CUENTA_GASTO:this.cuentaGasto.id,
    iD_CATEGORIA:'G',// GENERAL G Y INDIVIDUAL I
    iD_TIPO_LIMITE:'G', // GENERAL G  // MULTIPLE M
    iD_USUARIO:null,
    nombrE_LIMITE:null,
    montO_LIMITE:0,
    porcentajE_TOLERANCIA:0,
    fechA_CREACION:new Date(),
    fechA_EDICION:null,
    creadO_POR:'sdeuser',
    editadO_POR:null
  }
}else {
  this.limiteGeneral = {
    id:null,
    iD_CUENTA_GASTO:this.cuentaGasto.id,
    iD_CATEGORIA:'G',// GENERAL G Y INDIVIDUAL I
    iD_TIPO_LIMITE:'M', // GENERAL G  // MULTIPLE M
    iD_USUARIO:null,
    nombrE_LIMITE:null,
    montO_LIMITE:0,
    porcentajE_TOLERANCIA:0,
    fechA_CREACION:new Date(),
    fechA_EDICION:null,
    creadO_POR:'sdeuser',
    editadO_POR:null
  }
}
//this.limiteGeneral = this.limites[0];
  }
  // Delete user element
  borrarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.borrarCuentaGasto(this.data[i]);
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
  async borarLimite(limite: any,index) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea el limite de la cuenta ${this.cuentaGasto.numerO_CUENTA}?`,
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
            if(!limite.id){
              this.limites.splice(index, 1);
              return
            }
            this.alertasService.presentaLoading('Borrando datos..');
            this.limitesCuentasGastosService.syncDeleteLimiteCuentaGastoToPromise(limite.id).then(
             async  (resp) => {
              this.limites.splice(index, 1);
                await this.alertasService.loadingDissmiss();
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



  // Delete user
  async borrarCuentaGasto(cuentaGasto: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar la cuenta ${cuentaGasto.numerO_CUENTA}?`,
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
            this.cuentasGastosSErvice.syncDeleteCuentaGastoToPromise(cuentaGasto.cuentA_ID).then(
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



  async guardarCuentaGasto() {
    this.cuentaGasto.iD_SUCURSAL = Number(this.cuentaGasto.iD_SUCURSAL);
    console.log('cuenta',this.cuentaGasto);

    if(this.cuentaGasto.id){
      this.putCuentaGasto();

    }else {
      this.postCuentaGasto();

    }

  }
  async putCuentaGasto(){
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp = await this.cuentasGastosSErvice.syncPutCuentaGastoToPromise(this.cuentaGasto);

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

  async postCuentaGasto(){
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp:any = await this.cuentasGastosSErvice.syncPostCuentaGastoToPromise(this.cuentaGasto);
      let id =  resp.id;
      for(let i =0;  i< this.limites.length; i++){
if(!this.limites[i].id && id){
  this.limites[i].iD_CUENTA_GASTO = id;
  this.limitesCuentasGastosService.syncPostLimiteCuentaGastoToPromise(this.limites[i]).then( resp =>{
    console.log('limite guardado', resp);
   })


}
      }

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


  update($event){
    let value = $event.value;
    this.limitePorUsuario.iD_USUARIO = value;
  }
}
