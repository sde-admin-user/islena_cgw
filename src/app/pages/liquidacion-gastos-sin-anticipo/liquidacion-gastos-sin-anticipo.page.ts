import {
  Component,
  ChangeDetectorRef,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { GraficosService } from 'src/app/services/graficos.service';
import { EstadisticasPage } from '../estadisticas/estadisticas.page';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { LineaGastosSinAnticipoPage } from '../linea-gastos-sin-anticipo/linea-gastos-sin-anticipo.page';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { format } from 'date-fns';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { Router } from '@angular/router';
import { LiquidacionSinAnticipoService } from 'src/app/services/liquidacion-sin-anticipo.service';
import { AprobadoresService } from 'src/app/services/aprobadores.service';
import { CorreoService } from 'src/app/services/correo.service';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { Notificaciones } from 'src/app/models/notificaciones';
import Chart from 'chart.js/auto';
interface usuariosGastos {
  usuario: string;
  pendientes: number;
  utilizado: number;
  gastos: GastoSinAnticipo[];
}
interface filtros {
  nombre: any;
  filtro: any;
}
interface apro {
  id: number;
  usuario: string;
  nombre: string;
  apellido: string;
  role: string;
  coD_COMPANIA: string;
  departamento: string;
}
@Component({
  selector: 'app-liquidacion-gastos-sin-anticipo',
  templateUrl: './liquidacion-gastos-sin-anticipo.page.html',
  styleUrls: ['./liquidacion-gastos-sin-anticipo.page.scss'],
})
export class LiquidacionGastosSinAnticipoPage {
  isOpen: boolean = false;
  lineas: GastoSinAnticipo[] = [];
  totalLineas: GastoSinAnticipo[] = [];
  usuarios = [];
  lineasPendientes = 0;
  gastos: usuariosGastos[] = [];
  img = null;
  file: any = null;
  p = 0;
  ra = 0;
  a = 0;
  r = 0;
  segment = 'P';
  identificador = null;
  utilizado = 0;
  data: any[] = [];
  rows = [];
  temp: any[] = [];
  pageSize = 3;
  currentPage = 1;
  filtro: filtros = { nombre: 'Usuario', filtro: 'usuario' };
  formatoFecha = new Date(format(new Date(), 'yyy/MM/dd')).toISOString();
  opciones = ['ISLENA'];
  liquidacion = {
    id: null,
    creadO_POR: null,
    modificadO_POR: null,
    aprobadO_POR: null,
    rechazadO_POR: null,
    estatus: null,
    coD_COMPANIA: null,
    fecha: null,
    fechA_INICIAL: null,
    fechA_FINAL: null,
    asiento: null,
    asientO_CIERRE: null,
    detalle: null,
    moneda: null,
    monto: null,
    observaciones: '',
    lineas: null,
    ultimA_FECHA_MODIFICACION: null,
  };
  aprobadores: apro[] = [];
  aprobador = false;
  estatus = null;
  @ViewChild('doughnutChartCanvas') doughnutChartCanvas: ElementRef;
  @ViewChild('lineChartCanvas') lineChartCanvas: ElementRef;
  doughnutChart: any;
  tiposDeGastos = [];
  users = [];
  activeTab: string = 'P';

  constructor(
    public gastosSinanticipoService: GastosSinAnticipoService,
    public graficosService: GraficosService,
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public tiposGastosSerivce: TiposGastosService,
    public cd: ChangeDetectorRef,
    public usuariosService: UsuariosService,
    public popOverCtrl: PopoverController,
    public router: Router,
    public liquidacionesSinAnticipoService: LiquidacionSinAnticipoService,
    public aprobadoresService: AprobadoresService,
    public alertCtrl: AlertController,
    public correosService: CorreoService,
    public notificacionesService: NotificacionesService
  ) {}

  ngAfterViewInit() {
    this.loadData();
  }

  createDoughnutChart() {
    // Ensure the canvas element is available
    if (!this.doughnutChartCanvas) return;

    const context = this.doughnutChartCanvas.nativeElement.getContext('2d');

    // Use map to transform tiposDeGastos into chart data
    const labels = this.tiposDeGastos.map((gasto) => gasto.name);
    const data = this.tiposDeGastos.map((gasto) => gasto.monto);
    const backgroundColor = this.tiposDeGastos.map((gasto) => gasto.color);

    // Now create the chart with dynamic data
    this.doughnutChart = new Chart(context, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Tipos de Gastos',
            data: data,
            backgroundColor: backgroundColor,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        cutout: '50%', // Adjust cutout size as needed
        responsive: true,
        plugins: {
          tooltip: {
            mode: 'point',
            callbacks: {
              label: function (context) {
                let label = context.label || '';
                if (label) {
                  label += ': ';
                }
                if (context.parsed !== null) {
                  label += new Intl.NumberFormat('es-ES', {
                    style: 'currency',
                    currency: 'EUR',
                  }).format(context.parsed);
                }
                return label;
              },
            },
          },
          legend: {
            display: false,
          },
        },
        onHover: (event: any, chartElement) => {
          event.native.target.style.cursor = chartElement[0]
            ? 'pointer'
            : 'default';
        },
      },
    });
  }

  createLineChart() {
    const context = this.lineChartCanvas.nativeElement.getContext('2d');
    const labels = this.tiposDeGastos.map((gasto) => gasto.name); // Extracting names for the x-axis labels

    // Create datasets for each user
    const datasets = this.users.map((user) => {
      return {
        label: user.name,
        data: user.gastos, // The data array for each user's expenses
        borderColor: this.getRandomColor(), // A function to get a unique color for each user's line
        fill: false,
        tension: 0.1, // Makes the line chart curved
      };
    });

    new Chart(context, {
      type: 'line',
      data: {
        labels: labels,
        datasets: datasets,
      },
      options: {
        scales: {
          y: {
            beginAtZero: true,
          },
        },
        plugins: {
          legend: {
            display: true,
          },
        },
      },
    });
  }

  getBadgeColor(estatus: string) {
    switch (estatus) {
      case 'P':
        return 'primary';
      case 'RA':
        return 'warning';
      case 'A':
        return 'success';
      case 'R':
        return 'danger';
      default:
        return 'primary';
    }
  }
  changeTabs($event): void {
    this.activeTab = $event.detail.value;
    this.segment = this.activeTab;
    //  console.log('event', $event)
    this.cargarGastos(this.segment);
  }
  // Helper function to get random color
  getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  }
  async loadData() {
    // Step 1: Fetch the tiposGastos
    let tiposGastos = await this.tiposGastosSerivce.getgastosToPromise();

    // Step 2: Clear the existing arrays
    this.tiposDeGastos = [];
    this.users = [];

    // Step 3: Populate the tiposDeGastos array
    this.tiposDeGastos = tiposGastos.map((tipo) => {
      return {
        id: tipo.tipo,
        name: tipo.descripcion,
        color: this.getRandomColor(), // Assuming you have a function to get random colors
        monto: 0, // Initialize with zero, will calculate later
        currency: this.gastosSinanticipoService.moneda, // Assuming currency is always EUR
      };
    });

    // Step 4: Loop through gastosSinanticipoService.gastos
    for (let gasto of this.gastosSinanticipoService.gastos) {
      const userIndex = this.users.findIndex((u) => u.name === gasto.usuario);
      if (userIndex === -1) {
        console.log('this.tipo', this.tiposDeGastos);
        console.log('gasto', gasto);
        // User does not exist, create a new entry
        this.users.push({
          name: gasto.usuario,
          gastos: this.tiposDeGastos.map((tipo) =>
            tipo.id === gasto.iD_TIPO_GASTO ? gasto.monto : 0
          ),
        });
      } else {
        // User exists, update the gastos array
        this.users[userIndex].gastos = this.users[userIndex].gastos.map(
          (monto, index) => {
            return this.tiposDeGastos[index].id === gasto.iD_TIPO_GASTO
              ? monto + gasto.monto
              : monto;
          }
        );
      }
    }

    // Calculate total monto for each tipoDeGasto
    this.tiposDeGastos.forEach((tipo) => {
      tipo.monto = this.users.reduce((total, user) => {
        const index = this.tiposDeGastos.findIndex((t) => t.id === tipo.id);
        return total + user.gastos[index];
      }, 0);
    });

    this.createDoughnutChart();
    this.createLineChart();
  }

  guardarLiquidacion() {
    if (this.estatus == 'RA') return this.notificarAprobador();
    this.liquidacion.estatus = this.estatus;
    this.procederLiquidacion();
  }

  procederLiquidacion() {
    this.liquidacion.estatus = this.estatus;
    this.alertasService.presentaLoading('Guardando Liquidacion...');
    if (this.gastosSinanticipoService.liquidacionAnticipo) {
      this.liquidacionesSinAnticipoService
        .syncPutLiquidacionSinAnticipoToPromise(this.liquidacion)
        .then(
          async (resp) => {
            await this.alertasService.loadingDissmiss();
            this.router.navigate(['/inicio/gastos-sin-anticipo']);
            this.alertasService.message(
              'Control de Viáticos',
              'Liquidacion Actualizada Correctamente'
            );
          },
          async (error) => {
            await this.alertasService.loadingDissmiss();
            this.alertasService.message(
              'Control de Viáticos',
              'Lo sentimos ha ocurrido un error al guardar la liquidacion'
            );
          }
        );
    } else {
      this.liquidacion.fechA_INICIAL = new Date(
        this.gastosSinanticipoService.fechaInicioMes
      );
      this.liquidacion.fechA_FINAL = new Date(
        this.gastosSinanticipoService.fechaFinMes
      );
      this.liquidacion.monto = this.utilizado;
      this.liquidacion.lineas = this.usuarios.length;
      this.liquidacion.coD_COMPANIA =
        this.gastosSinanticipoService.compania.descripcion;
      this.liquidacion.moneda = this.gastosSinanticipoService.moneda;
      this.liquidacion.fecha = new Date();
      this.liquidacion.ultimA_FECHA_MODIFICACION = new Date();
      this.liquidacion.creadO_POR = this.usuariosService.usuario.usuario;
      this.liquidacion.modificadO_POR = this.usuariosService.usuario.usuario;
      this.liquidacionesSinAnticipoService
        .syncPostLiquidacionSinAnticipoToPromise(this.liquidacion)
        .then(
          (resp: any) => {
            this.usuarios.forEach((usuario, index) => {
              usuario.gastos.forEach(async (gasto) => {
                gasto.iD_LINEA_LIQUIDACION = resp.id;
                await this.gastosSinanticipoService.syncPutGastoSinAnticipoToPromise(
                  gasto
                );
              });
              if (index == this.usuarios.length - 1) {
                this.alertasService.loadingDissmiss();
                this.router.navigate(['/inicio/gastos-sin-anticipo']);
                this.alertasService.message(
                  'Control de Viáticos',
                  'Liquidacion Guardada Correctamente'
                );
              }
            });
          },
          async (error) => {
            await this.alertasService.loadingDissmiss();
            this.alertasService.message(
              'Control de Viáticos',
              'Lo sentimos ha ocurrido un error al guardar la liquidacion'
            );
          }
        );
    }
  }

  async notificarAprobador() {
    const alert = await this.alertCtrl.create({
      header: 'Requiere Aprobación',
      message: 'Esta acción notificara a los aprobadores',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {},
        },
        {
          text: 'Continuar',
          role: 'confirm',
          handler: () => {
            if (this.aprobadores.length == 0)
              return this.alertasService.message(
                'Control de Viáticos',
                'No hay aprobadores configurados'
              );
            this.notificarAprobadores();
            this.procederLiquidacion();
          },
        },
      ],
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
  }

  regresar() {
    this.router.navigate(['/inicio/gastos-sin-anticipo']);
  }

  ionViewWillEnter() {
    this.datosIniciales();
  }

  async datosIniciales() {
    this.aprobadoresService.syncGetAprobadoresToPromise().then((resp) => {
      this.aprobadores = resp;
      let i = this.aprobadores.findIndex(
        (e) => e.usuario == this.usuariosService.usuario.usuario
      );
      if (i >= 0) this.aprobador = true;

      if (this.gastosSinanticipoService.liquidacionAnticipo) {
        this.liquidacion = this.gastosSinanticipoService.liquidacionAnticipo;
        this.estatus = this.liquidacion.estatus;
        this.identificador =
          (this.gastosSinanticipoService.filtro.compania
            ? this.gastosSinanticipoService.filtro.valor1
            : this.gastosSinanticipoService.fechaInicioMes) +
          (this.gastosSinanticipoService.filtro.compania
            ? this.gastosSinanticipoService.filtro.valor2
            : this.gastosSinanticipoService.fechaFinMes);
        this.cargarGastos(this.segment);
      } else {
        this.liquidacion = {
          id: null,
          creadO_POR: this.usuariosService.usuario.usuario,
          modificadO_POR: null,
          aprobadO_POR: null,
          rechazadO_POR: null,
          estatus: 'P',
          coD_COMPANIA: this.gastosSinanticipoService.compania.descripcion,
          fecha: new Date(),
          fechA_INICIAL: new Date(this.gastosSinanticipoService.fechaInicioMes),
          fechA_FINAL: new Date(this.gastosSinanticipoService.fechaFinMes),
          asiento: null,
          asientO_CIERRE: null,
          detalle: 'Liquidacion Gastos Sin anticipo',
          moneda: this.gastosSinanticipoService.moneda,
          monto: this.utilizado,
          observaciones: '',
          lineas: this.usuarios.length,
          ultimA_FECHA_MODIFICACION: new Date(),
        };
        this.estatus = this.liquidacion.estatus;
        this.identificador =
          (this.gastosSinanticipoService.filtro.compania
            ? this.gastosSinanticipoService.filtro.valor1
            : this.gastosSinanticipoService.fechaInicioMes) +
          (this.gastosSinanticipoService.filtro.compania
            ? this.gastosSinanticipoService.filtro.valor2
            : this.gastosSinanticipoService.fechaFinMes);
        this.cargarGastos(this.segment);
      }
    });
  }

  async lineaGastos(usuario: usuariosGastos) {
    this.isOpen = true;
    const modal = await this.modalCtrl.create({
      component: LineaGastosSinAnticipoPage,
      cssClass: 'ui-modal',
      mode: 'ios',
      componentProps: {
        gastosSinAnticipo: usuario,
      },
    });
    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      this.cargarGastos(this.segment);
      if (data != undefined) {
      }
    }
  }

  cargarGastos(estado) {
    this.utilizado = 0;
    this.gastos = [];
    this.usuarios = [];
    this.p = 0;
    this.ra = 0;
    this.a = 0;
    this.r = 0;

    this.gastosSinanticipoService.gastos.forEach((gasto, index) => {
      if (gasto.moneda == this.gastosSinanticipoService.moneda) {
        this.utilizado += gasto.monto;
        switch (gasto.estatus) {
          case 'P':
            this.p += 1;
            break;
          case 'RA':
            this.ra += 1;
            break;
          case 'A':
            this.a += 1;
            break;
          case 'R':
            this.r += 1;
            break;
        }

        if (gasto.estatus == estado) {
          let gastoUsuario = {
            usuario: gasto.usuario,
            pendientes: 0,
            monto: gasto.monto,
            gastos: [gasto],
            estatus: gasto.estatus, // Agrega esta línea
          };

          let i = this.usuarios.findIndex((e) => e.usuario == gasto.usuario);
          if (i < 0) {
            if (
              gasto.estatus == 'P' ||
              gasto.estatus == 'RA' ||
              gasto.estatus == 'R'
            ) {
              gastoUsuario.pendientes = 1;
            }
            this.usuarios.push(gastoUsuario);
          }

          if (i >= 0) {
            if (
              gasto.estatus == 'P' ||
              gasto.estatus == 'RA' ||
              gasto.estatus == 'R'
            ) {
              this.usuarios[i].pendientes += 1;
            }
            this.usuarios[i].monto += gasto.monto;
            this.usuarios[i].gastos.push(gasto);

            // Actualiza el estatus del usuario
            if (gasto.estatus == 'R') {
              this.usuarios[i].estatus = 'R'; // Si al menos uno es rechazado, todos son rechazados
            } else if (
              this.usuarios[i].estatus != 'R' &&
              gasto.estatus == 'P'
            ) {
              this.usuarios[i].estatus = 'P'; // Si al menos uno es pendiente y ninguno es rechazado, todos son pendientes
            } else if (
              this.usuarios[i].estatus != 'R' &&
              this.usuarios[i].estatus != 'P' &&
              gasto.estatus == 'A'
            ) {
              this.usuarios[i].estatus = 'A'; // Si todos son aprobados y ninguno es rechazado o pendiente, todos son aprobados
            }
          }
        }
      }

      if (this.gastosSinanticipoService.gastos.length - 1 == index) {
        this.data = this.usuarios;
        this.temp = [...this.usuarios];
        this.cd.detectChanges();
      }
    });
  }

  async liquidacionAnticipo() {
    if (this.liquidacion.estatus != 'A' && this.liquidacion.estatus != 'F') {
      return this.alertasService.message(
        'Control de Viáticos',
        'Lo sentimos, el anticipo debe de estar aprobado para continuar!.'
      );
    }
    return this.router.navigate(['/inicio/liquidacion-sin-anticipo']);
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  async createTxtFileFromArray() {
    let array = [];
    let promises = this.totalLineas.map(async (linea) => {
      let usuario = await this.usuariosService.getUsuarioToPromise(
        linea.usuario
      );
      let data = `..,${usuario[0].nombre}  ${usuario[0].apellido},..,${
        linea.monto
      },PAGO DE VIATICOS DEL ..).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} AL  ${new Date().toLocaleDateString(
        'es-ES',
        { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
      )},CODIGO 150`;
      array.push(data);
    });
  }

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

  async calendario(identificador: string) {
    let nuevaFecha = null;
    switch (identificador) {
      case 'fechaInicial':
        nuevaFecha = new Date(this.liquidacion.fechA_INICIAL).toISOString();

        break;
      case 'fechaFinal':
        nuevaFecha = new Date(this.liquidacion.fechA_FINAL).toISOString();
        break;
    }
    const popover = await this.popOverCtrl.create({
      component: CalendarioPopoverPage,
      cssClass: 'my-custom-class',
      translucent: true,
      componentProps: {
        fecha: nuevaFecha,
      },
    });

    await popover.present();
    const { data } = await popover.onDidDismiss();

    if (data != undefined) {
      this.formatoFecha = data.fecha;

      switch (identificador) {
        case 'fechaInicial':
          this.liquidacion.fechA_INICIAL = new Date(
            this.formatoFecha
          ).toISOString();
          break;
        case 'fechaFinal':
          this.liquidacion.fechA_FINAL = new Date(
            this.formatoFecha
          ).toISOString();
          break;
      }
    }
  }

  async notificarAprobadores() {
    this.aprobadores =
      await this.aprobadoresService.syncGetAprobadoresToPromise();
    this.aprobadores.forEach(async (aprobador, index) => {
      let notificacion: Notificaciones = {
        id: 0,
        remitente: this.usuariosService.usuario.usuario,
        usuario: aprobador.usuario,
        canal: 'web',
        tipo: 'N', // Registro Anticipo
        referencia: 'Liquidacion Gastos Sin Anticipo',
        estatus: 'P',
        fecha: new Date(),
        fechaLimite: new Date(),
        titulo: `Se requiere de su aprobacion para la liquidacion de gastos sin anticipo`,
        descripcion: `Se require de su aprobacion para la liquidacion de gastos sin anticipo`,
      };

      let usuarios = await this.usuariosService.syncGetUsuariosToPromise();
      let i = usuarios.findIndex((e) => e.usuario == aprobador.usuario);
      if (i >= 0) {
        await this.notificacionesService.syncPostNotificacionToPromise(
          notificacion
        );

        let usuario = usuarios[i];
        let email = {
          toEmail: usuario.correo,
          file: null,
          subject: 'Aprobacion Gastos Sin Anticipo',
          body: `

    <ul>
    <li>
    Se require de su aprobacion para la liquidacion de gastos sin anticipos..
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
        this.alertasService.loadingDissmiss();
      }
    });
  }
}
