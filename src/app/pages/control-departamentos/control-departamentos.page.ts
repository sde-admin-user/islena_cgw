import { Component, HostListener, ViewChild } from '@angular/core';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { DepartamentosService } from 'src/app/services/departamentos.service';
import { CrearDepartamentoPage } from '../crear-departamento/crear-departamento.page';
import { Departamentos } from 'src/app/models/departamentos';
import { EditarDepartamentoPage } from '../editar-departamento/editar-departamento.page';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { AdelantoViaticosService } from 'src/app/services/adelanto-viaticos.service';
import { Router } from '@angular/router';
import { AprobadoresService } from 'src/app/services/aprobadores.service';
import { CorreoService } from 'src/app/services/correo.service';
import { ExcelService } from 'src/app/services/excel.service';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
interface filtros {
  nombre: any;
  filtro: any;
}
@Component({
  selector: 'app-control-departamentos',
  templateUrl: './control-departamentos.page.html',
  styleUrls: ['./control-departamentos.page.scss'],
})
export class ControlDepartamentosPage {
  isSmallScreen: boolean | any;
  isOpen: boolean = false;
  adelantoViaticosArray: any[] = [];
  textoBuscar = '';
  @ViewChild(DatatableComponent) table: DatatableComponent;
  public data: any[] = [];
  multi: any = 'multi';
  temp = [];
  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Nombre', filtro: 'nombre' };
  filtros: any = [
    { nombre: 'Nombre', filtro: 'nombre' },
    { nombre: 'Descripcion', filtro: 'descripcion' },
  ];
  constructor(
    public modalCtrl: ModalController,
    public adelantoViaticosService: AdelantoViaticosService,
    public alertasService: AlertasService,
    public router: Router,
    public usuariosService: UsuariosService,
    public alertCrl: AlertController,
    public aprobadoresService: AprobadoresService,
    public correosService: CorreoService,
    public excelservice: ExcelService,
    public anticiposService: AnticiposService,
    public notificacionesService: NotificacionesService,
    public departamentosService: DepartamentosService,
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
  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  cargarDatos() {
    this.alertasService.presentaLoading('Cargando datos..');
    this.departamentosService.syncGetDepartamentoToPromise().then(
      async (res) => {
        console.log(res);
        this.temp = [...res];

        // push our inital complete list
        this.data = res;
        await this.alertasService.loadingDissmiss();
      },
      async (error) => {
        await this.alertasService.loadingDissmiss();
      }
    );
  }
  editarElemento(row) {
    console.log(row, 'editarElemento');
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.editarDepartamento(this.data[i]);
    }
  }
  async editarDepartamento(departamento: Departamentos) {
    this.isOpen = true;
    const modal = await this.modalCtrl.create({
      component: EditarDepartamentoPage,
      cssClass: 'ui-modal',
      mode: 'ios',
      componentProps: {
        departamento,
      },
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

  async crearDepartamento() {
    this.isOpen = true;
    const modal = await this.modalCtrl.create({
      component: CrearDepartamentoPage,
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
  borrarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.borrarDepartamento(this.data[i]);
    }
  }
  async borrarDepartamento(departamento: Departamentos) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar el departamento ${departamento.nombre}?`,
      mode: 'ios',
      buttons: [
        {
          text: 'cancelar',
          role: 'cancel',
          handler: () => {
            console.log('cancel');
          },
        },
        {
          text: 'continuar',
          role: 'confirm',
          handler: async () => {
            this.alertasService.presentaLoading('Borrando datos..');
            this.departamentosService
              .syncDeleteDepartamentoToPromise(departamento.id)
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
      'ControlDepartamentos'
    );
  }

  ionViewWillEnter() {
    this.adelantoViaticosService.adelantoViatico = null;
    this.cargarDatos();
  }
  onSearchChange(event) {
    this.textoBuscar = event.detail.value;
  }

  correo() {
    this.alertasService.message(
      'Control de Viáticos',
      'La opción no se encuentra disponible..'
    );
  }
  async adelantoViaticos() {
    this.router.navigateByUrl('/inicio/registro-anticipos', {
      replaceUrl: true,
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
}
