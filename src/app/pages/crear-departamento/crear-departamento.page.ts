import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Departamentos } from 'src/app/models/departamentos';
import { AlertasService } from 'src/app/services/alertas.service';
import { DepartamentosService } from 'src/app/services/departamentos.service';

@Component({
  selector: 'app-crear-departamento',
  templateUrl: './crear-departamento.page.html',
  styleUrls: ['./crear-departamento.page.scss'],
})
export class CrearDepartamentoPage implements OnInit {
  departamento: Departamentos = {
    id: null,
    nombre: null,
    correo: null,
    telefono: null,
    descripcion: null,
  };
  constructor(
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public departamentosService: DepartamentosService
  ) {}

  ngOnInit() {}

  cerrarModal() {
    this.modalCtrl.dismiss();
  }
  crearDepartamento() {
    this.alertasService.presentaLoading('Guardando datos..');
    this.departamentosService
      .syncPostDepartamentoToPromise(this.departamento)
      .then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();
          this.modalCtrl.dismiss(true);
        },
        async (error) => {
          await this.alertasService.loadingDissmiss();
          this.alertasService.message(
            'Control de Viáticos',
            'Lo sentimos algo salio mal!..'
          );
        }
      );
  }
}
