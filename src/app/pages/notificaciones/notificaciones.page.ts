import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Notificaciones } from 'src/app/models/notificaciones';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { UsuariosService } from 'src/app/services/usuarios.service';

@Component({
  selector: 'app-notificaciones',
  templateUrl: './notificaciones.page.html',
  styleUrls: ['./notificaciones.page.scss'],
})
export class NotificacionesPage implements OnInit {
  constructor(
    public modalCtrl: ModalController,
    public notificacionesService: NotificacionesService,
    public usuariosService: UsuariosService
  ) {}

  ngOnInit() {}
  cerrarModal() {
    this.modalCtrl.dismiss();
  }

  DecargarNotificacion(notificacion: Notificaciones) {
    notificacion.estatus = 'F';
    this.notificacionesService
      .syncPutNotificacionToPromise(notificacion)
      .then((notificacion) => {
        this.notificacionesService
          .syncGetNotificacionesUsuarioToPromise(
            this.usuariosService.usuario.usuario
          )
          .then((notificaciones) => {
            this.notificacionesService.notificaciones = notificaciones.filter(
              (e) => e.canal == 'web'
            );
          });
      });
  }
}
