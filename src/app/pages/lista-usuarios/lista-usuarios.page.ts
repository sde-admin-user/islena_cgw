import { Component, Input, OnInit } from '@angular/core';
import { AlertController, ModalController } from '@ionic/angular';
import { UsuarioExactus } from 'src/app/models/usuarios';
import { AlertasService } from 'src/app/services/alertas.service';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { UsuariosService } from 'src/app/services/usuarios.service';

@Component({
  selector: 'app-lista-usuarios',
  templateUrl: './lista-usuarios.page.html',
  styleUrls: ['./lista-usuarios.page.scss'],
})
export class ListaUsuariosPage implements OnInit {
  @Input() sucursal: number;
  listaUsuarios: UsuarioExactus[] = [];
  usuarios: UsuarioExactus[] = [];
  usuariosAnticipo = [];
  textoBuscar = '';
  totalUsuarios = 0;
  filtro = 'nombre';
  constructor(
    public usuariosService: UsuariosService,
    public alertasService: AlertasService,
    public modalCtrl: ModalController,
    public alertCtrl: AlertController,
    public sucursalesService: SucursalesService
  ) {}

ngOnInit() {
  this.alertasService.presentaLoading('Cargando datos...');

  if (this.sucursal === 1) {
    this.listaUsuarios = []; // Initialize empty array
    this.usuarios = [];
    let completedRequests = 0;
    const totalRequests = this.sucursalesService.sucursales.length;

    for (let s = 0; s < this.sucursalesService.sucursales.length; s++) {
      this.usuariosService
        .syncGetUsuariosExactusToPromise(this.sucursalesService.sucursales[s].id)
        .then(
          (resp) => {
            completedRequests++;

            // Only concatenate if response has data
            if (resp && resp.length > 0) {
              this.listaUsuarios = this.listaUsuarios.concat(resp);
              this.usuarios = this.usuarios.concat(resp);
            }

            // Dismiss loading only when all requests are complete
            if (completedRequests === totalRequests) {
              this.alertasService.loadingDissmiss();
            }
          },
          (error) => {
            completedRequests++;
            console.error('Error fetching users:', error);

            // Dismiss loading when all requests are complete (even with errors)
            if (completedRequests === totalRequests) {
              this.alertasService.loadingDissmiss();
              this.alertasService.message('APP', 'Lo sentimos algo salió mal..');
            }
          }
        );
    }
  } else {
    this.usuariosService
      .syncGetUsuariosExactusToPromise(this.sucursal)
      .then(
        (resp) => {
          this.alertasService.loadingDissmiss();
          this.listaUsuarios = resp;
          this.usuarios = resp;
        },
        (error) => {
          this.alertasService.loadingDissmiss();
          this.alertasService.message('APP', 'Lo sentimos algo salió mal..');
        }
      );
  }
}
  agregarUsuario($event, usuario: UsuarioExactus) {
    if (this.listaUsuarios.length < this.usuarios.length) {
      this.listaUsuarios = this.usuarios;
    }

    let u = this.usuarios.findIndex((e) => e.usuario == usuario.usuario);
    let i = this.usuariosAnticipo.findIndex(
      (k) => k.usuario == this.usuarios[u].usuario
    );
    const isChecked = $event.detail.checked;
    console.log('isChecked', isChecked);
    if (isChecked) {
      if (i < 0) {
        this.totalUsuarios += 1;
        this.usuariosAnticipo.push(this.usuarios[u]);
      }
    } else {
      if (i >= 0) {
        this.totalUsuarios -= 1;
        this.usuariosAnticipo.splice(i, 1);
      }
    }

    console.log('This.usuariosAnticipo', this.usuariosAnticipo);
  }

  async filtroUsuarios() {
    const alert = await this.alertCtrl.create({
      header: 'Control de Viáticos',
      subHeader: 'Filtrar Lista de Usuarios',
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
            switch (data) {
              case true:
                this.usuarios = this.listaUsuarios.filter(
                  (e) => e.seleccionado == true
                );
                break;

              case false:
                this.usuarios = this.listaUsuarios.filter(
                  (e) => e.seleccionado != true
                );
                break;
              case null:
                this.usuarios = this.listaUsuarios;
                break;
            }
          },
        },
      ],
      mode: 'ios',
      inputs: [
        {
          label: 'Usuarios Seleccionados',
          type: 'radio',
          value: true,
        },
        {
          label: 'Usuarios Pendientes',
          type: 'radio',
          value: false,
        },
        {
          label: 'Todos los Usuarios',
          type: 'radio',
          value: null,
        },
      ],
    });

    await alert.present();
  }

  async filtrarUsuario() {
    const alert = await this.alertCtrl.create({
      header: 'Control de Viáticos',
      subHeader: 'Filtrar usuarios por',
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
            this.filtro = data;
          },
        },
      ],
      mode: 'ios',
      inputs: [
        {
          label: 'Nombre',
          type: 'radio',
          value: 'nombre',
        },
        {
          label: 'Usuario',
          type: 'radio',
          value: 'usuario',
        },
      ],
    });

    await alert.present();
  }

  cerrarModal() {
    this.modalCtrl.dismiss();
  }
  onSearchChange(event) {
    this.textoBuscar = event.detail.value;
  }
  retornarUsuarios() {
    this.modalCtrl.dismiss(this.usuariosAnticipo);
  }
}
