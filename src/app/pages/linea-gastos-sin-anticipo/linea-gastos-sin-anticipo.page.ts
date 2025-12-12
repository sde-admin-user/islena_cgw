import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { EditarGastoSinAnticipoPage } from '../editar-gasto-sin-anticipo/editar-gasto-sin-anticipo.page';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { Usuarios } from 'src/app/models/usuarios';
import { UsuariosPeriodosLiquidacionesService } from 'src/app/services/usuarios-periodos-liquidaciones.service';
import { AlertasService } from 'src/app/services/alertas.service';
interface usuariosGastos {
  usuario: string,
  pendientes: number,
  utilizado: number,
  gastos: GastoSinAnticipo[]
}
@Component({
  selector: 'app-linea-gastos-sin-anticipo',
  templateUrl: './linea-gastos-sin-anticipo.page.html',
  styleUrls: ['./linea-gastos-sin-anticipo.page.scss'],
})
export class LineaGastosSinAnticipoPage implements OnInit {
  @Input() linea: any;
  @Input() gastos: any;
  observaciones = null;
  isOpen: boolean = false;
  sobrante: any = null;
  tab  = 'A';
  @ViewChild(DatatableComponent) table: DatatableComponent;
  public columns: any;
  public rows: any[] = [];
  temp = [];
  multi:any = 'multi';
  url = "https://sde1.sderp.site/api-coris-control-viaticos/api/descargar-archivo?id=";
  total = 0;
  estado = '';
  constructor(
    public gastosSinanticipoService: GastosSinAnticipoService,
    public modalCtrl:ModalController,
    public usuariosService:UsuariosService,
    public usuariosPeriodosLiquidacionesService: UsuariosPeriodosLiquidacionesService,
    public alertasService: AlertasService
  ) {   }

  ngOnInit() {
    this.cargarDatos()

  }
  cargarDatos() {

    this.columns = [
      { id: "referencia", label: "Factura", size: 2 },
      { id: "descripcion", label: "Descripcion", size: 2 },
      { id: "monto", label: "Monto", size: 2 },
      { id: "estatus", label: "Estatus", size: 2 },
      { id: "opciones", label: "Opciones", size: 2 }
    ];
    this.temp = [...this.gastos];
    // push our inital complete list
    this.openTab('A')
    console.log('  this.rows',this.rows)
  this.gastos.forEach(gasto => {
    this.total += gasto.monto;
  })

this.linea.monto = this.total;
this.estado = this.linea.estado;



  }

  cerrarModal(){
    this.modalCtrl.dismiss();
  }
  editarElemento(row) {
    console.log(row,'editarElemento');
    let i = this.rows.findIndex( e => e.id == row.id);
    if(i >= 0){
      this.gastoDetalle(this.rows[i])
    }
  }

  async gastoDetalle(nuevoGasto) {
    const modal = await this.modalCtrl.create({
      component: EditarGastoSinAnticipoPage,
      cssClass: 'ui-modal',
      mode: 'md',
      componentProps:{
        nuevoGasto: nuevoGasto,
        estado : nuevoGasto.estado
      }
    })

    modal.present();
    const { data } = await modal.onWillDismiss();
    if (data != undefined) {

    }
    this.cargarDatos();
  }

  openTab(tab){
    console.log(tab);
    console.log(this.rows,'rows');
    console.log('this.temp', this.temp);
    this.tab =  tab;
    let gastos =  tab  === 'A' ? [...this.temp] : [...this.temp.filter( g => g.metodO_DE_PAGO == tab)];
    this.rows =  gastos;

  }

  async actualizarLinea(){
    await this.alertasService.presentaLoading('Guardando cambios...');
        await this.usuariosPeriodosLiquidacionesService.syncPutUsuarioPeriodoLiquidacionToPromise(
         this.linea
    );
    await this.alertasService.loadingDissmiss();
    await this.modalCtrl.dismiss(true);
  }
}
