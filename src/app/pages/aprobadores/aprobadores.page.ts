import { Component, HostListener } from '@angular/core';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CrearAprobadoresPage } from '../crear-aprobadores/crear-aprobadores.page';
import { AprobadoresService } from 'src/app/services/aprobadores.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { ExcelService } from 'src/app/services/excel.service';
import { filtros } from 'src/app/models/filtros';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';

@Component({
  selector: 'app-aprobadores',
  templateUrl: './aprobadores.page.html',
  styleUrls: ['./aprobadores.page.scss'],
})
export class AprobadoresPage {
  isSmallScreen: boolean | any;
  temp = [];
  isOpen: boolean = false;
  data: any[] = [];
  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Usuario', filtro: 'usuario' };
  filtros: any = [
    { nombre: 'Usuario', filtro: 'usuario' },
    { nombre: 'Nombre', filtro: 'nombre' },
  ];

  // To store the selected process type (either 'solicitudes' or 'anticipos')
  tipoProceso: string = 'solicitudes';

  // For Solicitudes
  newAprobador: string = '';
  aprobadores: string[] = [];

  // For Anticipos
  newFlujo = {
    nivel: null,
    descripcion: '',
    responsableCargo: '',
    accionRealizada: '',
    requisitoCondicion: '',
    comentariosNotas: ''
  };
  flujos: any[] = [];



  constructor(
    public usuariosService: UsuariosService,
    public modalCtrl: ModalController,
    public aprobadoresService: AprobadoresService,
    public alertCrl: AlertController,
    public alertasService: AlertasService,
    public excelservice: ExcelService,
    public popoverController: PopoverController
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

   // Function to switch the form content based on the selected process type
   onProcessTypeChange() {
    // Reset form-related data when switching process type
    this.newAprobador = '';
    this.aprobadores = [];
    this.newFlujo = {
      nivel: null,
      descripcion: '',
      responsableCargo: '',
      accionRealizada: '',
      requisitoCondicion: '',
      comentariosNotas: ''
    };
    this.flujos = [];
  }

  // Function to add an approver for the 'solicitudes' process
  addAprobador() {
    if (this.newAprobador.trim()) {
      this.aprobadores.push(this.newAprobador.trim());
      this.newAprobador = ''; // Clear input field
    }
  }

  // Function to add a flow step for the 'anticipos' process
  addFlujo() {
    if (
      this.newFlujo.nivel &&
      this.newFlujo.descripcion.trim() &&
      this.newFlujo.responsableCargo.trim() &&
      this.newFlujo.accionRealizada.trim() &&
      this.newFlujo.requisitoCondicion.trim() &&
      this.newFlujo.comentariosNotas.trim()
    ) {
      this.flujos.push({ ...this.newFlujo }); // Add new flow
      this.newFlujo = { // Reset flow data after adding
        nivel: null,
        descripcion: '',
        responsableCargo: '',
        accionRealizada: '',
        requisitoCondicion: '',
        comentariosNotas: ''
      };
    }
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
  ionViewWillEnter() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.alertasService.presentaLoading('Cargando datos...');
    this.aprobadoresService.syncGetAprobadoresToPromise().then(
      async (data: any) => {
        await this.alertasService.loadingDissmiss();
        this.temp = [...data];
        this.data = data;
      },
      async (error) => {
        await this.alertasService.loadingDissmiss();
        this.alertasService.message(
          'Control de Viáticos',
          'Error cargando aprobadores...'
        );
      }
    );
  }

  //  search filter
  updateFilter(event, filtro: filtros) {
    const val = event.target.value.toLowerCase();
    // filter our data
    const temp = this.temp.filter(function (d) {
      return d[filtro.filtro].toLowerCase().indexOf(val) !== -1 || !val;
    });
    // update the data
    this.data = temp;
  }

  // export to excel
  descargarDatos() {
    this.excelservice.exportToExcel(
      this.data.filter((e) => e.seleccionado == true).length > 0
        ? this.data.filter((e) => e.seleccionado == true)
        : this.data,
      'ControlAprobadores'
    );
  }

  async editarElemento(item: any) {
    const alert = await this.alertCrl.create({
      header: `Editar ${item.nombre} ${item.apellido}`,
      mode: 'ios',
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
            if (data == 'COMPANIA') {
              this.editarAprobador(item);
            } else {
              this.editarRole(item);
            }
          },
        },
      ],
      inputs: [
        {
          label: 'Editar Compañia',
          type: 'radio',
          value: 'COMPANIA',
        },
        {
          label: 'Editar Role',
          type: 'radio',
          value: 'ROLE',
        },
      ],
    });

    await alert.present();
  }

  async editarAprobador(item: any) {
    const alert = await this.alertCrl.create({
      header: `Seleccionar Compañia`,
      mode: 'ios',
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
            item.coD_COMPANIA = data;
            this.aprobadoresService
              .syncPutAprobadorToPromise(item)
              .then((data: any) => {
                this.alertasService.message(
                  'Control de Viáticos',
                  'Compañia actualizada correctamente'
                );
                this.cargarDatos();
              });
          },
        },
      ],
      inputs: [
        {
          label: 'ISLENA',
          type: 'radio',
          value: 'ISLENA',
        },
        {
          label: 'TODAS',
          type: 'radio',
          value: 'TODAS',
        },
      ],
    });

    await alert.present();
  }

  async editarRole(item: any) {
    const alert = await this.alertCrl.create({
      header: `Seleccionar Role`,
      mode: 'ios',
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
            item.role = data;
            this.aprobadoresService
              .syncPutAprobadorToPromise(item)
              .then((data: any) => {
                this.alertasService.message(
                  'Control de Viáticos',
                  'Role actualizado correctamente'
                );
                this.cargarDatos();
              });
          },
        },
      ],
      inputs: [
        {
          label: 'Aprobador Solicitudes',
          type: 'radio',
          value: '01',
        },
        {
          label: 'Aprobador Anticipo',
          type: 'radio',
          value: '02',
        },
        {
          label: 'Ambos Roles',
          type: 'radio',
          value: '03',
        },
      ],
    });

    await alert.present();
  }

  // datatable total pages
  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  async crearAprobador() {
    this.isOpen = true;
    const modal = await this.modalCtrl.create({
      component: CrearAprobadoresPage,
      cssClass: 'ui-modal',
      mode: 'ios',
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data != undefined) {
        this.cargarDatos();
      }
    }
  }

  // editar es un alert con select y actualzia role
  async borrarElemento(aprobador: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar el aprobador?`,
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
            this.alertasService.presentaLoading('Borrando aprobador...');
            this.aprobadoresService
              .syncDeleteAprobadorToPromise(aprobador.id)
              .then(
                async (data: any) => {
                  await this.alertasService.loadingDissmiss();
                  this.alertasService.message(
                    'Control de Viáticos',
                    'Aprobador borrado correctamente'
                  );
                  this.cargarDatos();
                },
                async (error) => {
                  await this.alertasService.loadingDissmiss();
                  this.alertasService.message(
                    'Control de Viáticos',
                    'Ocurrio un error al borrar el aprobador'
                  );
                }
              );
          },
        },
      ],
    });
    alert.present();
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
}
