import { Component, Input, OnInit } from '@angular/core';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { gastos } from '../../models/gastos';
import { ModalController } from '@ionic/angular';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { Router } from '@angular/router';
interface gastosSinA{
  compania:string,
  moneda:string,
  monto:string,
  gastos:GastoSinAnticipo[]
}
@Component({
  selector: 'app-liquidar-gsa',
  templateUrl: './liquidar-gsa.page.html',
  styleUrls: ['./liquidar-gsa.page.scss'],
})
export class LiquidarGsaPage implements OnInit {
@Input() gastos: GastoSinAnticipo[]=[];
gastosSinA:gastosSinA[]=[];
  constructor(
public modalCtrl:ModalController,
public gastosSinAnticipoService:GastosSinAnticipoService,
public router:Router

  ) { }

  ngOnInit() {
 

    this.gastos.forEach((gasto, i) => { 
       
      let gastoSinA:gastosSinA = {
        compania:gasto.compania,
        moneda:gasto.moneda,
        monto:gasto.monto.toString(),
        gastos:[gasto]
      }
      console.log(gastoSinA, 'gastoSinA');

      let index = this.gastosSinA.findIndex(gasto => gasto.compania == gastoSinA.compania && gasto.moneda == gastoSinA.moneda);
if(index < 0){
  this.gastosSinA.push(gastoSinA);
}else {
  this.gastosSinA[index].monto = (parseFloat(this.gastosSinA[index].monto) + parseFloat(gastoSinA.monto)).toString();
  this.gastosSinA[index].gastos.push(gasto);
}

if(i == this.gastos.length - 1){
  console.log(this.gastos, 'gastos');
}
    }); 
  }

  cerrarModal(){
    this.modalCtrl.dismiss();
  }


liquidacionGastos(gastos:gastosSinA){
  console.log(gastos, 'gastos');
  this.gastosSinAnticipoService.compania = {
    id:null,
    nombre: gastos.compania,
    descripcion: gastos.compania
  }
  this.gastosSinAnticipoService.moneda = gastos.moneda;
  this.gastosSinAnticipoService.gastos = gastos.gastos;
  this.modalCtrl.dismiss();
  if(this.gastosSinAnticipoService.moneda){
    return       this.router.navigateByUrl('/inicio/liquidacion-gastos-sin-anticipo',{replaceUrl:true})
   }
}
}
