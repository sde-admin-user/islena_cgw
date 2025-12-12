import { Component, HostListener, OnInit } from '@angular/core';
import { AlertasService } from 'src/app/services/alertas.service';
import {
  AlertController,
  MenuController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { ExcelService } from 'src/app/services/excel.service';
import { Router } from '@angular/router';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { environment } from 'src/environments/environment';
import { ProveedoresService } from 'src/app/services/proveedores.service';
import { HttpClient } from '@angular/common/http';
import { FileSystemService } from 'src/app/services/file-system.service';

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

  gasto = {
    id:null,
    iD_COMPANIA:1,
    nombrE_GASTO:null,
    codigO_GASTO:null,
    descripcion:null,
    imagen:null,
    estado:'A',
    incluyE_LIMITE:false,
    creadO_POR:'sdeuser',
    editadO_POR:null,
    fechA_CREACION:new Date(),
    fechA_EDICION:new Date()
  }
  proveedor = {
    id:null,
    iD_GASTO: null,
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
  proveedores:any[]=[];
  imagePreview: string | ArrayBuffer | null = null; // To store image preview
  accordion = 'first';
agregarProveedor = false;
editarProveedor = false;
proveedorEditar = {
  id:null,
  iD_GASTO: null,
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
indexProveedor = null;
rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
companyDomainApi = environment.companyDomainApi;
selectedFile: File | any = null;
selectedFileName: string | any = null;
imagenAnterior = null;
  constructor(
    public modalCtrl: ModalController,
    public router: Router,
    public excelservice: ExcelService,
    public alertCrl: AlertController,
    public alertasService: AlertasService,
    public tiposGastosService: TiposGastosService,
    public popoverController: PopoverController,
    public usuariosService:UsuariosService,
    public menuCtrl:MenuController,
    public alertsService:AlertasService,
    public proveedoresService:ProveedoresService,
    public http:HttpClient,
    public fileSystemService:FileSystemService
  ) {
    this.checkScreenSize();
  }
  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.checkScreenSize();
  }
  actualizarProveedor(index){
    this.editarProveedor = true;
    this.proveedorEditar = {...this.proveedores[index]};
    this.indexProveedor =  index;
    this.menuCtrl.open('tipos-gasto-menu');
  }
  toggleMenu(){
     this.gasto = {
      id:null,
      iD_COMPANIA:1,
      nombrE_GASTO:null,
      codigO_GASTO:null,
      descripcion:null,
      imagen:null,
      estado:'A',
      incluyE_LIMITE:false,
      creadO_POR:'sdeuser',
      editadO_POR:null,
      fechA_CREACION:new Date(),
      fechA_EDICION:new Date()
    }
    this.proveedor = {
      id:null,
      iD_GASTO: null,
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
    this.selectedFile  = null;
    this.selectedFileName  = null;
    this.imagenAnterior = null;
    this.proveedores = [];
    this.agregarProveedor =false;
    this.menuCtrl.toggle('tipos-gasto-menu');
  }
  checkScreenSize() {
    this.isSmallScreen = window.innerWidth < 768;
  }
  agregarNuevoProveedor(){
    let proveedor = {...this.proveedor};
this.agregarProveedor = false;
  if(this.gasto.id){
    this.proveedores = [];
    proveedor.iD_GASTO = this.gasto.id;
this.postProveedor(proveedor);
  }else {
    this.proveedores.push(proveedor);
  }
this.proveedor = {
  id:null,
  iD_GASTO: null,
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
  }
  editarProveedorDeLista(){

    if(this.proveedorEditar.id){
      this.putProveedor(this.proveedorEditar);
    }else {
      this.proveedores[this.indexProveedor] = {...this.proveedorEditar}
      this.proveedorEditar = {
        id:null,
        iD_GASTO: null,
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
    }
this.editarProveedor = false;
this.indexProveedor = null;

  }
  async  postProveedor(proveedor){
    console.log('post proveedor',proveedor);
     this.proveedoresService.syncPostProveedorToPromise(proveedor).then( resp =>{
      console.log('proveedor guardado', resp);
      this.cargarProveedores();
     })
    }

  async  putProveedor(proveedor){
    console.log('post proveedor',proveedor);
     this.proveedoresService.syncPutProveedorToPromise(proveedor).then( resp =>{
      console.log('proveedor guardado', resp);
      this.cargarProveedores();
     })
    }
    async  cargarProveedores(){
      let proveedores =  await this.proveedoresService.syncGetProveedoresByIdGastoToPromise(this.gasto.id);
  this.proveedores = proveedores;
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
resetearrDatos() {
  this.data = [];
  this.temp = [];
  this.pageSize = 6;
  this.currentPage = 1;

  this.filtro = { nombre: 'Nombre', filtro: 'nombrE_GASTO' };
  this.filtros = [
    { nombre: 'Nombre', filtro: 'nombrE_GASTO' },
    { nombre: 'Código Gasto', filtro: 'codigO_GASTO' }
  ];

  this.gasto = {
    id: null,
    iD_COMPANIA: 1,
    nombrE_GASTO: null,
    codigO_GASTO: null,
    descripcion: null,
    imagen: null,
    estado: 'A',
    incluyE_LIMITE: false,
    creadO_POR: 'sdeuser',
    editadO_POR: null,
    fechA_CREACION: new Date(),
    fechA_EDICION: new Date()
  };

  this.proveedor = {
    id: null,
    iD_GASTO: null,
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

  this.proveedores = [];

  this.imagePreview = null;
  this.accordion = 'first';
  this.agregarProveedor = false;
  this.editarProveedor = false;

  this.proveedorEditar = {
    id: null,
    iD_GASTO: null,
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

  this.indexProveedor = null;

  this.selectedFile = null;
  this.selectedFileName = null;
  this.imagenAnterior = null;

  // If needed, reset image route and company API (these are constants)
  this.rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
  this.companyDomainApi = environment.companyDomainApi;
}

  async ngOnInit() {
    this.cargarDatos();
  }
  async cargarDatos() {
    this.resetearrDatos();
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
    console.log('gasto',gasto)
  this.gasto = {...gasto};
  this.selectedFile  = null;
  this.selectedFileName  = null;

  if(  this.gasto.imagen){
    this.imagenAnterior = gasto.imagen;
  }else {
    this.imagenAnterior = null;
  }
  await this.cargarProveedores();
  this.menuCtrl.open('tipos-gasto-menu');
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

                if(item.imagen){
                  this.fileSystemService
                  .syncDeleteImageToPromise(
                    this.rutaImagesTiposGastos + '/' +item.imagen
                  )
                  .then(
                    (resp) => {
                    },
                    (error) => {
                    }
                  );
                }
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



// Handle file input change (when selecting a file)
onFileChange(event: Event): void {
 const input = event.target as HTMLInputElement;
 const file = input?.files?.[0];

 if (file) {
   this.previewFile(file);
 }
}

// Helper method to preview the selected file
private previewFile(file: File): void {
 const reader = new FileReader();
 reader.onload = () => {
   this.imagePreview = reader.result; // Set the preview image data
 };
 reader.readAsDataURL(file);
}



  async guardarTipoGasto(){
    this.menuCtrl.close('tipos-gasto-menu');
 if(this.gasto.id){
  this.putTipoGasto();
 }else {
  this.postTipoGasto();
 }
  }






  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
    this.selectedFileName = this.selectedFile.name;
    this.gasto.imagen =
    new Date().getTime() +
    new Date().getMinutes() +
    new Date().getSeconds() +
    new Date().getMilliseconds() +
    '.' +
    this.selectedFile.name.split('.').pop();
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    // Revert the visual changes done in onDragOver
  }

  onDrop(event: any): void {
    event.preventDefault();
    event.stopPropagation();
    this.selectedFile = event.dataTransfer.files[0];
    this.selectedFileName = this.selectedFile.name;
   this.gasto.imagen =
    new Date().getTime() +
    new Date().getMinutes() +
    new Date().getSeconds() +
    new Date().getMilliseconds() +
    '.' +
    this.selectedFile.name.split('.').pop();
    // Call the upload method or any other action you want to perform
  }

  upload(): void {

    if (!this.selectedFile) {
      return;
    }
    console.log(this.selectedFile)

    const formData = new FormData();
    // Create a new Blob object using the file's content, preserving the file type
    const fileBlob = this.selectedFile.slice(
      0,
      this.selectedFile.size,
      this.selectedFile.type
    );
    // Create a new File object with the desired name and append it to FormData
    const newFileName = this.gasto.imagen ; //  `${this.articulo.Articulo}.${this.selectedFile.name.split('.').pop()}`;
    const newFile = new File([fileBlob], newFileName, {
      type: this.selectedFile.type,
    });

    formData.append('file', newFile);

    // Adjust the URL to your server's file upload endpoint
    this.http
      .post(
        environment.companyDomainApi +
          '/cargar/archivo/' +
          environment.rutaImagesTiposGastos,
        formData
      )
      .subscribe({
        next: (response) => {
          this.imagenAnterior = null;
          console.log('response', response);
        },
        error: (error) => {
          console.log('error', error);
        },
      });
  }




  postTipoGasto(){
    console.log('gasto',this.gasto);
    this.alertsService.presentaLoading('Guardando Cambios..');
this.tiposGastosService.syncPostTipoGastoToPromise(this.gasto).then( async (resp:any) =>{
  this.upload();
  let id =  resp.id;
  for(let i =0;  i< this.proveedores.length; i++){
if(!this.proveedores[i].id && id){
this.proveedores[i].iD_GASTO = id;
this.proveedoresService.syncPostProveedorToPromise(this.proveedores[i]).then( resp =>{
console.log('proveedor guardado', resp);
})
}
  }
  this.gasto = {
    id:null,
    iD_COMPANIA:1,
    nombrE_GASTO:null,
    codigO_GASTO:null,
    descripcion:null,
    imagen:null,
    estado:'A',
    incluyE_LIMITE:false,
    creadO_POR:'sdeuser',
    editadO_POR:null,
    fechA_CREACION:new Date(),
    fechA_EDICION:new Date()
  }
 await  this.alertsService.loadingDissmiss();
this.cargarDatos();
},async (error) =>{
  this.alertsService.loadingDissmiss();
  this.alertsService.message(environment.appName,'Error Guardando Tipo de Gasto')
  this.modalCtrl.dismiss();

})
  }
  putTipoGasto(){
    this.alertsService.presentaLoading('Guardando Cambios..');
this.tiposGastosService.syncPutTipoGastoToPromise(this.gasto).then( async (resp:any) =>{
  this.upload();
  this.gasto = {
    id:null,
    iD_COMPANIA:1,
    nombrE_GASTO:null,
    codigO_GASTO:null,
    descripcion:null,
    imagen:null,
    estado:'A',
    incluyE_LIMITE:false,
    creadO_POR:'sdeuser',
    editadO_POR:null,
    fechA_CREACION:new Date(),
    fechA_EDICION:new Date()
  }
 await  this.alertsService.loadingDissmiss();
this.cargarDatos();
},async (error) =>{
  this.alertsService.loadingDissmiss();
  this.alertsService.message(environment.appName,'Error Guardando Tipo de Gasto')
  this.modalCtrl.dismiss();

})
  }
    // Delete user
    async borarProveedor(proveedor: any,index) {
      const alert = await this.alertCrl.create({
        subHeader: 'Control de Viáticos',
        message: `¿Desea el proveedor ${proveedor.nombrE_PROVEEDOR}?`,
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
              if(!proveedor.id){
                this.proveedores.splice(index, 1);
                return
              }
              this.alertasService.presentaLoading('Borrando datos..');
              this.proveedoresService.syncDeleteProveedorToPromise(proveedor.id).then(
               async  (resp) => {
                this.proveedores.splice(index, 1);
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
    removeProveedor(index: number) {

      this.borarProveedor(this.proveedores[index], index);
    }
    async deleteAlert() {
      const alert = await this.alertCrl.create({
        header: 'Eliminar Imagen',
        message: '¿Desea eliminar la imagen de la categoría?',
        buttons: [
          {
            text: 'Cancelar',
            role: 'Continuar',
            handler: () => {},
          },
          {
            text: 'OK',
            role: 'confirm',
            handler: () => {
              this.imageDelete();
            },
          },
        ],
      });

      await alert.present();
    }
    async imageDelete() {
      this.gasto.imagen = null;
      await this.alertasService.presentaLoading('Borrando Imagen...');
      this.tiposGastosService
        .syncPutTipoGastoToPromise(this.gasto)
        .then(
          (resp: any) => {
            this.alertasService.loadingDissmiss();
            this.gasto = resp;
            if (this.imagenAnterior) {
              this.fileSystemService
                .syncDeleteImageToPromise(
                  this.rutaImagesTiposGastos + '/' + this.imagenAnterior
                )
                .then(
                  (resp) => {
                    this.imagenAnterior = null;
                  },
                  (error) => {
                  }
                );
            }
          },
          async (error) => {
            await this.alertasService.loadingDissmiss();
            await this.alertasService.message(
              environment.appName,
              'Lo sentimos algo salio mal!'
            );
          }
        );
    }
}
