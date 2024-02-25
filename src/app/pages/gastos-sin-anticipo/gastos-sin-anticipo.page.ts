import { Component } from '@angular/core';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { AlertasService } from 'src/app/services/alertas.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { AlertController, ModalController } from '@ionic/angular';
import { Router } from '@angular/router';
import { CompaniasService } from 'src/app/services/companias.service';
import { FiltroGastosSinAnticipoPage } from '../filtro-gastos-sin-anticipo/filtro-gastos-sin-anticipo.page';
import { format } from 'date-fns';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { LiquidacionSinAnticipoService } from 'src/app/services/liquidacion-sin-anticipo.service';
import { LiquidarGsaPage } from '../liquidar-gsa/liquidar-gsa.page';
interface filtros {
  nombre:any,
  filtro:any, 
 }
@Component({
  selector: 'app-gastos-sin-anticipo',
  templateUrl: './gastos-sin-anticipo.page.html',
  styleUrls: ['./gastos-sin-anticipo.page.scss'],
})
export class GastosSinAnticipoPage {
  gastosSinAnticipo:GastoSinAnticipo[]=[];
  isOpen:boolean = false;
  compania = null
 data: any[]=[];
  multi:any ='multi';
  temp = [];
  pageSize = 6;
  currentPage = 1;
  filtro:filtros = {nombre:'Nombre',filtro:'nombre'}
  filtros:any = [
    {
      label:'Nombre',
      type:'radio',
      value:{nombre:'Nombre',filtro:'nombre'}
    },
    {
      label:'Descripcion',
      type:'radio',
      value:{nombre:'Descripcion',filtro:'descripcion'}
    }
  ]
  gastos = [];
  liquidaciones = [];
  constructor(
public alertasService:AlertasService,
public gastosSinAnticipoService:GastosSinAnticipoService,
public modalCtrl:ModalController,
public router:Router,
public alertCtrl:AlertController,
public companiasService:CompaniasService,
public usuariosService:UsuariosService,
public liquidacionesSinAnticipoService:LiquidacionSinAnticipoService
  ) { 
  }

  ionViewWillEnter(){
    this.cargarDatos();
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }
  
  updateFilter(event, filtro: filtros) {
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

  cargarDatos(){
    this.gastosSinAnticipoService.liquidacionAnticipo = null;
    this.alertasService.presentaLoading('Cargando datos...')
    this.liquidacionesSinAnticipoService.syncGetLiquidacionSinAnticiposToPromise().then(async (resp)=>{
      await this.alertasService.loadingDissmiss()
      this.liquidaciones = resp;
      this.temp= [...resp];
      this.gastosSinAnticipoService.syncGetGastosSinAnticipoToPromise()
      .then((res) => { 
    this.alertasService.loadingDissmiss()
    this.gastos = res;
    //if(this.gastos.length == 0) return this.alertasService.message('D1','No hay gastos sin anticipo para liquidar')       
      });
    this.data = resp;
    }, async (error) =>{
      await this.alertasService.loadingDissmiss()
    })



      
 
  }
editarElemento(row) {
  let i = this.data.findIndex( e => e.id == row.id);
  if(i >= 0){
    this.gastosSinAnticipoService.liquidacionAnticipo = this.data[i]
    this.router.navigate(['/inicio/liquidacion-gastos-sin-anticipo'])
  }
}
borrarElemento(row) {
  let i = this.data.findIndex( e => e.id == row.id);
  if(i >= 0){
    console.log('this.data[i]',this.data[i])
  }

  console.log(row,'borrarElemento');
}
async filtroGastosSinAnticipo() {
  const modal = await this.modalCtrl.create({
    component: FiltroGastosSinAnticipoPage,
    cssClass: 'medium-modal',
    mode:'ios'
  })

  modal.present();
  const { data } = await modal.onWillDismiss();
  if (data != undefined) {
    console.log(data, 'filtro')
    this.gastosSinAnticipoService.compania = null;
    this.gastosSinAnticipoService.filtro = data;
   

  }
}
 
async liquidarGSA() {
  const modal = await this.modalCtrl.create({
    component: LiquidarGsaPage,
    cssClass: 'medium-modal',
    mode:'ios',
    componentProps:{
      gastos:this.gastos
    }
  })

  modal.present();
  const { data } = await modal.onWillDismiss();
  if (data != undefined) {
    this.gastosSinAnticipoService.compania = null;
    this.gastosSinAnticipoService.filtro = data;
  
  }
}



get ordersToDisplay(): any[] {
  const startIndex = (this.currentPage - 1) * this.pageSize;
  return this.data.slice(startIndex, startIndex + this.pageSize);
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
 
  onSearchChange($event){
    
  }

  async seleccionarCompania(){
    
    if(this.gastosSinAnticipoService.filtro.compania){
     return this.liquidacionGastos();
    }
 let companias = await this.companiasService.syncGetCompaniasToPromise();
 let inputs = [];
 companias.forEach( async (compania, index) =>{
let label = 
{
  label: compania.nombre,
  type: 'radio',
  value: compania,
}
inputs.push(label);
  if(companias.length -1 == index){
    const alert = await this.alertCtrl.create({
      header: 'D1',
      subHeader:'Seleccione una compañia',
      mode:'ios',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {
          },
        },
        {
          text: 'OK',
          role: 'confirm',
          handler: (data) => {
            console.log(data,'companias')
            this.gastosSinAnticipoService.filtro  = {
              compania:null,
              moneda:null,
              estatus:null,
              valor1: new Date(format(new Date(), 'yyy-MM-dd')).toISOString().split('T')[0],
              valor2: new Date(format(new Date(), 'yyy-MM-dd')).toISOString().split('T')[0]
            }
        this.gastosSinAnticipoService.compania =   data;
            this.liquidacionGastos();
          },
        },
      ],
      inputs: inputs,
    });

    await alert.present();
  }
 })   
 
  
  }

