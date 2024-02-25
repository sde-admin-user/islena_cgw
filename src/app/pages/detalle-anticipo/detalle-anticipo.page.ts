import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { LineaAnticipo } from 'src/app/models/adelantoViaticos';
import { AdelantoViaticosService } from 'src/app/services/adelanto-viaticos.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { GastosService } from 'src/app/services/gastos.service';
import { LineasAnticiposService } from 'src/app/services/lineas-anticipos.service';
import { LineaGastosPage } from '../linea-gastos/linea-gastos.page';
import { CorreoService } from 'src/app/services/correo.service';
import { LiquidacionAnticipoPage } from '../liquidacion-anticipo/liquidacion-anticipo.page';
import { ProcesoContableService } from 'src/app/services/proceso-contable.service';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { GraficosService } from 'src/app/services/graficos.service';
import { EstadisticasPage } from '../estadisticas/estadisticas.page';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { vistaGastos } from 'src/app/models/gastosView';
import { saveAs } from 'file-saver';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CompaniasService } from 'src/app/services/companias.service';
import { Router } from '@angular/router';
import { AprobadoresService } from 'src/app/services/aprobadores.service';
import { Notificaciones } from 'src/app/models/notificaciones';
import { Usuarios } from 'src/app/models/usuarios';

import Chart from 'chart.js/auto';
interface reservaciones {
  Fecha: Date;
  Reservacion_Externa: boolean;
}
interface filtros {
  nombre: any;
  filtro: any;
}

@Component({
  selector: 'app-detalle-anticipo',
  templateUrl: './detalle-anticipo.page.html',
  styleUrls: ['./detalle-anticipo.page.scss'],
})
export class DetalleAnticipoPage implements OnInit {
  @ViewChild('reservationDoughnutCanvas', { static: false })
  reservationDoughnutCanvas: ElementRef<HTMLCanvasElement>;
  @ViewChild('profitDoughnutCanvas', { static: false })
  profitDoughnutCanvas: ElementRef<HTMLCanvasElement>;
  @ViewChild('reservationBarCanvas', { static: false })
  reservationBarCanvas: ElementRef<HTMLCanvasElement>;

  @ViewChild('doughnutChartCanvas', { static: false })
  doughnutChartCanvas: ElementRef<HTMLCanvasElement>;

  @ViewChild('lineChartCanvas') lineChartCanvas: ElementRef;

  doughnutChart: any;
  reservationDoughnutChart: any;
  profitDoughnutChart: any;
  reservationBarChart: any;

