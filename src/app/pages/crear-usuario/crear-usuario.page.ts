import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { EmpleadoSoland } from 'src/app/models/empleadoSofland';
import { UsuariosMatrizAcceso } from 'src/app/models/matrizAcceso';
import { UsuarioCentroCosto } from 'src/app/models/usuarioCentroCosto';
import { Usuarios } from 'src/app/models/usuarios';
import { AlertasService } from 'src/app/services/alertas.service';
import { CompaniasService } from 'src/app/services/companias.service';
import { DepartamentosService } from 'src/app/services/departamentos.service';
import { MatrizAccesoService } from 'src/app/services/matriz-acceso.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { UsuariosMatrizAccesoService } from 'src/app/services/usuarios-matriz-acceso.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
interface data {
  id: any;
  valor: any;
}
@Component({
  selector: 'app-crear-usuario',
  templateUrl: './crear-usuario.page.html',
  styleUrls: ['./crear-usuario.page.scss'],
})
export class CrearUsuarioPage implements OnInit {
  softland = false;
  usuarioSeleccionado: Boolean = false;
  usuarioConfirmado: Boolean = false;
  codCompania = 'ISLENA';
  codDepartamento = null;
  usuario: Usuarios = {
    id: null,
    usuario: null,
    web: false,
    aprobador: false,
    nombre: null,
    apellido: null,
    departamento: null,
    clave: null,
    correo: null,
    telefono: null,
    estatus: true,
    fecha: new Date(),
    seleccionado: null,
  };
  textoBuscar = '';
  centro: UsuarioCentroCosto = {
    id: null,
    usuario: null,
    coD_COMPANIA: null,
    centrO_COSTO: null,
    principal: true,
  };
  roles: [] = [];
  matriz = [];
  multiple: boolean = true;
  companias: any[] = [];
  departamentos: any[] = [];
  usuarios: EmpleadoSoland[] = [];
  usuarioSofland: EmpleadoSoland = null;
  true = true;
  constructor(
    public usuariosService: UsuariosService,
    public alertasService: AlertasService,
    public modalCtrl: ModalController,
    public matrizAccesoService: MatrizAccesoService,
    public usuariosMatrizAccesoService: UsuariosMatrizAccesoService,
    public companiasService: CompaniasService,
    public departamentoService: DepartamentosService,
    public cd: ChangeDetectorRef,
    public usuariosCentroCostoService: UsuarioCentrosCostosService
  ) {}

  async ngOnInit() {
    let matriz =
      await this.matrizAccesoService.syncGetMatrizAccesotoToPromise();
    this.matriz = await this.retornarArreglo(
      matriz,
      'iD_MATRIZ_ACCESO',
      'nombre'
    );
    this.companiasService.syncGetCompaniasToPromise().then((companias) => {
      companias.forEach((cliente, index) => {
        let compania = {
          id: cliente.nombre,
          valor: cliente.nombre,
        };
        this.companias.push(compania);
        if (index == companias.length - 1) {
        }
      });
    });
  }
  cargarUsuarioSoftland($event) {
    this.softland = $event.target.value === 'true' ? true : false;
  this.compania($event);
  }


  async retornarArreglo(array: any[], id: string, valor: string) {
    let data: data[] = [];
    array.forEach((element, index) => {
      let item = {
        id: element[id],
        valor: element[valor],
      };
      data.push(item);

      if (index == array.length - 1) {
        return data;
      }
    });

    return data;
  }

  async compania($event) {

    this.departamentos = [];
    this.usuarios = [];
    this.departamentoService.syncGetDepartamentosSofland(this.codCompania).then(
      (departamentos) => {
        departamentos.forEach(async (dep, index) => {
          console.log('dep', dep);
          const departamento = {
            id: dep.departamentO1,
            valor: dep.descripcion,
          };
          this.departamentos.push(departamento);
        });
      },
      async (error) => {}
    );
  }

  onSearchChange(event) {
    this.textoBuscar = event.detail.value;
  }
  async departamento($event) {
    this.codDepartamento = $event.target.value;

    if (this.usuarioConfirmado) return;
    this.usuarios = [];
    this.alertasService.presentaLoading('Cargando usuarios..');
    this.usuariosService
      .syncGetUsuariosSofland(this.codCompania, this.codDepartamento)
      .then(
        async (usuarios) => {
          this.usuarios = usuarios;
          await this.alertasService.loadingDissmiss();
          if (this.usuarios.length == 0) {
            this.alertasService.message(
              'Control de Viáticos',
              'No hay usuarios en este departamento'
            );
          }
        },
        async (error) => {
          await this.alertasService.loadingDissmiss();
          this.alertasService.message(
            'Control de Viáticos',
            'Lo sentimos algo salio mal'
          );
        }
      );
  }
  usuarioIonChange($event) {
    this.usuarioSeleccionado = true;
    let usuario = this.usuarios.filter(
      (usuario) => usuario.identificacion == $event.detail.value
    )[0];
    this.usuarioSofland = usuario;
    this.centro.centrO_COSTO = usuario.centrO_COSTO;
    this.usuario.usuario = this.usuarioSofland.identificacion;
    this.usuario.nombre = this.usuarioSofland.nombre;
    this.usuario.apellido = this.usuarioSofland.primeR_APELLIDO;
    this.usuario.correo = this.usuarioSofland.e_MAIL;
    this.usuario.telefono = this.usuarioSofland.telefonO1;
  }
  crearUsuario() {
    let roles: any[] =
      !this.roles || this.roles.length == 0 ? [] : [this.roles];
    if (!this.usuarioSeleccionado && this.usuarioSofland) {
      this.alertasService.message(
        'Control de Viáticos',
        'Seleciona un usuario para continuar!.'
      );
      return;
    }
    this.centro.usuario = this.usuario.usuario;
    this.centro.coD_COMPANIA = this.codCompania;
    if (!this.usuarioConfirmado && this.softland) {
      this.usuarioConfirmado = true;
      let indexD = this.departamentos.findIndex(
        (departamento) => departamento.id == this.codDepartamento
      );
      if (indexD >= 0) {
        this.usuario.departamento = this.departamentos[indexD].valor;
      }
      return;
    }
    this.alertasService.presentaLoading('guardando cambios..');
    this.usuariosService.syncPostUsuarioToPromise(this.usuario).then(
      (usuario: Usuarios) => {
        this.usuariosCentroCostoService
          .syncPostUsuarioCentroCostoToPromise(this.centro)
          .then(async (resp: UsuarioCentroCosto) => {
            if (roles.length == 0) {
              await this.alertasService.loadingDissmiss();
              this.modalCtrl.dismiss(true);
              this.alertasService.message(
                'Control de Viáticos',
                'usuario Creado'
              );
              return;
            }
            roles.forEach(async (role, index) => {
              let rod: UsuariosMatrizAcceso = {
                id: null,
                iD_ONE_MATRIZ_ACCESO: role,
                iD_USUARIO: usuario.id,
              };
              await this.usuariosMatrizAccesoService.syncPostUsuarioMatrizAccesoToPromise(
                rod
              );
              if (index == roles.length - 1) {
                await this.alertasService.loadingDissmiss();
                this.modalCtrl.dismiss(true);
                this.alertasService.message(
                  'Control de Viáticos',
                  'usuario Creado'
                );
              }
            });
          });
      },
      async (error) => {
        await this.alertasService.loadingDissmiss();
        this.alertasService.message(
          'Control de Viáticos',
          'Lo sentimos algo salio mal'
        );
      }
    );
  }

  cerrarModal() {
    this.modalCtrl.dismiss();
  }
}