  filtrarData(){

  }
  descargarDatos(){
    
  }
  liquidarGastos(){
    this.alertasService.message('D1','Ajustando cambios en  modulo, estara diponible el dia Viernes en la reunion que tendremos.')
  }
  liquidacionGastos(){
   
   if(this.gastosSinAnticipoService.moneda){
    return       this.router.navigateByUrl('/inicio/liquidacion-gastos-sin-anticipo',{replaceUrl:true})
   }
    let dolares =  this.gastos.filter(e =>  e.moneda == '$' && e.compania ==  this.gastosSinAnticipoService.compania.nombre);
    let colones = this.gastos.filter(e => e.moneda == '¢' && e.compania ==  this.gastosSinAnticipoService.compania.nombre)

    console.log(dolares, colones)

    if(dolares.length > 0 && colones.length > 0){
      this.seleccionaeMoneda(dolares,colones);
      return
    }

    if(dolares.length > 0){
       this.gastosSinAnticipoService.moneda = '$';
    }

    if(colones.length > 0){
      this.gastosSinAnticipoService.moneda = '¢';
    }
 
 this.gastosSinAnticipoService.gastos = this.gastos.filter( e => this.gastosSinAnticipoService.compania ?  e.coD_COMPANIA ==  this.gastosSinAnticipoService.compania.nombre   :   e.compania == this.gastosSinAnticipoService.filtro.compania )
 
 
 this.router.navigateByUrl('/inicio/liquidacion-gastos-sin-anticipo',{replaceUrl:true})
  }

  async seleccionaeMoneda(dolares,colones) {
    const alert = await this.alertCtrl.create({
      header: 'Seleccionar Moneda',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: (data) => {
           
          },
        },
        {
          text: 'OK',
          role: 'confirm',
          handler: (data) => {
            this.gastosSinAnticipoService.moneda = data;

            if(data == '¢' ){
              this.gastosSinAnticipoService.gastos = colones;
            }else if(data == '$' ){
              this.gastosSinAnticipoService.gastos = dolares;
            }
            this.liquidacionGastos();
          },
        },
      ],
      inputs: [
        {
          label: 'Dolares',
          type: 'radio',
          value: '$',
        },
        {
          label: 'Colones',
          type: 'radio',
          value: '¢',
        } 
      ],
    });

    await alert.present();
  }

 


 
}