  aprobador = false;
  aprobadores: any = [];
  usuarios: Usuarios[] = [];
  isOpen: boolean = false;
  lineas: LineaAnticipo[] = [];
  totalLineas: LineaAnticipo[] = [];
  lineasPendientes = 0;
  gastos = [];
  img = null;
  file: any = null;
  p = 0;
  ra = 0;
  a = 0;
  r = 0;
  segment = 'P';
  data = [];
  rows = [];
  temp = [];
  pageSize = 3;
  currentPage = 1;
  filtro: filtros = { nombre: 'Usuario', filtro: 'usuario' };
  firstDataLoad = false;
  cuentaAnticipo = null;
  cuentaBancostilizar = null;
  usuarioAprobador: Boolean = false;
  estatus = null;
  tiposDeGastos = [
    {
      id: 1,
      name: 'Alquiler',
      color: 'rgb(255, 99, 132)',
      monto: 1200,
      currency: 'EUR',
    },
    {
      id: 2,
      name: 'Servicios',
      color: 'rgb(54, 162, 235)',
      monto: 1500,
      currency: 'EUR',
    },
    {
      id: 3,
      name: 'Salarios',
      color: 'rgb(255, 205, 86)',
      monto: 800,
      currency: 'EUR',
    },
    {
      id: 4,
      name: 'Marketing',
      color: 'rgb(75, 192, 192)',
      monto: 400,
      currency: 'EUR',
    },
    {
      id: 5,
      name: 'Viajes',
      color: 'rgb(153, 102, 255)',
      monto: 1800,
      currency: 'EUR',
    },
    {
      id: 6,
      name: 'Materiales',
      color: 'rgb(255, 159, 64)',
      monto: 500,
      currency: 'EUR',
    },
    {
      id: 7,
      name: 'Mantenimiento',
      color: 'rgb(201, 203, 207)',
      monto: 700,
      currency: 'EUR',
    },
    {
      id: 8,
      name: 'Equipamiento',
      color: 'rgb(117, 125, 232)',
      monto: 600,
      currency: 'EUR',
    },
    {
      id: 9,
      name: 'Tecnología',
      color: 'rgb(72, 201, 176)',
      monto: 1000,
      currency: 'EUR',
    },
    {
      id: 10,
      name: 'Otros',
      color: 'rgb(255, 99, 71)',
      monto: 300,
      currency: 'EUR',
    },
  ];
  // new
  users = [
    {
      name: 'User 1',
      gastos: [1000, 1400, 600, 300, 1600, 400, 600, 500, 900, 200],
    },
    {
      name: 'User 2',
      gastos: [1100, 1300, 700, 400, 1700, 500, 700, 600, 1000, 300],
    },
    // ... more users if needed
  ];
  selectedSegment: string = 'p';
  activeTab: string = 'p';
  public reservation_bar_chart: any;
  public reservation_doughnut_chart: any;
  public profit_doughnut_chart: any;
  public lang = localStorage.getItem('idioma') === 'Es' ? 'es-Es' : 'en-Us';
  public mesAnoActual = new Date().toLocaleString(this.lang, {
    month: 'long',
    year: 'numeric',
  });

  public currentMonthReservations = [];
  public currentYearReservations = [
    {
      Fecha: new Date(),
      Reservacion_Externa: false,
    },
    {
      Fecha: new Date(),
      Reservacion_Externa: true,
    },
    {
      Fecha: new Date(),
      Reservacion_Externa: false,
    },
    {
      Fecha: new Date(),
      Reservacion_Externa: true,
    },
    {
      Fecha: new Date(),
      Reservacion_Externa: false,
    },
    {
      Fecha: new Date(),
      Reservacion_Externa: true,
    },
  ];
  currentMonthRegularReservations: number = 10; // Default value for regular reservations
  currentMonthFutplayReservations: number = 5; // Default value for futplay reservations
  currentMonthRegularProfit: number = 20000; // Default profit for regular reservations
  currentMonthFutplayProfit: number = 15000; // Default profit for futplay reservations

  constructor(
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public adelantosService: AdelantoViaticosService,
    public linaAnticiposService: LineasAnticiposService,
    public gtastosService: GastosService,
    public correosService: CorreoService,
    public procesoContableService: ProcesoContableService,
    public notificacionesService: NotificacionesService,
    public graficosService: GraficosService,
    public tiposGastosSerivce: TiposGastosService,
    public usuariosService: UsuariosService,
    public companiasService: CompaniasService,
    public adelantoViaticosService: AdelantoViaticosService,
    public router: Router,
    public aprobadoresService: AprobadoresService
  ) {}

  // mew

