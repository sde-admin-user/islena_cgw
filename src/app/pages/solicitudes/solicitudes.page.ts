import { Component, HostListener, OnInit } from '@angular/core';
import {
  AlertController,
  MenuController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { Solicitudes } from 'src/app/models/solicitudes';
import { SolicitudesService } from 'src/app/services/solicitudes.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { EditarSolicitudPage } from '../editar-solicitud/editar-solicitud.page';
import { AdelantoViaticosService } from 'src/app/services/adelanto-viaticos.service';
import { Router } from '@angular/router';
import { ExcelService } from 'src/app/services/excel.service';
import { AprobadoresService } from 'src/app/services/aprobadores.service';
import { CorreoService } from 'src/app/services/correo.service';
import { Usuarios } from 'src/app/models/usuarios';
import { AlertasService } from 'src/app/services/alertas.service';
import { FiltroSolicitudesPage } from '../filtro-solicitudes/filtro-solicitudes.page';
import { Notificaciones } from 'src/app/models/notificaciones';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { AprobacionSolicitudesService } from '../../services/aprobacion-solicitudes';
interface filtros {
  nombre: any;
  filtro: any;
}
@Component({
  selector: 'app-solicitudes',
  templateUrl: './solicitudes.page.html',
  styleUrls: ['./solicitudes.page.scss'],
})
export class SolicitudesPage implements OnInit {
  isSmallScreen: boolean | any;
  data: Solicitudes[] = [];
  temp = [];
  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Compania', filtro: 'coD_COMPANIA' };
  filtros: any = [
    { nombre: 'Compania', filtro: 'coD_COMPANIA' },
    { nombre: 'Usuario', filtro: 'usuario' },
    { nombre: 'Descripcion', filtro: 'descripcion' },
  ];
  aprobadores: any = [];
  usuarios: Usuarios[] = [];
  solicitudesEnProceso:any[] = [];

  constructor(
    public usuariosService: UsuariosService,
    public solicitudesService: SolicitudesService,
    public alertCtrl: AlertController,
    public modalCtrl: ModalController,
    public adelantoViaticosService: AdelantoViaticosService,
    public router: Router,
    public excelservice: ExcelService,
    public alertCrl: AlertController,
    public correosService: CorreoService,
    public aprobadoresService: AprobadoresService,
    public alertasService: AlertasService,
    public notificacionesService: NotificacionesService,
    public popoverController: PopoverController,
    public menuCtrl: MenuController,
    public aprobacionesSolicitudesService: AprobacionSolicitudesService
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

  async ngOnInit() {
    this.cargarDatos();
    this.aprobadores =
      await this.aprobadoresService.syncGetAprobadoresToPromise();
    this.usuarios = await this.usuariosService.syncGetUsuariosToPromise();
  }
  async cargarDatos() {
    this.data = await this.solicitudesService.syncGetSolicitudesToPromise();
    this.temp = [...this.data];
    console.log(this.temp,'temp')
  }

  async cargarSolicitudesPendientes(){
    let solicitudes =  await  this.aprobacionesSolicitudesService.syncGetAprobacionSolicitudesToPromise();
    console.log('solicitudes', solicitudes);
    this.solicitudesEnProceso = solicitudes.filter((e)=>e.estado == 'P');
  }

  //  FILTRO BUSQUEDA

  updateFilter(event, filtro: filtros) {
    const val = event.target.value.toLowerCase();
    // filter our data
    const temp = this.temp.filter(function (d) {
      return d[filtro.filtro].toLowerCase().indexOf(val) !== -1 || !val;
    });
    // update the data
    this.data = temp;
    // Whenever the filter changes, always go back to the first page
    // this.table.offset = 0;
  }

  // EXPORTAR EXCEL

  descargarDatos() {
    this.excelservice.exportToExcel(
      this.data.filter((e) => e.seleccionado == true).length > 0
        ? this.data.filter((e) => e.seleccionado == true)
        : this.data,
      'ControlSolictudes'
    );
  }

  get ordersToDisplay(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  async crearAnticipo() {
    let usuariosExportar = [];
    let usuarios = await this.usuariosService.syncGetUsuariosToPromise();
    console.log('usuarios', usuarios);
    let solicitudes = this.data.filter((e) => e.estado == 'A');
    console.log('solicitudes', solicitudes);
    this.adelantoViaticosService.solicitudes = [];
    if (solicitudes.length == 0)
      return this.alertasService.message(
        'Control de Viáticos',
        'Verifique que existan solicitudes aprobadas para esta compania.'
      );
    solicitudes.forEach((solicitud: any, index) => {
      let usuarioIndex = usuarios.findIndex(
        (e) => e.id == solicitud.iD_USUARIO
      );
      if (usuarioIndex >= 0) {
        let usuario = {
          iD_USUARIO: solicitud.iD_USUARIO,
          nombre: usuarios[usuarioIndex].nombre,
          clave: usuarios[usuarioIndex].clave,
          cia: solicitud.iD_SUCURSAL,
          seleccionado: true,
          monto: solicitud.montO_APROBADO,
        };
        this.adelantoViaticosService.solicitudes.push(usuario);
        this.adelantoViaticosService.solicitudesActualizar.push(solicitud);
      }

      if (index == solicitudes.length - 1) {
        this.router.navigateByUrl('/inicio/registro-anticipos', {
          replaceUrl: true,
        });
      }
    });
  }

  async editarElemento(solicitud: Solicitudes) {
    console.log('solicitud', solicitud)
    const modal = await this.modalCtrl.create({
      component: EditarSolicitudPage,
      cssClass: 'ui-modal',
      mode: 'md',
      componentProps: {
        solicitud,
        editar: true
      },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
      this.cargarDatos();
    }
  }
  async accionSolicitudes() {
    const alert = await this.alertCrl.create({
      header: '¿Que desea hacer?',
      mode: 'ios',
      buttons: [
        {
          text: 'Cacelar',
          role: 'cancel',
          handler: () => {},
        },
        {
          text: 'Continuar',
          role: 'confirm',
          handler: (data) => {
            if (data == 'FILTRO') {
              this.FiltroSolicitud();
            } else {
              this.crearAnticipo();
            }
          },
        },
      ],
      inputs: [
        {
          label: 'Filtro Avanzado',
          type: 'radio',
          value: 'FILTRO',
        },
        {
          label: 'Crear Anticipo Colones',
          type: 'radio',
          value: 'COLONES',
        },
        // {
        //   label: 'Crear Anticipo Dolares',
        //   type: 'radio',
        //   value: 'DOLARES',
        // },
      ],
    });

    await alert.present();
  }
  borrarElemento(item) {}
  notificarAprobadores() {
    if (this.aprobadores.length == 0)
      return this.alertasService.message(
        'Control de Viáticos',
        'No hay aprobadores configurados.'
      );
    this.alertasService.presentaLoading('Notificando Aprobadores...');
    this.aprobadores.forEach(async (aprobador, index) => {
      let i = this.usuarios.findIndex((e) => e.usuario == aprobador.usuario);

      if (i >= 0) {
        let notificacion: Notificaciones = {
          id: 0,
          remitente: this.usuariosService.usuario.id,
          iD_USUARIO: aprobador.id,
          canal: 'web',
          tipo: 'N', // Registro Anticipo
          referencia: 'Aprobacion de Anticipos',
          estado: 'P',
          fecha: new Date(),
          fechaLimite: new Date(),
          titulo: `Se require de su aprobacion para la solicitud de anticipos`,
          descripcion: `Se require de su aprobacion para la solicitud de anticipos`,
        };

        this.notificacionesService
          .syncPostNotificacionToPromise(notificacion)
          .then(
            (resp) => {},
            (error) => {}
          );

        let usuario = this.usuarios[i];
        let email = {
          toEmail: usuario.correo,
          file: null,
          subject: 'Aprobacion de Solicitudes de Gastos',
          body: `

  <ul>
  <li>
  Se require de su aprobacion para la socituded de anticipos.
  </li>

  <li>
  Si tienes alguna pregunta o necesitas asistencia, no dudes en ponerte en contacto con nuestro equipo de soporte en [Correo o Teléfono de Soporte].

  </li>

  </ul>




  Gracias por confiar en [Nombre de la Plataforma/Servicio]. Estamos aquí para ayudarte.
  <br>
  <br>
  Saludos cordiales,
  <br>
  <br>
  [Nombre del Equipo de Soporte]
  <br>
  <br>
  [Nombre de la Plataforma/Servicio]
  <br>
  [Correo de Contacto de Soporte]
  <br>
  [Teléfono de Contacto de Soporte]
        `,
        };
        this.correosService.syncPostEmailToPromise(email);
      }
      if (index == this.aprobadores.length - 1) {
        await this.alertasService.loadingDissmiss();
        this.alertasService.message(
          'Control de Viáticos',
          'Aprobadores Notificados!'
        );
      }
    });
  }

  // PAGINATED DATA
  get paginatedData(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  // NEXT PAGE
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  // PREVIOUS PAGE
  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  // SELECCIONAR TODO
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

  async FiltroSolicitud() {
    const modal = await this.modalCtrl.create({
      component: FiltroSolicitudesPage,
      cssClass: 'ui-modal',
      mode: 'ios',
    });
    await modal.present();

    const { data } = await modal.onWillDismiss();

    if (data) {
      this.solicitudesService
        .syncSolicitudesCompaniaMonedaEstadoRangoFechaToPromise(
          data.compania,
          data.moneda,
          data.estado,
          data.valor1,
          data.valor2
        )
        .then((resp) => {
          this.data = resp;
        });
    }
  }

  procesarSolicitudes(){
    this.router.navigateByUrl('/inicio/aprobacion-solicitudes', {
      replaceUrl: true,
    });
  }

  toggleMenu(){
    this.menuCtrl.toggle('solicitudes-menu');
  }


  editarSolicitudPendiente(id){
    this.router.navigateByUrl(`/inicio/editar-aprobacion-solicitudes/${id}`, {
      replaceUrl: true,
    });
  }

  getTotalSolicitudesEstado(estado: string): number {
    return this.data.filter((solicitud) => solicitud.estado === estado).length;
  }
}
