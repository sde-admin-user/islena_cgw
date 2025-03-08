import { Component, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { UsuariosMatrizAcceso } from 'src/app/models/matrizAcceso';
import { Usuarios } from 'src/app/models/usuarios';
import { AlertasService } from 'src/app/services/alertas.service';
import { DepartamentosService } from 'src/app/services/departamentos.service';
import { MatrizAccesoService } from 'src/app/services/matriz-acceso.service';
import { UsuariosMatrizAccesoService } from 'src/app/services/usuarios-matriz-acceso.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
@Component({
  selector: 'app-editar-usuario',
  templateUrl: './editar-usuario.page.html',
  styleUrls: ['./editar-usuario.page.scss'],
})
export class EditarUsuarioPage {
  @Input() usuario: Usuarios;
  @Input() roles: any[] = [];
  @Input() matriz: any[] = [];
  multiple = true;
  departamentos = [];
  selectedRole: any = "";
  constructor(
    public usuariosService: UsuariosService,
    public alertasService: AlertasService,
    public modalCtrl: ModalController,
    public matrizAccesoService: MatrizAccesoService,
    public usuariosMatrizAccesoService: UsuariosMatrizAccesoService,
    public departamentoService: DepartamentosService
  ) {}

  ionViewWillEnter() {
    console.log(this.usuario, 'user');
    console.log(this.matriz, 'matriz');
    console.log(this.roles, 'roles');
    this.selectedRole =
      this.roles && this.roles.length > 0 ? this.roles[0] : '';
    this.departamentoService.syncGetDepartamentoToPromise().then(
      (departamentos) => {
        this.departamentos = departamentos;
      },
      (error) => {}
    );
  }
  async editarUsuario() {
    console.log('selectedRole', this.selectedRole);
    this.roles = [];
   if(this.selectedRole){
    this.roles.push(this.selectedRole);
   }
    await this.usuariosMatrizAccesoService.syncDeleteUsuarioMatrizAccesoToPromise(
      this.usuario.id
    );


    this.alertasService.presentaLoading('guardando cambios..');
    this.usuariosService.syncPutUsuarioToPromise(this.usuario).then(
      (resp) => {
        this.usuariosService.syncGetUsuariosToPromise().then(
          (usuarios) => {
            this.usuariosService.usuarios = usuarios;
            if (!this.roles || this.roles.length == 0) {
              this.usuariosService.syncGetUsuariosToPromise().then(
                async (usuarios) => {
                  this.usuariosService.usuarios = usuarios;
                  await this.alertasService.loadingDissmiss();
                  this.modalCtrl.dismiss(true);
                  this.alertasService.message(
                    'Control de Viáticos',
                    'usuario Editado'
                  );
                },
                async (error) => {
                  await this.alertasService.loadingDissmiss();
                }
              );
            }
            this.roles.forEach(async (role, index) => {
              const rod: UsuariosMatrizAcceso = {
                id: null,
                iD_ONE_MATRIZ_ACCESO: role,
                iD_USUARIO: this.usuario.id,
              };
              await this.usuariosMatrizAccesoService.syncPostUsuarioMatrizAccesoToPromise(
                rod
              );
              if (index == this.roles.length - 1) {
                this.usuariosService.syncGetUsuariosToPromise().then(
                  async (usuarios) => {
                    this.usuariosService.usuarios = usuarios;
                    await this.alertasService.loadingDissmiss();
                    this.modalCtrl.dismiss(true);
                    this.alertasService.message(
                      'Control de Viáticos',
                      'usuario Editado'
                    );
                  },
                  async (error) => {
                    await this.alertasService.loadingDissmiss();
                  }
                );
              }
            });
          },
          async (error) => {
            await this.alertasService.loadingDissmiss();
          }
        );
      },
      async (error) => {
        await this.alertasService.loadingDissmiss();
      }
    );
  }
  cerrarModal() {
    this.modalCtrl.dismiss();
  }
}