  createChart() {
    // this.currentYearReservations = []
    this.currentMonthRegularReservations = 0;
    this.currentMonthFutplayReservations = 0;
    this.currentMonthRegularProfit = 0;
    this.currentMonthFutplayProfit = 0;

    let totalRegularReservations = this.currentMonthReservations.length;
    let futplayTotalProfit = this.currentMonthFutplayProfit;
    let profit = futplayTotalProfit + this.currentMonthRegularProfit;

    let futplayReservations = new Array(12).fill(0);
    let regularReservations = new Array(12).fill(0);

    this.currentYearReservations.forEach((reservation: reservaciones) => {
      let reservationDate = new Date(reservation.Fecha);
      let reservationMonth = reservationDate.getMonth();

      if (reservation.Reservacion_Externa) {
        regularReservations[reservationMonth]++;
        console.log(reservationMonth);
      } else {
        futplayReservations[reservationMonth]++;
      }
    });
    if (this.reservation_bar_chart) {
      this.reservation_bar_chart.destroy();
    }

    this.reservation_bar_chart = new Chart('reservation-bar-chart', {
      type: 'bar', //this denotes tha type of chart

      data: {
        // values on X-Axis
        labels: [
          'JAN',
          'FEB',
          'MAR',
          'APR',
          'MAY',
          'JUN',
          'JUL',
          'AUG',
          'SEP',
          'OCT',
          'NOV',
          'DEC',
        ],
        datasets: [
          {
            label: 'FUTPLAY_RESERVATIONS',
            data: futplayReservations,
            backgroundColor: '#FC14FF',
          },
          {
            label: 'REGULAR_RESERVATIONS',
            data: regularReservations,
            backgroundColor: '#C8C8C8',
          },
        ],
      },
      options: {
        aspectRatio: 2.5,
        responsive: true,
      },
    });

    if (this.reservation_doughnut_chart) {
      this.reservation_doughnut_chart.destroy();
    }

    this.reservation_doughnut_chart = new Chart('reservation-doughnut-chart', {
      type: 'doughnut', //this denotes tha type of chart

      data: {
        // values on X-Axis
        datasets: [
          {
            data: [
              this.currentMonthRegularReservations,
              this.currentMonthFutplayReservations,
            ],
            backgroundColor: ['#C8C8C8', '#AA1FFF'],
          },
        ],
      },
      options: {
        aspectRatio: 1,
        cutout: '80%',
        responsive: true,
      },
      plugins: [
        {
          id: 'text',
          beforeDraw: function (chart, a, b) {
            var width = chart.width,
              height = chart.height,
              ctx = chart.ctx;

            ctx.restore();
            var fontSize = (height / 100).toFixed(2);
            ctx.font = 'bold ' + fontSize + 'em Roboto, sans-serif';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#3A1176';

            var text = String(totalRegularReservations),
              textX = Math.round((width - ctx.measureText(text).width) / 2),
              textY = height / 2;

            ctx.fillText(text, textX, textY);
            ctx.save();
          },
        },
      ],
    });

    if (this.profit_doughnut_chart) {
      this.profit_doughnut_chart.destroy();
    }

    this.profit_doughnut_chart = new Chart('profit-doughnut-chart', {
      type: 'doughnut', //this denotes tha type of chart
      data: {
        // values on X-Axis
        datasets: [
          {
            data: [this.currentMonthRegularProfit],
            backgroundColor: ['#C8C8C8', '#AA1FFF'],
          },
        ],
      },
      options: {
        aspectRatio: 1,
        cutout: '80%',
        responsive: true,
      },
      plugins: [
        {
          id: 'text',
          beforeDraw: function (chart, a, b) {
            var width = chart.width,
              height = chart.height,
              ctx = chart.ctx;

            ctx.restore();
            var fontSize = (height / 100).toFixed(2);
            ctx.font = 'bold ' + fontSize + 'em Roboto';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#3A1176';

            var text = String(profit),
              textX = Math.round((width - ctx.measureText(text).width) / 2),
              textY = height / 2;

            ctx.fillText(text, textX, textY);
            ctx.save();
          },
        },
      ],
    });
    this.alertasService.loadingDissmiss();
  }
  // new
  async createTxtFileFromArray() {
    this.aprobadores =
      await this.aprobadoresService.syncGetAprobadoresToPromise();
    this.usuarios = await this.usuariosService.syncGetUsuariosToPromise();

    let array = [];
    let promises = this.totalLineas.map(async (linea) => {
      let usuario = await this.usuariosService.getUsuarioToPromise(
        linea.usuario
      );
      let data = `${this.cuentaBancostilizar.cuenta},${usuario[0].nombre}  ${
        usuario[0].apellido
      },${this.cuentaAnticipo.cuenta},${
        linea.monto
      },PAGO DE VIATICOS DEL ${new Date(
        this.adelantosService.adelantoViatico.fechA_INICIAL
      ).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })} AL  ${new Date(
        this.adelantosService.adelantoViatico.fechA_FINAL
      ).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })},CODIGO 150`;
      array.push(data);
    });

    await Promise.all(promises);

    let filename = 'LibroViaticos.txt';
    const blob = new Blob([array.join('\n')], {
      type: 'text/plain;charset=utf-8',
    });
    saveAs(blob, filename);
  }
  segmentChanged(data) {
    this.segment = data;
    //  console.log('event', $event)
    this.cargarGastos(data);
    //this.linaAnticiposService.s
  }
  async lineaGastos(linea: LineaAnticipo) {
    this.isOpen = true;

    const modal = await this.modalCtrl.create({
      component: LineaGastosPage,
      cssClass: 'medium-modal',
      mode: 'ios',
      componentProps: {
        linea,
      },
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data != undefined) {
      }

      this.cargarGastos(this.segment);
    }
  }

