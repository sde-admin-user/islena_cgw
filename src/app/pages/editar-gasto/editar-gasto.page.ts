import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { TiposGastos } from 'src/app/models/tiposGastos';
import { NgForm } from '@angular/forms';
import { GastoConAnticipo } from 'src/app/models/gastoConAnticipo';
import { GastosAnticiposService } from 'src/app/services/gastos-anticipos.service';
import { Notificaciones } from 'src/app/models/notificaciones';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { LineaGasto } from 'src/app/models/gastos';
import { VisorArchivosPage } from '../visor-archivos/visor-archivos.page';
import { CentroCostosPage } from '../centro-costos/centro-costos.page';
import { AdjuntosProcesosService } from 'src/app/services/adjuntos-procesos.service';
import { environment } from 'src/environments/environment';
import { CuentasGastosService } from 'src/app/services/cuentas-gastos.service';
import { cuentasGastos } from '../../models/cuentsaGastos';
import { ComentariosProcesosService } from 'src/app/services/comentarios-procesos.service';

@Component({
  selector: 'app-editar-gasto',
  templateUrl: './editar-gasto.page.html',
  styleUrls: ['./editar-gasto.page.scss'],
})
export class EditarGastoPage {
  @Input() nuevoGasto: GastoConAnticipo;
  @Input() linea: LineaGasto;
  tipoGasto: TiposGastos;
  montoAnterior = 0;
  restanteAnterior = 0;
  motivoRechazo = null;
  isOpen: boolean = false;
  true = true;
  estados = [
    {
      id: 'I',
      valor: 'Pendiente',
    },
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
  @Input() tipo: TiposGastos;
  file = null;
  estado = null;
  adjuntos: any[] = [];
  companyDomainApi = environment.companyDomainApi;
  rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
  tabActual = 'G'; // G / C
  comentarios: any[] = [];
  agregarComentario = false;
 comentario = {
    id: null,
    iD_USUARIO: this.usuariosService.usuario.id,
    iD_REFERENCIA: null,
    comentario: null,
    proceso: 'GAL',
    fecha: new Date(),
  };
  constructor(
    public modalCtrl: ModalController,
    public changeDetector: ChangeDetectorRef,
    public alertasService: AlertasService,
    public usuariosService: UsuariosService,
    public popOverCtrl: PopoverController,
    public tiposGastosService: TiposGastosService,
    public gastosConAnticipoService: GastosAnticiposService,
    public alertCtrl: AlertController,
    public notificacionesService: NotificacionesService,
    public cd: ChangeDetectorRef,
    public gastosAnticiposService: GastosAnticiposService,
    public adjuntosProcesosService: AdjuntosProcesosService,
    public cuentasGastosService: CuentasGastosService,
    public comentatiosProcesosService:ComentariosProcesosService
  ) {}

  async cargarAdjuntos() {
    let adjuntos =
      await this.adjuntosProcesosService.syncGetAdjuntosByIdProcesoToPromise(
        this.nuevoGasto.id,
        'GAL'
      );
    console.log('adjuntos', adjuntos);
    this.adjuntos = adjuntos;
  }

  async ionViewWillEnter() {
    this.estado = this.nuevoGasto.estado;
    if (this.nuevoGasto.estado == 'RA') {
      this.estados.splice(0, 1);
    }
    let cuentasGastos: any[] =
      await this.cuentasGastosService.syncGetCuentasGastosToPromise();
    this.cuentasGastosService.cuentasGastos = cuentasGastos;
    this.montoAnterior = this.nuevoGasto.monto;
    console.log('cuentasGastos', cuentasGastos);
    let i = cuentasGastos.findIndex(
      (e) => e.cuentA_ID == this.nuevoGasto.iD_CUENTA_GASTO
    );
    if (i >= 0) this.tipoGasto = cuentasGastos[i];
    this.cargarAdjuntos();
    this.cargarComentarios();
    console.log(this.tipoGasto);
    console.log(this.nuevoGasto);
    console.log(this.tipoGasto, 'this.tipoGasto');
    console.log(this.nuevoGasto, 'this.nuevoGasto');
    this.cd.detectChanges();
  }
  async cargarComentarios() {
    this.agregarComentario = false;
    this.comentario = {
      id: null,
      iD_USUARIO: this.usuariosService.usuario.id,
      iD_REFERENCIA: this.nuevoGasto.id,
      comentario: null,
      proceso: 'GAL',
      fecha: new Date(),
    };

    let comentarios =
      await this.comentatiosProcesosService.syncGetComentariosProcesoByIdToPromise(
        this.nuevoGasto.id,
        'GAL'
      );
    this.comentarios = comentarios;
    console.log('comentarios', comentarios);
  }
  async ActualizarCentroCosto() {
    console.log(this.nuevoGasto, 'gastooo');
    const alert = await this.alertCtrl.create({
      header: 'Actualizar Centro Costo',
      mode: 'ios',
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
        compania: 'COOK',
      },
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data != undefined) {
        this.nuevoGasto.cuentaA_CONTABLE = data.cuenta;
        console.log(data, 'data');
      }
    }
  }

