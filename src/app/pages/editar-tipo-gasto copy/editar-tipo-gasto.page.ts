import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-editar-tipo-gasto',
  templateUrl: './editar-tipo-gasto.page.html',
  styleUrls: ['./editar-tipo-gasto.page.scss'],
})
export class EditarTipoGastoPage implements OnInit {
@Input() gasto:any;
  constructor(
    public modalCtrl:ModalController,
    public tiposgastosService:TiposGastosService,
    public alertsService:AlertasService
  ) { }

  ngOnInit() {
  }
  closeModal(){
    this.modalCtrl.dismiss();
  }

  async editarTipoGasto(){
this.alertsService.presentaLoading('Guadando Cambios..');
this.tiposgastosService.syncPutTipoGastoToPromise(this.gasto).then( async (resp) =>{
 await  this.alertsService.loadingDissmiss();
 this.modalCtrl.dismiss(true);
},async (error) =>{
  this.alertsService.loadingDissmiss();
  this.alertsService.message(environment.appName,'Error Actualizando Tipo de Gasto')
  this.modalCtrl.dismiss();

})
  }
}