  async actualizarEstadoAnticipo() {
    if (this.adelantosService.adelantoViatico.estatus == 'RA') {
      return this.notificarAprobadores();
    } else {
      this.alertasService.presentaLoading(
        'Actualizando estado del anticipo...'
      );
      await this.adelantosService
        .syncPuttAdelantoViaticosToPromise(
          this.adelantosService.adelantoViatico
        )
        .then(
          async (resp) => {
            await this.alertasService.loadingDissmiss();
            this.alertasService.message(
              'D1',
              'Anticipo actualizado con exito!..'
            );
          },
          async (err) => {
            await this.alertasService.loadingDissmiss();
          }
        );
    }
  }

  estadoAnticipo($event) {
    console.log('event', $event);
  }
  async ngOnInit() {
    let cuentasBancos = await this.companiasService.syncGetCompaniaCuentaBancos(
      this.adelantosService.adelantoViatico.coD_COMPANIA
    );
    this.cuentaAnticipo = cuentasBancos.find((e) => e.moneda == 'NA');
    let cuentaBancosLocal = cuentasBancos.find((e) => e.moneda == 'L');
    let cuentaBancosDolares = cuentasBancos.find((e) => e.moneda == 'D');
    this.cuentaBancostilizar =
      this.adelantosService.adelantoViatico.moneda == '$'
        ? cuentaBancosDolares
        : cuentaBancosLocal;

    this.aprobadores =
      await this.aprobadoresService.syncGetAprobadoresToPromise();
    this.usuarios = await this.usuariosService.syncGetUsuariosToPromise();
    this.usuarioAprobador =
      this.aprobadores.findIndex(
        (e) => e.usuario == this.usuariosService.usuario.usuario
      ) >= 0
        ? true
        : false;
    this.estatus = this.adelantosService.adelantoViatico.estatus;

    //alert(this.segment)
    //this.cargarGastos(this.segment)
  }
  ngAfterViewInit() {
    //  this.createReservationDoughnutChart();
    // this.createProfitDoughnutChart();
    //  this.createReservationBarChart();
    this.createDoughnutChart();
    this.createLineChart();
  }
  createDoughnutChart() {
    const context = this.doughnutChartCanvas.nativeElement.getContext('2d');
    this.doughnutChart = new Chart(context, {
      type: 'doughnut',
      data: {
        labels: [
          'Alquiler',
          'Servicios',
          'Salarios',
          'Marketing',
          'Viajes',
          'Materiales',
          'Mantenimiento',
          'Equipamiento',
          'Tecnología',
          'Otros',
        ],
        datasets: [
          {
            label: 'Tipos de Gastos',
            data: [1200, 1500, 800, 400, 1800, 500, 700, 600, 1000, 300],
            backgroundColor: [
              'rgb(255, 99, 132)',
              'rgb(54, 162, 235)',
              'rgb(255, 205, 86)',
              'rgb(75, 192, 192)',
              'rgb(153, 102, 255)',
              'rgb(255, 159, 64)',
              'rgb(201, 203, 207)',
              'rgb(117, 125, 232)',
              'rgb(72, 201, 176)',
              'rgb(255, 99, 71)',
            ],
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
        borderColor: this.getRandomColor(user.name), // A function to get a unique color for each user's line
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

  // Helper function to generate colors based on user name
  // This is a simple hash function to get consistency in color for each user
  getRandomColor(userName) {
    let hash = 0;
    for (let i = 0; i < userName.length; i++) {
      hash = userName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const color = (hash & 0x00ffffff).toString(16).toUpperCase();
    return '#' + '00000'.substring(0, 6 - color.length) + color;
  }

  createReservationDoughnutChart() {
    let totalRegularReservations = this.currentMonthRegularReservations;
    let totalFutplayReservations = this.currentMonthFutplayReservations;

    const context =
      this.reservationDoughnutCanvas.nativeElement.getContext('2d');
    this.reservationDoughnutChart = new Chart(context, {
      type: 'doughnut',
      data: {
        datasets: [
          {
            data: [totalRegularReservations, totalFutplayReservations],
            backgroundColor: ['#C8C8C8', '#AA1FFF'],
          },
        ],
      },
      options: {
        aspectRatio: 1,
        cutout: '80%',
        responsive: true,
      },
      plugins: [
        {
          id: 'text',
          beforeDraw: function (chart) {
            var width = chart.width,
              height = chart.height,
              ctx = chart.ctx;

            ctx.restore();
            var fontSize = (height / 100).toFixed(2);
            ctx.font = 'bold ' + fontSize + 'em Roboto, sans-serif';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#3A1176';

            var text = String(totalRegularReservations),
              textX = Math.round((width - ctx.measureText(text).width) / 2),
              textY = height / 2;

            ctx.fillText(text, textX, textY);
            ctx.save();
          },
        },
      ],
    });
  }

  createReservationBarChart() {
    // Sample data for regular and futplay reservations across months
    let regularReservations = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
    let futplayReservations = [
      10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120,
    ];

    const context = this.reservationBarCanvas.nativeElement.getContext('2d');
    this.reservationBarChart = new Chart(context, {
      type: 'bar',
      data: {
        labels: [
          'JAN',
          'FEB',
          'MAR',
          'APR',
          'MAY',
          'JUN',
          'JUL',
          'AUG',
          'SEP',
          'OCT',
          'NOV',
          'DEC',
        ],
        datasets: [
          {
            label: 'REGULAR_RESERVATIONS',
            data: regularReservations,
            backgroundColor: '#C8C8C8',
          },
          {
            label: 'FUTPLAY_RESERVATIONS',
            data: futplayReservations,
            backgroundColor: '#FC14FF',
          },
        ],
      },
      options: {
        aspectRatio: 2.5,
        responsive: true,
      },
    });
  }
  createProfitDoughnutChart() {
    let profit =
      this.currentMonthRegularProfit + this.currentMonthFutplayProfit;

    const context = this.profitDoughnutCanvas.nativeElement.getContext('2d');
    this.profitDoughnutChart = new Chart(context, {
      type: 'doughnut',
      data: {
        datasets: [
          {
            data: [
              this.currentMonthRegularProfit,
              this.currentMonthFutplayProfit,
            ],
            backgroundColor: ['#C8C8C8', '#AA1FFF'],
          },
        ],
      },
      options: {
        aspectRatio: 1,
        cutout: '80%',
        responsive: true,
      },
      plugins: [
        {
          id: 'text',
          beforeDraw: function (chart) {
            var width = chart.width,
              height = chart.height,
              ctx = chart.ctx;

            ctx.restore();
            var fontSize = (height / 100).toFixed(2);
            ctx.font = 'bold ' + fontSize + 'em Roboto';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#3A1176';

            var text = String(profit),
              textX = Math.round((width - ctx.measureText(text).width) / 2),
              textY = height / 2;

            ctx.fillText(text, textX, textY);
            ctx.save();
          },
        },
      ],
    });
  }

  async cargarGastos(estatus: string) {
    this.graficosService.labels = [];
    this.graficosService.data = [];
    this.alertasService.presentaLoading('Cargando datos...');

    try {
      const resp = await this.tiposGastosSerivce.getgastosToPromise();
      this.tiposGastosSerivce.tiposGastos = resp;

      for (const tipo of resp) {
        this.graficosService.labels.push(tipo.descripcion);
        this.graficosService.data.push(0);
      }

      console.log(this.adelantosService.adelantoViatico, 'adelantooooo');

      let anticipo =
        await this.adelantosService.syncGetAdelantoViaticoIDToPromise(
          this.adelantosService.adelantoViatico.id
        );
      this.adelantosService.adelantoViatico = anticipo[0];

      console.log(
        'this.adelantosService.adelantoViatico',
        this.adelantosService.adelantoViatico
      );

      this.p = 0;
      this.ra = 0;
      this.a = 0;
      this.r = 0;

      this.totalLineas =
        await this.linaAnticiposService.syncGetLineasAnriciposToPromise(
          this.adelantosService.adelantoViatico.id
        );
      this.lineasPendientes = this.totalLineas.filter(
        (e) => e.estatus == 'P'
      ).length;

      this.totalLineas.forEach(async (gasto: LineaAnticipo, index) => {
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
      });

      if (!this.firstDataLoad) {
        this.firstDataLoad = true;
        this.segment = this.p > 0 ? 'P' : this.ra > 0 ? 'RA' : 'A';
      }

      this.linaAnticiposService
        .syncGetLineasAnticipoEstatusToPromise(
          this.adelantosService.adelantoViatico.id,
          this.segment
        )
        .then(async (lineas) => {
          this.lineas = lineas;
          this.data = this.lineas;
          this.temp = [...this.data];
          this.gastos = await this.adelantosService.syncGetGastosAnticipo(
            this.adelantosService.adelantoViatico.id
          );

          if (this.gastos.length === 0) {
            await this.alertasService.loadingDissmiss();
            this.graficosService.cargarGRaficos();
          }

          for (const gasto of this.gastos) {
            console.log('gasto', gasto);
            let indexG = this.tiposGastosSerivce.tiposGastos.findIndex(
              (e) => e.tipo == gasto.tipO_GASTO
            );

            if (indexG >= 0) {
              let i = this.graficosService.labels.findIndex(
                (e) =>
                  e == this.tiposGastosSerivce.tiposGastos[indexG].descripcion
              );

              if (i >= 0) {
                this.graficosService.data[i] += 1;
              }
            }
          }

          // Remove labels with no values
          this.graficosService.labels = this.graficosService.labels.filter(
            (label, index) => {
              return this.graficosService.data[index] > 0;
            }
          );

          // Remove corresponding values for labels with no values
          this.graficosService.data = this.graficosService.data.filter(
            (value) => value > 0
          );

          await this.alertasService.loadingDissmiss();
          this.graficosService.cargarGRaficos();
        });
    } catch (error) {
      console.error('Error loading data:', error);
      // Handle error as needed
      await this.alertasService.loadingDissmiss();
    }
  }

  async notificarAprobadores() {
    this.aprobadores =
      await this.aprobadoresService.syncGetAprobadoresToPromise();
    this.usuarios = await this.usuariosService.syncGetUsuariosToPromise();
    if (this.aprobadores.length == 0)
      return this.alertasService.message(
        'D1',
        'Lo sentimos, no se pude notiticar a los aprobadores, no hay aprobadores configurados.'
      );
    this.alertasService.presentaLoading('Notificando Aprobadores...');
    this.alertasService.presentaLoading('Actualizando estado del anticipo...');
    await this.adelantosService
      .syncPuttAdelantoViaticosToPromise(this.adelantosService.adelantoViatico)
      .then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();
          this.aprobadores.forEach(async (aprobador, index) => {
            let notificacion: Notificaciones = {
              id: 0,
              remitente: this.usuariosService.usuario.usuario,
              usuario: aprobador.usuario,
              canal: 'web',
              tipo: 'N', // Registro Anticipo
              referencia: 'Aprobacion de Anticipos',
              estatus: 'P',
              fecha: new Date(),
              fechaLimite: new Date(),
              titulo: `Se require de su aprobacion para la solicitud de anticipos`,
              descripcion: `Se require de su aprobacion para la solicitud de anticipos`,
            };

            console.log('usuario', aprobador.usuario);
            console.log('this.usuarios', this.usuarios);

            let i = this.usuarios.findIndex(
              (e) => e.usuario == aprobador.usuario
            );
            console.log(i, 'i');
            console.log(this.usuarios[i], 'usuario');
            if (i >= 0) {
              await this.notificacionesService.syncPostNotificacionToPromise(
                notificacion
              );

              let usuario = this.usuarios[i];
              let email = {
                toEmail: usuario.correo,
                file: null,
                subject: 'Aprobacion de Anticipos',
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
              this.alertasService.loadingDissmiss();
              this.alertasService.message('D1ONE', 'Aprobadores Notificados!');
            }
          });
        },
        async (err) => {
          await this.alertasService.loadingDissmiss();
        }
      );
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
  cerrarModal() {
    this.modalCtrl.dismiss();
  }

  ionViewWillEnter() {
    //this.cargarGastos(this.segment)
    // if(this.adelantosService.adelantoViatico.estatus == 'F'){this.segment='A';   }else { this.cargarGastos(this.segment)}
  }

  liquidar() {
    this.alertasService.message('D1', 'La opción no se encuentra disponible..');
  }

  borrarImagen() {
    this.file = null;
    this.img = null;
  }

  adjuntarImagen($event) {
    // Get a reference to the file that has just been added to the input
    this.file = $event.target.files[0];
    console.log('file to upload', this.file);
    let reader = new FileReader();
    reader.onload = (event: any) => {
      this.img = event.target.result;
    };
    reader.readAsDataURL($event.target.files[0]); // to trigger onload
  }

  get ordersToDisplay(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  async mostrarEstadisiticas() {
    this.isOpen = true;

    const modal = await this.modalCtrl.create({
      component: EstadisticasPage,
      cssClass: 'medium-modal',
      mode: 'ios',
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data != undefined) {
      }
    }
  }
  regresar() {
    this.router.navigateByUrl('/inicio/control-anticipos');
  }
  async liquidacionAnticipo() {
    if (
      this.totalLineas.length !=
      this.totalLineas.filter((e) => e.estatus == 'A').length
    )
      return this.alertasService.message(
        'D1',
        'Lo sentimos debes de aprobar todas las lineas antes de proceder!..'
      );
    // if(this.adelantosService.adelantoViatico.estatus != 'A' && this.adelantosService.adelantoViatico.estatus != 'F'){
    //   return this.alertasService.message('D1', 'Lo sentimos, el anticipo debe de estar aprobado para continuar!.');
    // }
    this.isOpen = true;

    return this.router.navigate(['/inicio/liquidacion-anticipo']);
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

  changeTabs(tabId: string): void {
    this.activeTab = tabId;
    this.segment = tabId;
    //  console.log('event', $event)
    this.cargarGastos(tabId);
  }
  changeTabs2() {
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');

    tabs.forEach((tab: any) => {
      tab.addEventListener('click', () => {
        const target = document.querySelector(tab.dataset.tab);

        // Remove active classes
        tabs.forEach((t) => t.classList.remove('active'));
        tabContents.forEach((tc) => tc.classList.remove('active'));

        // Add active class to clicked tab and corresponding content
        tab.classList.add('active');
        target.classList.add('active');
      });
    });
  }
}
