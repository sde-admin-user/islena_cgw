import { Component, OnInit, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { CentrO_COSTO } from 'src/app/models/centroCostos';
import { cuentasGastos } from 'src/app/models/cuentsaGastos';
import { CompaniasService } from 'src/app/services/companias.service';

@Component({
  selector: 'app-centro-costos',
  templateUrl: './centro-costos.page.html',
  styleUrls: ['./centro-costos.page.scss'],
})
export class CentroCostosPage implements OnInit {
  @Input() compania = null;
 centroCostos:cuentasGastos[]=[];
  constructor(
public modalCtrl:ModalController,
public companiasService:CompaniasService

  ) { }

 async  ngOnInit() {
   this.centroCostos =  await this.companiasService.syncGetCompaniaCuentaGastos(this.compania);
   // this.centroCostos[0].descripcion
  }

  centroCosto(centro:any){
this.modalCtrl.dismiss(centro)
  }
  cerrarModal(){
    this.modalCtrl.dismiss()
  }
  onSearchChange($event){
    console.log($event.target.value)

  }
}
