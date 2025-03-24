import { Component, Input, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { Solicitudes } from 'src/app/models/solicitudes';
import { AlertasService } from 'src/app/services/alertas.service';
import { ComentariosProcesosService } from 'src/app/services/comentarios-procesos.service';
import { CompaniasService } from 'src/app/services/companias.service';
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
  @Input() solicitud: Solicitudes;
  sucursales: any[] = [];
  readonly = true;
  estados = [
    { id: 'A', valor: 'Aprobado' },
    { id: 'R', valor: 'Rechazado' },
    { id: 'P', valor: 'Pendiente' },
    { id: 'C', valor: 'Cancelado' },
  ];
  monedas = [
    { id: 'C', valor: 'Colones' },
    { id: 'D', valor: 'Dolares' },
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
  constructor(
    public companiasService: CompaniasService,
    public solicitudesService: SolicitudesService,
    public alertasService: AlertasService,
    public modalCtrl: ModalController,
    public sucursalesService: SucursalesService,
    public usuariosService: UsuariosService,
    public comentatiosProcesosService: ComentariosProcesosService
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
    this.cargarComentarios();
  }
  actualziarGasto() {
    this.solicitud.estado = this.estado;
    this.solicitudesService
      .syncPutSolicitudToPromise(this.solicitud)
      .then((resp) => {
        this.alertasService.message(
          'Control de Viáticos',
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
    console.log('comentarios', comentarios);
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
