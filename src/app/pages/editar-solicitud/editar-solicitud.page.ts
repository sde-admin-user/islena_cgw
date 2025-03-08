import { Component, Input, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { Solicitudes } from 'src/app/models/solicitudes';
import { AlertasService } from 'src/app/services/alertas.service';
import { CompaniasService } from 'src/app/services/companias.service';
import { SolicitudesService } from 'src/app/services/solicitudes.service';

@Component({
  selector: 'app-editar-solicitud',
  templateUrl: './editar-solicitud.page.html',
  styleUrls: ['./editar-solicitud.page.scss'],
})
export class EditarSolicitudPage implements OnInit {
  @Input() solicitud: Solicitudes;
  companias: any[] = [];
  readonly = true;
  estatuses = [
    { id: 'A', valor: 'Aprobado' },
    { id: 'R', valor: 'Rechazado' },
    { id: 'P', valor: 'Pendiente' },
  ];
  monedas = [
    { id: '¢', valor: 'Colones' },
    { id: '$', valor: 'Dolares' },
  ];
  estatus = null;
  constructor(
    public companiasService: CompaniasService,
    public solicitudesService: SolicitudesService,
    public alertasService: AlertasService,
    public modalCtrl: ModalController
  ) {}
  ngOnInit() {
    this.estatus = this.solicitud.estatus;
    this.companiasService.syncGetCompaniasToPromise().then((companias) => {
      companias.forEach((compania) => {
        let data = {
          id: compania.nombre,
          valor: compania.nombre,
        };
        this.companias.push(data);
      });
    });
  }
  actualziarGasto() {
    this.solicitud.estatus = this.estatus;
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
}
