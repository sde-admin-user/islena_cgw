import { Component, OnInit, Input } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AlertController, ModalController } from '@ionic/angular';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { Notificaciones } from 'src/app/models/notificaciones';
import { TiposGastos } from 'src/app/models/tiposGastos';
import { AlertasService } from 'src/app/services/alertas.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { VisorArchivosPage } from '../visor-archivos/visor-archivos.page';
import { CentroCostosPage } from '../centro-costos/centro-costos.page';

@Component({
  selector: 'app-editar-gasto-sin-anticipo',
  templateUrl: './editar-gasto-sin-anticipo.page.html',
  styleUrls: ['./editar-gasto-sin-anticipo.page.scss'],
})
export class EditarGastoSinAnticipoPage implements OnInit {
  @Input() nuevoGasto: any;
  tipoGasto: TiposGastos;
  montoAnterior = 0;
  restanteAnterior = 0;
  motivoRechazo = null;
  estatus = [
    {
      id: 'P',
      valor: 'Pendiente',
    },
    {
      id: 'RA',
      valor: 'Requiere Aprobación',
    },
    {
      id: 'A',
      valor: 'Aprobado',
    },
    {
      id: 'R',
      valor: 'Rechazado',
    },
  ];
  isOpen = false;
  true = true;
  estado = null;
  constructor(
    public tiposGastosService: TiposGastosService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public alertasService: AlertasService,
    public notificacionesService: NotificacionesService,
    public modalCtrl: ModalController,
    public alertCtrl: AlertController
  ) {}

  async ngOnInit() {
    let tiposGastos = await this.tiposGastosService.getgastosToPromise();
    let i = tiposGastos.findIndex(
      (e) => e.tipo == this.nuevoGasto.iD_TIPO_GASTO
    );
    if (i >= 0) this.tipoGasto = tiposGastos[i];
    console.log(this.tipoGasto);
    console.log(this.nuevoGasto);

    console.log(tiposGastos);
    this.estado = this.nuevoGasto.estatus;
    console.log(this.nuevoGasto, 'gastooo');
  }
  estadoGasto(fRegistroGasto) {}

  async ActualizarCentroCosto() {
    console.log(this.nuevoGasto, 'gastooo');
    const alert = await this.alertCtrl.create({
      header: 'Actualizar Centro Costo',
      mode: 'md',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {},
        },
        {
          text: 'Confirmar',
          role: 'confirm',
          handler: (data) => {
            this.nuevoGasto.centrO_COSTOS = data[0];
          },
        },
      ],
      inputs: [
        {
          placeholder: 'Centro Costo',
        },
      ],
    });

    await alert.present();
  }

  async ActualizarCuentaContable() {
    console.log(this.nuevoGasto, 'gastooo');
    this.isOpen = true;

    const modal = await this.modalCtrl.create({
      component: CentroCostosPage,
      cssClass: 'ui-modal',
      mode: 'ios',
      componentProps: {
        compania:
          this.gastosSinAnticipoService.liquidacionAnticipo.coD_COMPANIA,
      },
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data != undefined) {
        this.nuevoGasto.cuentA_COSTOS = data.cuenta;
        console.log(data, 'data');
      }
    }
  }

  actualizarGasto() {
    this.alertasService.presentaLoading('Guardando cambios...');

    console.log(this.nuevoGasto.estatus, 'this.nuevoGasto.estatus');
    // this.nuevoGasto.estatus
    this.gastosSinAnticipoService
      .syncPutGastoSinAnticipoToPromise(this.nuevoGasto)
      .then(
        async (resp) => {
          this.alertasService.loadingDissmiss();

          if (this.nuevoGasto.estatus == 'R') {
            this.notificarUsuario();
            this.nuevoGasto.estatus = 'R';
          } else if (
            this.nuevoGasto.estatus == 'RA' ||
            this.nuevoGasto.estatus == 'P'
          ) {
            this.nuevoGasto.estatus = this.nuevoGasto.estatus;
          }
          await this.gastosSinAnticipoService.syncPutGastoSinAnticipoToPromise(
            this.nuevoGasto
          );
          this.estado = this.nuevoGasto.estatus;
          this.alertasService.message(
            'Control de Viáticos',
            'Gasto Actualizado!..'
          );
        },
        (error) => {
          this.alertasService.loadingDissmiss();
          this.alertasService.message(
            'Control de Viáticos',
            'Lo sentimos algo salio mal!..'
          );
        }
      );
  }
  async mostrarArchivo(file: string) {
    this.isOpen = true;

    const modal = await this.modalCtrl.create({
      component: VisorArchivosPage,
      cssClass: 'ui-modal',
      mode: 'ios',
      componentProps: {
        file,
      },
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data != undefined) {
      }
    }
  }
  notificarUsuario() {
    let notificacion: Notificaciones = {
      id: 0,
      remitente: this.nuevoGasto.usuario,
      usuario: this.nuevoGasto.usuario,
      canal: 'co',
      tipo: 'RA', // Registro Anticipo
      referencia: String(this.nuevoGasto.id),
      estatus: 'P',
      fecha: new Date(),
      fechaLimite: new Date(),
      titulo: `Se ha rechazado  el gasto # ${this.nuevoGasto.id}`,
      descripcion: `${this.motivoRechazo}`,
    };

    this.notificacionesService.syncPostNotificacionToPromise(notificacion).then(
      (resp) => {
        console.log('resp usuario notificado', resp);
      },
      (error) => {}
    );
  }

  regresar() {
    this.modalCtrl.dismiss();
  }
}
