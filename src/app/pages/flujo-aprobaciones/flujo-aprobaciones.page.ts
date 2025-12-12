import { Component, HostListener } from '@angular/core';
import {
  AlertController,
  MenuController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { Usuarios } from 'src/app/models/usuarios';
import { UsuariosMatrizAccesoService } from 'src/app/services/usuarios-matriz-acceso.service';
import { MatrizAccesoService } from 'src/app/services/matriz-acceso.service';
import { ExcelService } from 'src/app/services/excel.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { environment } from 'src/environments/environment';
import { FlujoAnticiposService } from 'src/app/services/flujo-anticipos.service';
import { AprobadoresService } from 'src/app/services/aprobadores.service';

interface filtros {
  nombre: any;
  filtro: any;
}

interface data {
  id: any;
  valor: any;
}
@Component({
  selector: 'app-flujo-aprobaciones',
  templateUrl: './flujo-aprobaciones.page.html',
  styleUrls: ['./flujo-aprobaciones.page.scss'],
})
export class FlujoAprobacionesPage {
  isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];
  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Nombre', filtro: 'nombre' };
  filtros: any = [
    { nombre: 'Usuario', filtro: 'usuario' },
    { nombre: 'Nombre', filtro: 'nombre' },
    { nombre: 'Apellido', filtro: 'apellido' },
  ];
  flujo = {
    id: null,
    iD_PROCESO: null,
    iD_SUCURSAL: null,
    niveL_APROBACION: null,
    requierE_APROBADORES: 'N', // ID autoincrementable (starts from 1)
    nombrE_FLUJO: null, // Name of the branch
    descripcion: null, // Branch code
    condicion: null, // Phone number of the branch // Description of the branch (optional)
    estado: 'A', // Status of the branch ('A' for active, etc.)
    fechA_CREACION: new Date(), // Creation date (default to current date in actual DB)
    fechA_EDICION: new Date(), // Edit date (nullable)
    creadO_POR: 'sdeadmin', // User who created the record
    editadO_POR: null,
    requierE_ADJUNTO: 0, // User who edited the record (nullable)
    requierE_APROBACION: 0,
  };
  sucursales: any[] = [];
  usuarios: any[] = [];
  usuariosAproabdores: any[] = [];
  accordion = 'first';
  textoBuscar = '';
  constructor(
    public usuariosService: UsuariosService,
    public alertasService: AlertasService,
    public modalCtrl: ModalController,
    public alertCrl: AlertController,
    public usuarioMatrizAccesoService: UsuariosMatrizAccesoService,
    public matrizAccesoService: MatrizAccesoService,
    public excelservice: ExcelService,
    public centroCostosService: UsuarioCentrosCostosService,
    public popoverController: PopoverController,
    public menuCtrl: MenuController,
    public sucursalesService: SucursalesService,
    public flujosAnticiposService: FlujoAnticiposService,
    public aprobadoresService: AprobadoresService
  ) {
    this.checkScreenSize();
  }
  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.checkScreenSize();
  }
  checkScreenSize() {
    this.isSmallScreen = window.innerWidth < 768;
  }
  async cargarSucursales() {
    let sucursales = await this.sucursalesService.syncGetSucursalesToPromise();
    this.sucursales = sucursales;
    console.log('sucursales', sucursales);
  }
  async cargarUsuarios() {
    let usuarios = await this.usuariosService.syncGetUsuariosToPromise();
    this.usuarios = usuarios;
    console.log('usuarios', usuarios);
  }

  onSearchChange(event) {
    this.textoBuscar = event.detail.value;
  }
  resetearDatos() {
    this.flujo = {
      id: null,
      iD_PROCESO: null,
      iD_SUCURSAL: null,
      niveL_APROBACION: null,
      requierE_APROBADORES: 'N', // ID autoincrementable (starts from 1)
      nombrE_FLUJO: null, // Name of the branch
      descripcion: null, // Branch code
      condicion: null, // Phone number of the branch // Description of the branch (optional)
      estado: 'A', // Status of the branch ('A' for active, etc.)
      fechA_CREACION: new Date(), // Creation date (default to current date in actual DB)
      fechA_EDICION: new Date(), // Edit date (nullable)
      creadO_POR: 'sdeadmin', // User who created the record
      editadO_POR: null,
      requierE_ADJUNTO: 0,
      requierE_APROBACION: 0, // User who edited the record (nullable)
    };
  }
  async tableOptions(e: Event) {
    const popover = await this.popoverController.create({
      component: TableOptionsComponent,
      event: e,
      componentProps: {
        filtros: this.filtros,
      },
    });

    await popover.present();

    const { data } = await popover.onDidDismiss();

    if (data) {
      this.filtro = data;
    }
  }
  toggleMenu() {
    this.menuCtrl.toggle('sucursales-menu');
  }
  async abrirMenu() {
    this.accordion = 'first';
    this.resetearDatos();
    await this.cargarUsuarios();
    this.toggleMenu();
  }
  // Load user data
  cargarDatos() {
    this.alertasService.presentaLoading('Cargando datos...');
    this.flujosAnticiposService.syncGetFlujoAnticiposToPromise().then(
      async (res) => {
        await this.alertasService.loadingDissmiss();
        this.temp = [...res];
        this.data = res;
        this.cargarSucursales();
        this.cargarUsuarios();
      },
      async (error) => {
        await this.alertasService.loadingDissmiss();
        this.alertasService.message(
          'Control de Viáticos',
          'Error cargando usuarios...'
        );
      }
    );
  }

  // Lifecycle hook when the page is about to enter
  ionViewWillEnter() {
    this.cargarDatos();
  }

  // Update filter based on user input
  updateFilter(event, filtro: filtros) {
    const val = event.target.value.toLowerCase();
    const temp = this.temp.filter(function (d) {
      return d[filtro.filtro].toLowerCase().indexOf(val) !== -1 || !val;
    });
    this.data = temp;
  }

  // Export data to Excel
  descargarDatos() {
    this.excelservice.exportToExcel(
      this.data.filter((e) => e.seleccionado == true).length > 0
        ? this.data.filter((e) => e.seleccionado == true)
        : this.data,
      'Flujos'
    );
  }

  // Get total pages for pagination
  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  // Edit user element
  async editarElemento(row) {
    this.accordion = 'first';
    this.resetearDatos();
    await this.cargarUsuarios();
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.flujo = { ...this.data[i] };
      this.usuariosAproabdores =
        await this.aprobadoresService.syncGetAprobadoresProcesoToPromise(
          this.flujo.id
        );
      console.log(' this.usuariosAproabdores', this.usuariosAproabdores);
            console.log(' this.usuarios', this.usuarios);
      for (let u = 0; u < this.usuarios.length; u++) {
        if (
          this.usuariosAproabdores.find(
            (up) => up.iD_USUARIO == this.usuarios[u].id
          )
        ) {
          this.usuarios[u].seleccionado = true;
        }
      }
      this.toggleMenu();
    }
  }

  // Delete user element
  borrarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.borrarFlujo(this.data[i]);
    }
  }

  // Edit user details
  async editarUsuario(usuario: Usuarios) {
    let rolesArray =
      await this.usuarioMatrizAccesoService.syncGetUsuariosMatrizAccesoByIDtoToPromise(
        usuario.id
      );
    let roles = [];
    if (rolesArray.length == 0) {
      this.editaUsuario(usuario, []);
    }
    rolesArray.forEach(async (role, index) => {
      roles.push(role.iD_MATRIZ_ACCESO);
      if (index == rolesArray.length - 1) {
        this.editaUsuario(usuario, roles);
      }
    });
  }

  // Convert model to data type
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

  // Edit user details (continue)
  async editaUsuario(usuario, roles) {}

  // Delete user
  async borrarFlujo(flujo: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar la sucursal ${flujo.nombrE_FLUJO}?`,
      mode: 'ios',
      buttons: [
        {
          text: 'cancelar',
          role: 'cancel',
          handler: () => {},
        },
        {
          text: 'continuar',
          role: 'confirm',
          handler: async () => {
            this.alertasService.presentaLoading('Borrando datos..');
            this.flujosAnticiposService
              .syncDeleteFlujoAnticipoToPromise(flujo.id)
              .then(
                async (resp) => {
                  await this.alertasService.loadingDissmiss();
                  this.cargarDatos();
                },
                async (error) => {
                  await this.alertasService.loadingDissmiss();
                  this.alertasService.message(
                    'Control de Viáticos',
                    'Lo sentimos algo salio mal...'
                  );
                }
              );
          },
        },
      ],
    });
    alert.present();
  }

  // Paginated data

  // Get paginated data for the current page
  get paginatedData(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  // Go to the next page
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  // Go to the previous page
  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  // Select or deselect all items
  selectAll(event) {
    if (event.detail.checked) {
      this.data.forEach((item) => {
        item.seleccionado = true;
      });
    } else {
      this.data.forEach((item) => {
        item.seleccionado = false;
      });
    }
  }

  async guardarFlujoAnticipo() {
    console.log(this.flujo, 'flujo');
    // if(this.flujo.requierE_APROBADORES == 'S' && this.usuarios.filter( u => u.seleccionado).length == 0) {
    //   this.alertasService.message(environment.appName,'Debes de seleccionar al menos un aprobador para continuar!.');
    //   return
    // }

    if (this.flujo.id) {
      this.putFlujoAnticipo();
    } else {
      this.postFlujoAnticipo();
    }
  }
  async putFlujoAnticipo() {
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp =
        await this.flujosAnticiposService.syncPutFlujoAnticipoToPromise(
          this.flujo
        );
      const usuariosNuevos = [];
      const usuariosRemover = [];

      for (let u = 0; u < this.usuarios.length; u++) {
        let usuario = this.usuariosAproabdores.find(
          (up) => up.iD_USUARIO == this.usuarios[u].id
        );
        if (this.usuarios[u].seleccionado && !usuario) {
          usuariosNuevos.push(this.usuarios[u]);
        }
      }
      for (let i = 0; i < this.usuarios.length; i++) {
        let usuario = this.usuariosAproabdores.find(
          (up) => up.iD_USUARIO == this.usuarios[i].id
        );
        if (!this.usuarios[i].seleccionado && usuario) {
          usuariosRemover.push(usuario);
        }
      }

      if (usuariosNuevos.length > 0) {
        this.generarPostAprobadores(resp, usuariosNuevos);
      }
      if (usuariosRemover.length > 0) {
        this.eliminarAprobadores(usuariosRemover);
      }
      console.log('usuariosNuevos', usuariosNuevos);
      console.log('usuariosRemover', usuariosRemover);
      // Hide the loading indicator after the API call
      await this.alertasService.loadingDissmiss();

      // Reset and reload data
      this.resetearDatos();
      this.toggleMenu();
      this.cargarDatos();
    } catch (error) {
      // Hide the loading indicator in case of an error
      await this.alertasService.loadingDissmiss();

      // Show an error message
      this.alertasService.message(
        environment.appName,
        'Lo sentimos, algo salió mal...'
      );
    }
  }
  async postFlujoAnticipo() {
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp =
        await this.flujosAnticiposService.syncPostFlujoAnticipoToPromise(
          this.flujo
        );

      // Log the response to ensure it's what you expect
      console.log('Response received from API:', resp);

      // Check if we need to generate post approval data
      if (
        this.flujo.requierE_APROBADORES == 'S' &&
        this.usuarios.filter((u) => u.seleccionado).length > 0
      ) {
        // Pass the response (not the original flujo) to generate post approval
        // Filter out the selected users
        let usuarios = this.usuarios.filter((e) => e.seleccionado == true);

        this.generarPostAprobadores(resp, usuarios);
      }

      // Hide the loading indicator after the API call
      await this.alertasService.loadingDissmiss();

      // Reset and reload data
      this.resetearDatos();
      this.toggleMenu();
      this.cargarDatos();
    } catch (error) {
      // Hide the loading indicator in case of an error
      await this.alertasService.loadingDissmiss();

      // Show an error message
      this.alertasService.message(
        environment.appName,
        'Lo sentimos, algo salió mal...'
      );
    }
  }

  async eliminarAprobadores(usuarios: any[]) {
    // Loop through each selected user with async/await
    for (let element of usuarios) {
      try {
        // Await the response from the API call
        const res = await this.aprobadoresService.syncDeleteAprobadorToPromise(
          element.id
        );

        // You can check the response here if needed
        console.log('Response for user', element.id, ':', res);
      } catch (error) {
        console.error('Error while processing user', element.id, error);
      }
    }

    // Optional: Do something after all the users are processed
    console.log('All selected users processed');
  }
  async generarPostAprobadores(flujo: any, usuarios: any[]) {
    console.log('flujoflujo', flujo);

    // Loop through each selected user with async/await
    for (let element of usuarios) {
      const data = {
        id: null,
        id_usuario: element.id,
        id_flujo_aprobacion: flujo.id,
      };

      try {
        // Await the response from the API call
        const res = await this.aprobadoresService.syncPostAprobadorToPromise(
          data
        );

        // You can check the response here if needed
        console.log('Response for user', element.id, ':', res);
      } catch (error) {
        console.error('Error while processing user', element.id, error);
      }
    }

    // Optional: Do something after all the users are processed
    console.log('All selected users processed');
  }
}
