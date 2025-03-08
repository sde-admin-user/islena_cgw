import { Component, OnInit, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Departamentos } from 'src/app/models/departamentos';
import { AlertasService } from 'src/app/services/alertas.service';
import { DepartamentosService } from 'src/app/services/departamentos.service';

@Component({
  selector: 'app-editar-departamento',
  templateUrl: './editar-departamento.page.html',
  styleUrls: ['./editar-departamento.page.scss'],
})
export class EditarDepartamentoPage implements OnInit {
  @Input() departamento: Departamentos;
  constructor(
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public departamentosService: DepartamentosService
  ) {}

  ngOnInit() {
    console.log(this.departamento);
  }

  cerrarModal() {
    this.modalCtrl.dismiss();
  }
  editarDepartamento() {
    this.alertasService.presentaLoading('Actualizando datos..');
    this.departamentosService
      .syncPutDepartamentoToPromise(this.departamento)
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
