import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { MenuController, ModalController } from '@ionic/angular';
import { LineaAnticipo } from 'src/app/models/adelantoViaticos';
import { AdelantoViaticosService } from 'src/app/services/adelanto-viaticos.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { GastosService } from 'src/app/services/gastos.service';
import { LineasAnticiposService } from 'src/app/services/lineas-anticipos.service';
import { LineaGastosPage } from '../linea-gastos/linea-gastos.page';
import { CorreoService } from 'src/app/services/correo.service';
import { ProcesoContableService } from 'src/app/services/proceso-contable.service';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { GraficosService } from 'src/app/services/graficos.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { saveAs } from 'file-saver';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CompaniasService } from 'src/app/services/companias.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AprobadoresService } from 'src/app/services/aprobadores.service';
import { Notificaciones } from 'src/app/models/notificaciones';
import { Usuarios } from 'src/app/models/usuarios';
import Chart from 'chart.js/auto';
import { PdfService } from 'src/app/services/pdf.service';
import { FlujoAnticiposService } from 'src/app/services/flujo-anticipos.service';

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
  @ViewChild('doughnutChartCanvas') doughnutChartCanvas: ElementRef;
  @ViewChild('lineChartCanvas') lineChartCanvas: ElementRef;
  doughnutChart: any;
  aprobador = false;
  aprobadores: any = [];
  usuarios: Usuarios[] = [];
  isOpen: boolean = false;
  lineas: LineaAnticipo[] = [];
  totalLineas: LineaAnticipo[] = [];
  lineasPendientes = 0;
  img = null;
  file: any = null;
  p = 0;
  ra = 0;
  a = 0;
  r = 0;
  segment = 'p';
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
  tiposDeGastos = [];
  // new
  users = [];
  activeTab: string = 'P';
  currentStep = 1;
  flujoStep:any  ={ };
  constructor(
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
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
    public aprobadoresService: AprobadoresService,
    public pdfService: PdfService,
    public route: ActivatedRoute,
    public flujoAprobacionesService:FlujoAnticiposService,
    public menuctrl:MenuController
  ) {}
  steps = [];

  async loadFlujoAprobaciones(){
let flujo =  await this.flujoAprobacionesService.syncGetFlujoAprobacionesProcesoToPromise('LGA');
let flujoAmbos =  await this.flujoAprobacionesService.syncGetFlujoAprobacionesProcesoToPromise('L');
console.log('flujo',flujo);
this.steps = flujo;
if(flujoAmbos.length > 0 ){
  this.steps = this.steps.concat(flujoAmbos);
}
  }

  toggleFlujoMenu(step){
    this.flujoStep = {...step};
    this.menuctrl.toggle('detalle-flujo-aprobacion-menu');
  }
  toggleMenuFlujo(){
  this.menuctrl.toggle('detalle-flujo-aprobacion-menu');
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
    console.log('tiposGastos', tiposGastos);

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
        currency: 'EUR', // Assuming currency is always EUR
      };
    });

    // Step 4: Loop through gastosSinanticipoService.gastos
    for (let gasto of this.adelantoViaticosService.gastos) {
      const userIndex = this.users.findIndex((u) => u.name === gasto.usuario);
      if (userIndex === -1) {
        console.log('gasto', gasto.tipO_GASTO);
        // User does not exist, create a new entry
        this.users.push({
          name: gasto.usuario,
          gastos: this.tiposDeGastos.map((tipo) =>
            tipo.id === gasto.tipO_GASTO ? gasto.monto : 0
          ),
        });
      } else {
        // User exists, update the gastos array
        this.users[userIndex].gastos = this.users[userIndex].gastos.map(
          (monto, index) => {
            return this.tiposDeGastos[index].id === gasto.tipO_GASTO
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
        this.adelantoViaticosService.adelantoViatico.fechA_INICIAL
      ).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })} AL  ${new Date(
        this.adelantoViaticosService.adelantoViatico.fechA_FINAL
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

  async lineaGastos(linea: LineaAnticipo) {
    this.isOpen = true;

    const modal = await this.modalCtrl.create({
      component: LineaGastosPage,
      cssClass: 'ui-modal',
      mode: 'md',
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
    this.alertasService.presentaLoading('Actualizando estado del anticipo...');
    this.adelantoViaticosService.adelantoViatico.estatus = this.estatus;
    await this.adelantoViaticosService
      .syncPuttAdelantoViaticosToPromise(
        this.adelantoViaticosService.adelantoViatico
      )
      .then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();

          if (this.estatus == 'RA') {
            return this.notificarAprobadores();
          } else {
            this.alertasService.message(
              'Control de Viáticos',
              'Anticipo actualizado con exito!..'
            );
          }
        },

        async (err) => {
          await this.alertasService.loadingDissmiss();
        }
      );
  }

  estadoAnticipo($event) {
    console.log('event', $event);
  }
  async ngOnInit() {
    this.route.paramMap.subscribe(async (params) => {
      let id = params.get('id');
      this.adelantoViaticosService
        .syncGetAdelantoViaticoIDToPromise(id)
        .then(async (resp) => {
          this.adelantoViaticosService.adelantoViatico = resp[0];
          this.adelantoViaticosService.adelantoViatico = resp[0];
          this.cargarGastos(this.segment);
          let cuentasBancos =
            await this.companiasService.syncGetCompaniaCuentaBancos(
              this.adelantoViaticosService.adelantoViatico.coD_COMPANIA
            );
          this.cuentaAnticipo = cuentasBancos.find((e) => e.moneda == 'NA');
          let cuentaBancosLocal = cuentasBancos.find((e) => e.moneda == 'L');
          let cuentaBancosDolares = cuentasBancos.find((e) => e.moneda == 'D');
          this.cuentaBancostilizar =
            this.adelantoViaticosService.adelantoViatico.moneda == '$'
              ? cuentaBancosDolares
              : cuentaBancosLocal;
this.loadFlujoAprobaciones();
          this.aprobadores =
            await this.aprobadoresService.syncGetAprobadoresToPromise();
          this.usuarios = await this.usuariosService.syncGetUsuariosToPromise();
          this.usuarioAprobador =
            this.aprobadores.findIndex(
              (e) => e.usuario == this.usuariosService.usuario.usuario
            ) >= 0
              ? true
              : false;
          this.estatus = this.adelantoViaticosService.adelantoViatico.estatus;
        });
    });
  }

  ngAfterViewInit() {}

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
  createLineChar2t() {
    const context = this.lineChartCanvas.nativeElement.getContext('2d');

    // Filter out labels and corresponding data where all amounts are zero or null
    const filteredLabels = [];
    const filteredData = this.tiposDeGastos
      .map((gasto, index) => {
        const amounts = this.users.map((user) => user.gastos[index]);
        if (amounts.some((amount) => amount > 0)) {
          filteredLabels.push(gasto.name);
          return amounts;
        }
        return null;
      })
      .filter((data) => data !== null);

    // Create datasets for each user with the filtered data
    const datasets = this.users.map((user, userIndex) => {
      const userGastos = filteredData.map((amounts) => amounts[userIndex]);
      return {
        label: user.name,
        data: userGastos,
        borderColor: this.getRandomColor(), // A function to get a unique color for each user's line
        fill: false,
        tension: 0.1, // Makes the line chart curved
      };
    });

    new Chart(context, {
      type: 'bar',
      data: {
        labels: filteredLabels,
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

      console.log(this.adelantoViaticosService.adelantoViatico, 'adelantooooo');

      let anticipo =
        await this.adelantoViaticosService.syncGetAdelantoViaticoIDToPromise(
          this.adelantoViaticosService.adelantoViatico.id
        );
      this.adelantoViaticosService.adelantoViatico = anticipo[0];

      console.log(
        'this.adelantoViaticosService.adelantoViatico',
        this.adelantoViaticosService.adelantoViatico
      );

      this.p = 0;
      this.ra = 0;
      this.a = 0;
      this.r = 0;

      this.totalLineas =
        await this.linaAnticiposService.syncGetLineasAnriciposToPromise(
          this.adelantoViaticosService.adelantoViatico.id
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
          this.adelantoViaticosService.adelantoViatico.id,
          this.segment
        )
        .then(async (lineas) => {
          this.lineas = lineas;
          this.data = this.lineas;
          this.temp = [...this.data];
          this.adelantoViaticosService.gastos =
            await this.adelantoViaticosService.syncGetGastosAnticipo(
              this.adelantoViaticosService.adelantoViatico.id
            );

          if (this.adelantoViaticosService.gastos.length === 0) {
            await this.alertasService.loadingDissmiss();
            this.loadData();
          }

          for (const gasto of this.adelantoViaticosService.gastos) {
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
          this.loadData();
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
        'Control de Viáticos',
        'Lo sentimos, no se pude notiticar a los aprobadores, no hay aprobadores configurados.'
      );
    this.alertasService.presentaLoading('Notificando Aprobadores...');
    this.alertasService.presentaLoading('Actualizando estado del anticipo...');
    await this.adelantoViaticosService
      .syncPuttAdelantoViaticosToPromise(
        this.adelantoViaticosService.adelantoViatico
      )
      .then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();
          this.aprobadores.forEach(async (aprobador, index) => {
            let notificacion: Notificaciones = {
              id: 0,
              remitente: this.usuariosService.usuario.usuario,
              usuario: aprobador.usuario,
              canal: 'web',
              tipo: 'N',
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
              this.alertasService.message(
                'Control de Viáticos',
                'Aprobadores Notificados!'
              );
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

  liquidar() {
    this.alertasService.message(
      'Control de Viáticos',
      'La opción no se encuentra disponible..'
    );
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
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
        'Control de Viáticos',
        'Lo sentimos debes de aprobar todas las lineas antes de proceder!..'
      );
    // if(this.adelantoViaticosService.adelantoViatico.estatus != 'A' && this.adelantoViaticosService.adelantoViatico.estatus != 'F'){
    //   return this.alertasService.message('Control de Viáticos', 'Lo sentimos, el anticipo debe de estar aprobado para continuar!.');
    // }
    this.isOpen = true;
localStorage.setItem('adelantoViatico',JSON.stringify(this.adelantoViaticosService.adelantoViatico));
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

  changeTabs($event): void {
    this.activeTab = $event.detail.value;
    this.segment = this.activeTab;
    //  console.log('event', $event)
    this.cargarGastos(this.segment);
  }

  async generarPdf() {
    console.log(this.adelantoViaticosService.gastos, 'gastos');
    console.log(
      this.adelantoViaticosService.adelantoViatico,
      'adelantoViatico'
    );
    let cuentasGastos = await this.companiasService.syncGetCompaniaCuentaGastos(
      this.adelantoViaticosService.adelantoViatico.coD_COMPANIA
    );

    console.log('cuentasGastos', cuentasGastos);
    const pdfData = this.preparePdfData(
      this.adelantoViaticosService.gastos,
      this.adelantoViaticosService.adelantoViatico,
      cuentasGastos
    );
    this.createAndDownloadPdf(pdfData);
  }
  preparePdfData(gastos, adelantoViatico, cuentasGastos) {
    // Prepare gastos data
    const formattedGastos = gastos.map((gasto) => {
      // Find the matching cuenta from cuentasGastos based on the 'gasto' property
      const cuentaGasto =
        cuentasGastos.find((cg) => cg.gasto === gasto.tipO_GASTO) || {};

      return {
        cCosto: gasto.centrO_COSTOS || 'N/A',
        cuentaContable: cuentaGasto.cuenta || 'N/A', // Use cuenta from cuentasGastos
        descripcion: gasto.descripcion || 'N/A',
        montoSinIva: gasto.monto || 0,
        iva: gasto.montoiva || 0,
        montoTotal: Number(gasto.monto) + Number(gasto.montoiva) || 0,
      };
    });

    // Calculate totals
    const totalLiquidar = formattedGastos.reduce(
      (sum, gasto) => sum + gasto.montoTotal,
      0
    );
    const montoAnticipo = adelantoViatico.monto || 0;
    const saldoFavor = montoAnticipo - totalLiquidar;

    return {
      zonasVisitadas: adelantoViatico.zonaVisitada || 'N/A',
      anticipo:
        this.adelantoViaticosService.adelantoViatico.numerO_TRANSACCION ||
        'N/A',
      compania:
        this.adelantoViaticosService.adelantoViatico.coD_COMPANIA || 'N/A',
      fechaInicio:
        this.formatDate(
          this.adelantoViaticosService.adelantoViatico.fechA_INICIAL
        ) || 'N/A',
      fechaFin:
        this.formatDate(
          this.adelantoViaticosService.adelantoViatico.fechA_FINAL
        ) || 'N/A',
      nombreAgente:
        `${adelantoViatico.nombre || ''} ${adelantoViatico.apellido1 || ''} ${
          adelantoViatico.apellido2 || ''
        }`.trim() || 'N/A',
      numeroPersonas: adelantoViatico.cantidadPersonas || 1,
      gastos: formattedGastos,
      totalLiquidar: totalLiquidar,
      montoAnticipo: montoAnticipo,
      saldoFavor: saldoFavor,
      elaboradoPor: adelantoViatico.creadO_POR || 'N/A',
      revisadoPor: 'N/A', // Add if available in your data
      autorizadoPor: 'N/A', // Add if available in your data
    };
  }

  // Helper function to format date (adjust as needed)
  formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return `${date.getDate().toString().padStart(2, '0')}/${(
      date.getMonth() + 1
    )
      .toString()
      .padStart(2, '0')}/${date.getFullYear()}`;
  }
  async createAndDownloadPdf(sampleExpenseData) {
    const logoUrl = 'assets/islena.png'; // Replace with actual logo URL
    const pdf = await this.pdfService.generateGeneralExpenseReport(
      logoUrl,
      sampleExpenseData
    );
    pdf.create().download('Liquidacion de gastos.pdf');
  }

  async generarPdfUsuario(item: any) {
    console.log('item', item);
    console.log(this.adelantoViaticosService.gastos, 'gastos');
    console.log(
      this.adelantoViaticosService.adelantoViatico,
      'adelantoViatico'
    );
    let cuentasGastos = await this.companiasService.syncGetCompaniaCuentaGastos(
      this.adelantoViaticosService.adelantoViatico.coD_COMPANIA
    );

    console.log('cuentasGastos', cuentasGastos);
    const pdfData = this.preparePdfData(
      this.adelantoViaticosService.gastos.filter(
        (u) => u.usuario == item.usuario
      ),
      this.adelantoViaticosService.adelantoViatico,
      cuentasGastos
    );
    this.createAndDownloadPdfUser(pdfData);
  }

  async createAndDownloadPdfUser(sampleExpenseData) {
    const logoUrl = 'assets/islena.png'; // Replace with actual logo URL
    const pdf = await this.pdfService.generateExpenseReport(
      logoUrl,
      sampleExpenseData
    );
    pdf.create().download('Liquidacion de gastos.pdf');
  }
}
