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
import { UsuariosService } from 'src/app/services/usuarios.service';
import { ComentariosProcesosService } from 'src/app/services/comentarios-procesos.service';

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

  comentario = {
    id: null,
    iD_USUARIO: this.usuariosService.usuario.id,
    iD_REFERENCIA: null,
    comentario: null,
    proceso: 'GSAL',
    fecha: new Date(),
  };
  comentarios: any[] = [];
  agregarComentario = false;
  adjuntos:any[]=[];
tabActual = 'G'; // G / C
  constructor(
    public tiposGastosService: TiposGastosService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public alertasService: AlertasService,
    public notificacionesService: NotificacionesService,
    public modalCtrl: ModalController,
    public alertCtrl: AlertController,
    public usuariosService: UsuariosService,
    public comentatiosProcesosService:ComentariosProcesosService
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
    this.estado = this.nuevoGasto.estado;
    this.cargarComentarios();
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

    console.log(this.nuevoGasto.estado, 'this.nuevoGasto.estado');
    // this.nuevoGasto.estado
    this.gastosSinAnticipoService
      .syncPutGastoSinAnticipoToPromise(this.nuevoGasto)
      .then(
        async (resp) => {
          this.alertasService.loadingDissmiss();

          if (this.nuevoGasto.estado == 'R') {
            this.notificarUsuario();
            this.nuevoGasto.estado = 'R';
          } else if (
            this.nuevoGasto.estado == 'RA' ||
            this.nuevoGasto.estado == 'P'
          ) {
            this.nuevoGasto.estado = this.nuevoGasto.estado;
          }
          await this.gastosSinAnticipoService.syncPutGastoSinAnticipoToPromise(
            this.nuevoGasto
          );
          this.estado = this.nuevoGasto.estado;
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
      remitente: this.nuevoGasto.usuario, // this.nuevoGasto.usuario,
      iD_USUARIO: this.nuevoGasto.iD_USUARIO,
      canal: 'co',
      tipo: 'RA', // Registro Anticipo
      referencia: String(this.nuevoGasto.id),
      estado: 'P',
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

  async cargarComentarios() {
    this.agregarComentario = false;
    this.comentario = {
      id: null,
      iD_USUARIO: this.usuariosService.usuario.id,
      iD_REFERENCIA: this.nuevoGasto.id,
      comentario: null,
      proceso: 'GSAL',
      fecha: new Date(),
    };

    let comentarios =
      await this.comentatiosProcesosService.syncGetComentariosProcesoByIdToPromise(
        this.nuevoGasto.id,
        'GSAL'
      );
    this.comentarios = comentarios;
    console.log('comentarios', comentarios);
  }
  async eliminarComentario(comentario) {
    await this.comentatiosProcesosService.syncDeleteComentarioProcesoToPromise(
      comentario.id
    );
    this.cargarComentarios();
  }

  postComentario() {
    console.log(this.comentario, 'this.comentario');
    this.comentatiosProcesosService
      .syncPostComentarioProcesoToPromise(this.comentario)
      .then(
        (resp) => {
          this.cargarComentarios();
        },
        (error) => {
          console.log('error', error);
        }
      );
  }


  openTab(tab){
    this.tabActual =  tab;
  }
}