  estadoGasto(ngForm: NgForm) {
    console.log(ngForm, 'formulario');
    if (ngForm.value.estado == 'R') this.notificacion(ngForm);
  }

  actualizarGasto() {
    this.nuevoGasto.estado = this.estado;
    this.alertasService.presentaLoading('Guardando cambios...');
    // this.nuevoGasto.estado = ngForm.value.estado;
    // console.log(ngForm.value, 'valor')
    console.log(this.nuevoGasto.estado, 'this.nuevoGasto.estado');
    // this.nuevoGasto.estado
    this.gastosConAnticipoService.syncPutGastoConAnticipo(this.nuevoGasto).then(
      async (resp) => {
        this.alertasService.loadingDissmiss();

        if (this.nuevoGasto.estado == 'R') {
          this.notificarUsuario();
          this.linea.estado = 'R';
        } else if (
          this.nuevoGasto.estado == 'RA' ||
          this.nuevoGasto.estado == 'P'
        ) {
          this.linea.estado = this.nuevoGasto.estado;
        }
        await this.gastosAnticiposService.syncPuLineatGastoToPromise(
          this.linea
        );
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

  regresar() {
    this.modalCtrl.dismiss();
  }

  async notificacion(ngForm: NgForm) {
    const alert = await this.alertCtrl.create({
      header: 'Control de Viáticos',
      subHeader: 'Por favor detallar el motivo de rechazo de la solicitud!',
      mode: 'ios',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {},
        },
        {
          text: 'OK',
          role: 'confirm',
          handler: (data) => {
            console.log(data);
            this.motivoRechazo = data.detalle;
          },
        },
      ],
      inputs: [
        {
          type: 'textarea',
          placeholder: 'detalle',
          name: 'detalle',
        },
      ],
    });

    await alert.present();
    let { data } = await alert.onDidDismiss();
    console.log('data', data);
    console.log('data', this.motivoRechazo);
    if (!this.motivoRechazo) {
      console.log('data2', data);
      ngForm.value.estado = 'P';
      this.nuevoGasto.estado = 'P';
      this.cd.detectChanges();
    }
  }

  notificarUsuario() {
    let notificacion: Notificaciones = {
      id: 0,
      remitente: this.usuariosService.usuario.id,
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

  downloadFile(fileName: string): void {
    let url =
      environment.companyDomainApi +
      '/ver/archivo/' +
      'CGW/Adjuntos/' +
      fileName;
    // Use the fetch API to get the file from the URL
    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.blob(); // Convert the response to a Blob
      })
      .then((blob) => {
        // Create an anchor element to trigger the download
        const link = document.createElement('a');
        const objectURL = URL.createObjectURL(blob); // Create a URL for the Blob
        link.href = objectURL;
        link.download = fileName; // Set the filename for the download
        link.click(); // Programmatically click the link to trigger the download
        URL.revokeObjectURL(objectURL); // Clean up the object URL
      })
      .catch((error) => {
        console.error('There was an error downloading the file:', error);
      });
  }


  openTab(tab){
    this.tabActual =  tab;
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

}
