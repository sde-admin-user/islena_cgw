import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Notificaciones } from 'src/app/models/notificaciones';
import { AlertasService } from 'src/app/services/alertas.service';
import { ComentariosProcesosService } from 'src/app/services/comentarios-procesos.service';
import { CompaniasService } from 'src/app/services/companias.service';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { SolicitudesService } from 'src/app/services/solicitudes.service';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-editar-solicitud',
  templateUrl: './editar-solicitud.page.html',
  styleUrls: ['./editar-solicitud.page.scss'],
})
export class EditarSolicitudPage implements OnInit {
  @Input() solicitud: any;
  @Input() editar = false;
  sucursales: any[] = [];
  readonly = true;
  estados = [
    { id: 'P', valor: 'Pendiente' },
    { id: 'RA', valor: 'Requiere Aprobación' },
    { id: 'A', valor: 'Aprobado' },
    { id: 'R', valor: 'Rechazado' },
  ];
  monedas = [
    { id: 'C', valor: 'Colones' },
    // { id: 'D', valor: 'Dolares' },
  ];
  estado = null;
  comentario = {
    id: null,
    iD_USUARIO: this.usuariosService.usuario.id,
    iD_REFERENCIA: null,
    comentario: null,
    proceso: 'SAL',
    fecha: new Date(),
  };
  comentarios: any[] = [];
  agregarComentario = false;
  tabIndex: any = 0;
  constructor(
    public companiasService: CompaniasService,
    public solicitudesService: SolicitudesService,
    public alertasService: AlertasService,
    public modalCtrl: ModalController,
    public sucursalesService: SucursalesService,
    public usuariosService: UsuariosService,
    public comentatiosProcesosService: ComentariosProcesosService,
    public notificacionesService: NotificacionesService
  ) {}
  ngOnInit() {
    this.comentario = {
      id: null,
      iD_USUARIO: this.usuariosService.usuario.id,
      iD_REFERENCIA: this.solicitud.id,
      comentario: null,
      proceso: 'SAL',
      fecha: new Date(),
    };
    this.estado = this.solicitud.estado;
    this.sucursalesService.syncGetSucursalesToPromise().then((sucursales) => {
      sucursales.forEach((sucursal) => {
        let data = {
          id: sucursal.id,
          valor: sucursal.nombrE_SUCURSAL,
        };
        this.sucursales.push(data);
      });
    });
    console.log('solicitudes', this.solicitud);
    this.cargarComentarios();
  }
  changeTab(index: number) {
    this.tabIndex = index;
  }
  actualziarGasto() {
    if (this.estado === 'A' && this.solicitud.montO_APROBADO <= 0) {
      this.alertasService.message(
        environment.appName,
        'Por favor, ingresa el monto aprobado para la solicitud.'
      );
      return;
    }
    this.solicitud.estado = this.estado;
    this.solicitud.editadO_POR = this.usuariosService.usuario.usuario;
    if (this.solicitud.estado === 'A') {
      this.solicitud.aprobadO_POR = this.usuariosService.usuario.usuario;
      this.notificarUsuario(this.solicitud.iD_USUARIO, 'A');
    }
    if (this.solicitud.estado === 'R') {
      this.solicitud.rechazadO_POR = this.usuariosService.usuario.usuario;
      this.notificarUsuario(this.solicitud.iD_USUARIO, 'R');
    }
    this.solicitudesService
      .syncPutSolicitudToPromise(this.solicitud)
      .then((resp) => {
        this.alertasService.message(
          environment.appName,
          'Solicitud Actualizada!.'
        );
        this.modalCtrl.dismiss(true);
      });
  }
  regresar() {
    this.modalCtrl.dismiss();
  }
  async eliminarComentario(comentario) {
    await this.comentatiosProcesosService.syncDeleteComentarioProcesoToPromise(
      comentario.id
    );
    this.cargarComentarios();
  }
  async cargarComentarios() {
    this.agregarComentario = false;
    this.comentario = {
      id: null,
      iD_USUARIO: this.usuariosService.usuario.id,
      iD_REFERENCIA: this.solicitud.id,
      comentario: null,
      proceso: 'SAL',
      fecha: new Date(),
    };

    let comentarios =
      await this.comentatiosProcesosService.syncGetComentariosProcesoByIdToPromise(
        this.solicitud.id,
        'SAL'
      );
    this.comentarios = comentarios;
  }
  postComentario() {
    this.comentatiosProcesosService
      .syncPostComentarioProcesoToPromise(this.comentario)
      .then(
        (resp) => {
          this.cargarComentarios();
        },
        (error) => {}
      );
  }

  notificarUsuario(idUsuario, estado) {
    const usuario = this.usuariosService.usuarios.find(
      (u) => u.id == idUsuario
    );

    // Obtener el tipo de solicitud (anticipo o tarjeta)
    const tipoSolicitud =
      this.solicitud.tipO_SOLICITUD === 'A' ? 'anticipo' : 'tarjeta';

    const notificacion: Notificaciones = {
      id: 0,
      remitente: this.usuariosService.usuario.id,
      iD_USUARIO: usuario.id,
      canal: 'co',
      tipo: 'S',
      referencia: this.solicitud.descripcion,
      estado: 'P',
      fecha: new Date(),
      fechaLimite: new Date(),
      titulo: `Solicitud ${tipoSolicitud}`,
      descripcion: `Se ha ${
        estado === 'A' ? 'aprobado' : 'rechazado'
      } la solicitud ${
        this.solicitud.descripcion
      }. Se te notificará una vez que la solicitud sea procesada.`,
    };

    this.notificacionesService.syncPostNotificacionToPromise(notificacion).then(
      (resp) => {},
      (error) => {}
    );
  }
}
