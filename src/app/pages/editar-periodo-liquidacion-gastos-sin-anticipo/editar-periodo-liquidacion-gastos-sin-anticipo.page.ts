import { Component, ElementRef, ViewChild } from '@angular/core';
import { MenuController, ModalController } from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { CorreoService } from 'src/app/services/correo.service';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { GraficosService } from 'src/app/services/graficos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AprobadoresService } from 'src/app/services/aprobadores.service';
import { Notificaciones } from 'src/app/models/notificaciones';
import { Usuarios } from 'src/app/models/usuarios';
import Chart from 'chart.js/auto';
import { PdfService } from 'src/app/services/pdf.service';
import { FlujoAnticiposService } from 'src/app/services/flujo-anticipos.service';
import { CuentasBancosService } from 'src/app/services/cuentas-bancos.service';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { ComentariosProcesosService } from 'src/app/services/comentarios-procesos.service';
import { PeriodosLiquidacionesService } from 'src/app/services/periodos-liquidaciones.service';
import { UsuariosPeriodosLiquidacionesService } from 'src/app/services/usuarios-periodos-liquidaciones.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { CuentasGastosService } from 'src/app/services/cuentas-gastos.service';
import { LineaGastosSinAnticipoPage } from '../linea-gastos-sin-anticipo/linea-gastos-sin-anticipo.page';
interface filtros {
  nombre: any;
  filtro: any;
}
@Component({
  selector: 'app-editar-periodo-liquidacion-gastos-sin-anticipo',
  templateUrl: './editar-periodo-liquidacion-gastos-sin-anticipo.page.html',
  styleUrls: ['./editar-periodo-liquidacion-gastos-sin-anticipo.page.scss'],
})
export class EditarPeriodoLiquidacionGastosSinAnticipoPage {
  @ViewChild('doughnutChartCanvas', { static: false })
  doughnutChartCanvas!: ElementRef;
  @ViewChild('lineChartCanvas', { static: false }) lineChartCanvas!: ElementRef;

  pageSize = 3;
  currentPage = 1;
  filtro: filtros = { nombre: 'Usuario', filtro: 'usuario' };

  segment = 'p';
  data = [];
  rows = [];
  temp = [];

  lineasPendientes = 0;

  p = 0;
  ra = 0;
  a = 0;
  r = 0;

  finalStep = false;
  aprobador = false;
  aprobadores: any = [];
  usuarios: Usuarios[] = [];
  isOpen: boolean = false;

  firstDataLoad = false;
  cuentaAnticipo = null;
  cuentaBancostilizar = null;
  usuarioAprobador: Boolean = false;
  estado = null;
  tiposDeGastos: any[] = [];
  // new
  users = [];
  activeTab: string = 'P';
  // = 1;
  flujoStep: any = {};

  sucursales: any[] = [];
  cuentasBancos: any[] = [];

  flujos: any[] = [];

  currentStepOpen = true;
  listaUsuarios = [];

  currentStep = 1;
  usuariosDB: any[] = [];
  tabActivo = 'G';
  isMenuOpen = false;
  agregarComentario = false;
  comentarios: any[] = [];
  cuentasGastos: any[] = [];
  cuentasAnticipos: any[] = [];

  periodoLiquidacion: any = {
    id: null,
    iD_SUCURSAL: 1,
    iD_CUENTA_CREDITO: null,
    iD_CUENTA_DEBITO: null,
    iD_FLUJO_APROBACION: 1,
    creadO_POR: this.usuariosService.usuario.usuario,
    modificadO_POR: null,
    estado: 'P',
    fecha: new Date(),
    fechA_INICIAL: new Date(),
    fechA_FINAL: new Date(),
    asientO_APERTURA: null,
    asientO_CIERRE: null,
    detalle: null,
    niveL_VISIBILIDAD: 'PU',
    moneda: 'C',
    observaciones: null,
    usuarios: 0,
    total: 0,
    ultimA_FECHA_MODIFICACION: new Date(),
  };
  comentario = {
    id: null,
    iD_USUARIO: this.usuariosService.usuario.id,
    iD_REFERENCIA: null,
    comentario: null,
    proceso: 'GSA',
    fecha: new Date(),
  };
  constructor(
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public correosService: CorreoService,
    public notificacionesService: NotificacionesService,
    public graficosService: GraficosService,
    public usuariosService: UsuariosService,
    public router: Router,
    public aprobadoresService: AprobadoresService,
    public pdfService: PdfService,
    public route: ActivatedRoute,
    public flujoAprobacionesService: FlujoAnticiposService,
    public menuctrl: MenuController,
    public cuentasBancosService: CuentasBancosService,
    public sucursalesService: SucursalesService,
    public comentariosService: ComentariosProcesosService,
    public periodosLiquidacionesService: PeriodosLiquidacionesService,
    public usuariosPeriodosLiquidacionesService: UsuariosPeriodosLiquidacionesService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public cuentasGastosService: CuentasGastosService
  ) {
    this.cargarSucursales();
    this.cargarCuentasGastos();
  }

  async cargarCuentasGastos() {
    let cuentasGastos: any =
      await this.cuentasGastosService.syncGetCuentasGastosToPromise();
    this.cuentasGastos = cuentasGastos;
  }
  steps = [];
  async cargarFlujos() {
    let flujos: any =
      await this.flujoAprobacionesService.syncGetFlujoAprobacionesSucursalesProcesoToPromise(
        this.periodoLiquidacion.iD_SUCURSAL,
        'GSA'
      );
    this.flujos = flujos;
  }

 async activarTab(tab: string) {
    this.tabActivo = tab;
   // await this.cargarGastos();
    setTimeout(async () => {
      if (tab === 'U' && this.doughnutChartCanvas && this.lineChartCanvas) {
        this.createBarChart();
        this.createDoughnutChart();
      }
    }, 200); // Small delay to ensure DOM updates
  }

  async cargarComentarios() {
    this.agregarComentario = false;
    this.comentario = {
      id: null,
      iD_USUARIO: this.usuariosService.usuario.id,
      iD_REFERENCIA: this.periodoLiquidacion.id,
      comentario: null,
      proceso: 'GSA',
      fecha: new Date(),
    };

    let comentarios =
      await this.comentariosService.syncGetComentariosProcesoByIdToPromise(
        this.periodoLiquidacion.id,
        'GSA'
      );
    this.comentarios = comentarios;
  }

  async cargarSucursales() {
    let sucursales = await this.sucursalesService.syncGetSucursalesToPromise();
    this.sucursales = sucursales.map((item) => ({
      value: item.id,
      label: item.nombrE_SUCURSAL,
    }));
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

    // Step 1: Clear existing arrays
    this.tiposDeGastos = [];
    this.users = [];

    // Step 2: Initialize `tiposDeGastos`
    this.tiposDeGastos = this.cuentasGastos.map((tipo) => ({
      id: tipo.gasto,
      name: tipo.nombrE_GASTO,
      color: this.getRandomColor(),
      monto: 0,
      currency: 'EUR',
    }));

    // Step 3: Create lookup tables for gastos and total per user
    let gastosLookup = new Map<number, number>();
    let userTotalLookup = new Map<number, number>();

    // Step 4: Process each gasto
    for (let gasto of this.gastosSinAnticipoService.gastos) {
      const usuario = this.usuariosService.usuarios.find(
        (u) => u.id === gasto.iD_USUARIO
      );
      if (!usuario) continue; // Skip if user not found

      // Step 5: Find or create user
      let userEntry = this.users.find((u) => u.name === usuario.usuario);
      if (!userEntry) {
        userEntry = {
          name: usuario.usuario,
          gastos: new Array(this.tiposDeGastos.length).fill(0),
        };
        this.users.push(userEntry);
      }

      // Step 6: Update user's gasto amount
      const indexTipoGasto = this.tiposDeGastos.findIndex(
        (t) => t.id === gasto.iD_CUENTA_GASTO
      );
      if (indexTipoGasto >= 0) {
        this.tiposDeGastos[indexTipoGasto].monto += gasto.monto;
        userEntry.gastos[indexTipoGasto] += gasto.monto;
      }

      // Step 7: Accumulate total per tipoGasto
      gastosLookup.set(
        gasto.iD_CUENTA_GASTO,
        (gastosLookup.get(gasto.iD_CUENTA_GASTO) || 0) + gasto.monto
      );

      // Step 8: Accumulate total per user
      userTotalLookup.set(
        gasto.iD_USUARIO,
        (userTotalLookup.get(gasto.iD_USUARIO) || 0) + gasto.monto
      );
    }

    // Step 9: Assign correct `monto` to each `tipoDeGasto`
    this.tiposDeGastos.forEach((tipo) => {
      tipo.monto = gastosLookup.get(tipo.id) || 0;
    });

    // Step 10: Update total in this.data for each user

    if (this.data) {
      this.data.forEach((item) => {
        const total = userTotalLookup.get(item.iD_USUARIO) || 0;
        item.total = total; // Update total in this.data
      });
    }
    this.createBarChart();
    this.createDoughnutChart();
  }

  async lineaGastos(linea: any) {
    this.isOpen = true;

    const modal = await this.modalCtrl.create({
      component: LineaGastosSinAnticipoPage,
      cssClass: 'ui-modal',
      mode: 'md',
      componentProps: {
        gastos: this.gastosSinAnticipoService.gastos.filter( g =>
           g.iD_USUARIO  ==  linea.iD_USUARIO &&
           g.estado == this.segment
          ),
      },
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data != undefined) {
        await this.cargarGastos();
        setTimeout(async () => {
          if (this.doughnutChartCanvas && this.lineChartCanvas) {
            this.createBarChart();
            this.createDoughnutChart();
          }
        }, 200);
      }


    }
  }
liquidaciones(){
  this.router.navigateByUrl('/inicio/liquidacion-sin-anticipo/'+this.periodoLiquidacion.id);
}
  async actualizarEstadoAnticipod() {
    if (
      this.data.length !=
      this.data.filter((e) => e.estado == 'A').length
    )
      return this.alertasService.message(
        'Control de Viáticos',
        'Lo sentimos debes de aprobar todas las lineas antes de proceder!..'
      );

    let flujo = this.flujos.find(
      (f) => f.id == this.periodoLiquidacion.iD_FLUJO_APROBACION
    );
    if (
      flujo.requierE_APROBADORES == 'S' &&
      this.periodoLiquidacion.estado == 'P'
    ) {
      return this.alertasService.message(
        'Control de Viáticos',
        'Debes cambiar el estado a "Requiere Aprobación" para continuar y notificar al aprobador.'
      );
    }

    let finalStep = false;
    let index = this.flujos.findIndex(
      (f) => f.id === this.periodoLiquidacion.iD_FLUJO_APROBACION
    );

    if (index !== -1 && index < this.flujos.length - 1) {
      this.alertasService.presentaLoading(
        'Actualizando estado del anticipo...'
      );
      let nextValue = this.flujos[index + 1];
      this.periodoLiquidacion.iD_FLUJO_APROBACION = nextValue.id;
      console.log('El siguiente valor es:', nextValue);
    } else {
      //this.periodoLiquidacion.iD_FLUJO_APROBACION =  this.flujos[index].id;
      finalStep = true;
      console.log('No hay un siguiente valor o el ID no fue encontrado.');
    }

    console.log(this.flujos, 'actual', 'index', index);

    // this.periodoLiquidacion.estado = this.estado;
    // await this.adelantoViaticosService
    //   .syncPuttAdelantoViaticosToPromise(
    //     this.periodoLiquidacion
    //   )
    //   .then(
    //     async (resp) => {
    //       if (finalStep) {
    //         this.liquidacionAnticipo();
    //       }
    //       await this.alertasService.loadingDissmiss();

    //       if (this.estado == 'RA') {
    //         return this.notificarAprobadores();
    //       } else {
    //         this.alertasService.message(
    //           'Control de Viáticos',
    //           'Anticipo actualizado con exito!..'
    //         );
    //       }
    //     },

    //     async (err) => {
    //       await this.alertasService.loadingDissmiss();
    //     }
    //   );
  }
  async cargarBancos() {
    let cuentasBancos: any =
      await this.cuentasBancosService.syncGetCuentasBancosToPromise();

    let sucursal = this.sucursales.find(
      (s) => s.value == this.periodoLiquidacion.iD_SUCURSAL
    );
    // Clone the array before filtering
    let cuentasBancosCopy = [...cuentasBancos];
    this.cuentasBancos = cuentasBancosCopy
      .filter(
        (item) =>
          (item.iD_TIPO_CUENTA === 'B' &&
            item.iD_SUCURSAL == this.periodoLiquidacion.iD_SUCURSAL &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda) ||
          (item.iD_TIPO_CUENTA === 'B' &&
            sucursal?.code == '000' &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda)
      )
      .map((item) => ({
        value: item.id,
        label: item.nombrE_CUENTA,
        account: item.numerO_CUENTA,
      }));

    // Clone the array again before filtering for cuentasAnticipos
    let cuentasBancosCopy2 = [...cuentasBancos];

    this.cuentasAnticipos = cuentasBancosCopy2
      .filter(
        (item) =>
          (item.iD_TIPO_CUENTA === 'A' &&
            item.iD_SUCURSAL == this.periodoLiquidacion.iD_SUCURSAL &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda) ||
          (item.iD_TIPO_CUENTA === 'A' &&
            sucursal?.code == '000' &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda)
      )
      .map((item) => ({
        value: item.id,
        label: item.nombrE_CUENTA,
        account: item.numerO_CUENTA,
      }));
  }

  async ionViewWillEnter() {
    await this.alertasService.presentaLoading('Cargando datos...');
    this.finalStep = false;

    this.route.paramMap.subscribe(async (params) => {
      let id: any = params.get('id');
      if (!id) return;

      this.periodosLiquidacionesService
        .syncGetPeriodoLiquidacionesByIdToPromise(id)
        .then(async (resp) => {
          if (!resp || resp.length === 0) return; // Prevent errors if response is empty

          this.periodoLiquidacion = resp[0];
          this.estado = this.periodoLiquidacion.estado;
          this.currentStep = this.periodoLiquidacion.iD_FLUJO_APROBACION;
          await this.cargarFlujos();
          if (
            this.currentStep ==
            this.flujos[this.flujos.length > 1 ? this.flujos.length - 2 : 0].id
          ) {
            this.finalStep = true;
          }

          console.log(this.flujos, 'this.flujos');
          console.log(this.currentStep, 'this.currentStep');
          console.log(this.finalStep, 'finalStep');

          await this.cargarComentarios();
          await this.cargarBancos();
          await this.cargarUsuariosPeridosLiquidaciones();
          //  await this.cargarAprobadores();
          await this.cargarGastos();
          await this.alertasService.loadingDissmiss();
        });
    });
  }

  async cargarUsuariosPeridosLiquidaciones() {
    let usuarios =
      await this.usuariosPeriodosLiquidacionesService.syncGetUsuariosPeriodoLiquidacionesByPeriodoLiquidacionToPromise(
        this.periodoLiquidacion.id
      );
    for (let i = 0; i < usuarios.length; i++) {
      let usuario = this.usuariosService.usuarios.find(
        (u) => u.id == usuarios[i].iD_USUARIO
      );
      let data = {
        id: usuario.id,
        iD_PERIODO_LIQUIDACION: usuarios[i].iD_PERIODO_LIQUIDACION,
        iD_USUARIO: 1,
        usuario: usuario.usuario,
        total: 0,
        estado: usuarios[i].estado,
      };
      this.data.push(data);
    }
    this.rows = this.data;
  }

  async acordionDePasos(id) {
    this.currentStep = id;
    this.currentStepOpen = !this.currentStepOpen;
    await this.cargarAprobadores();
  }

  validarAprobadores() {
    this.listaUsuarios = [];
    for (let i = 0; i < this.aprobadores.length; i++) {
      let index = this.usuarios.findIndex(
        (u) => u.id == this.aprobadores[i].iD_USUARIO
      );
      if (index >= 0) {
        this.listaUsuarios.push(this.usuarios[index]);
      }
    }
  }
  async cargarAprobadores() {
    this.aprobadores =
      await this.aprobadoresService.syncGetAprobadoresProcesoToPromise(
        this.currentStep
      );
    this.listaUsuarios = this.aprobadores;
  }

  createDoughnutChart() {
    if (!this.doughnutChartCanvas) return;

    const context = this.doughnutChartCanvas.nativeElement.getContext('2d');

    const labels = this.tiposDeGastos.map((gasto) => gasto.name);
    const data = this.tiposDeGastos.map((gasto) => gasto.monto);
    const backgroundColor = this.tiposDeGastos.map((gasto) => gasto.color);

    new Chart(context, {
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

  createBarChart() {
    if (!this.lineChartCanvas) return;
    const context = this.lineChartCanvas.nativeElement.getContext('2d');
    const labels = this.tiposDeGastos.map((gasto) => gasto.name);
    // Create datasets for each user
    const datasets = this.users.map((user) => {
      return {
        label: user.name,
        data: user.gastos,
        backgroundColor: this.getRandomColor(),
        borderColor: 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1,
      };
    });

    new Chart(context, {
      type: 'bar',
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
        // In newer versions of Chart.js, these options go directly in the options object
        indexAxis: 'x',
        elements: {
          bar: {
            borderWidth: 1,
          },
        },
        responsive: true,
        maintainAspectRatio: false,
      },
    });
  }

  async cargarGastos() {
    this.graficosService.labels = [];
    this.graficosService.data = [];
    this.gastosSinAnticipoService.gastos = [];
    this.alertasService.presentaLoading('Cargando datos...');

    try {
      for (const tipo of this.cuentasGastos) {
        this.graficosService.labels.push(tipo.nombrE_GASTO);
        this.graficosService.data.push(0);
      }

      this.p = 0;
      this.ra = 0;
      this.a = 0;
      this.r = 0;

      this.lineasPendientes = this.data.filter((e) => e.estado === 'P').length;
      let gastos =
        await this.gastosSinAnticipoService.syncGetGastosPeriodooPromise(
          this.periodoLiquidacion.id
        );
      for (const gasto of gastos) {
        switch (gasto.estado) {
          case 'P':
            this.p++;
            break;
          case 'RA':
            this.ra++;
            break;
          case 'A':
            this.a++;
            break;
          case 'R':
            this.r++;
            break;
        }
      }

      if (!this.firstDataLoad) {
        this.firstDataLoad = true;
        this.segment = this.p > 0 ? 'P' : this.ra > 0 ? 'RA' : 'A';
      }

      this.gastosSinAnticipoService.gastos = gastos.filter(
        (g) => g.estado == this.segment
      );
      if (this.gastosSinAnticipoService.gastos.length === 0) {
        await this.alertasService.loadingDissmiss();
        this.loadData();
        return;
      }

      for (const gasto of this.gastosSinAnticipoService.gastos) {
        let indexG = this.cuentasGastos.findIndex(
          (e) => e.cuentA_ID === gasto.iD_CUENTA_GASTO
        );

        if (indexG >= 0) {
          let i = this.graficosService.labels.findIndex(
            (e) => e === this.cuentasGastos[indexG].nombrE_GASTO
          );
          if (i >= 0) {
            this.graficosService.data[i] += 1;
          }
        }
      }

      // Filtrar etiquetas y datos para eliminar los valores en 0
      let newLabels: string[] = [];
      let newData: number[] = [];

      this.graficosService.labels.forEach((label, index) => {
        if (this.graficosService.data[index] > 0) {
          newLabels.push(label);
          newData.push(this.graficosService.data[index]);
        }
      });

      this.graficosService.labels = newLabels;
      this.graficosService.data = newData;

      this.loadData();
      await this.alertasService.loadingDissmiss();
    } catch (error) {

      await this.alertasService.loadingDissmiss();
    }
  }

  async notificarAprobadores() {
    console.log('aprobadores', this.aprobadores);
    if (this.aprobadores.length == 0)
      return this.alertasService.message(
        'Control de Viáticos',
        'Lo sentimos, no se pude notiticar a los aprobadores, no hay aprobadores configurados.'
      );
    this.alertasService.presentaLoading('Notificando Aprobadores...');
    this.alertasService.presentaLoading('Actualizando estado del anticipo...');
    await this.gastosSinAnticipoService
      .syncPutGastoSinAnticipoToPromise(this.periodoLiquidacion)
      .then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();
          this.aprobadores.forEach(async (aprobador, index) => {
            let notificacion: Notificaciones = {
              id: 0,
              remitente: this.usuariosService.usuario.id,
              iD_USUARIO: this.usuariosService.usuario.id,
              canal: 'web',
              tipo: 'N',
              referencia: 'Aprobacion de Anticipos',
              estado: 'P',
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
                toEmail: 'nelson@sde.cr',
                file: null,
                subject: '🔔 Aprobación Requerida: Solicitud de Anticipo',
                body: `
                  <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
                    <p>Estimado/a Aprobador,</p>

                    <p>Se requiere de su atención para revisar y aprobar una nueva solicitud de anticipo en el sistema.</p>

                    <p>Por favor, ingrese a la plataforma para gestionar la aprobación correspondiente.</p>

                    <p>Si tiene alguna pregunta o necesita asistencia, no dude en contactar a nuestro equipo de soporte:</p>

                    <p style="margin-top: 20px;">
                      📧 <strong>Correo:</strong> <a href="mailto:[Correo de Soporte]" style="color: #007bff;">[Correo de Soporte]</a><br>
                      📞 <strong>Teléfono:</strong> [Teléfono de Soporte]
                    </p>

                    <p>Gracias por su colaboración.</p>

                    <p>Saludos cordiales,</p>

                    <p><strong>[Nombre del Equipo de Soporte]</strong><br>
                    [Nombre de la Plataforma/Servicio]<br>
                    <a href="mailto:[Correo de Soporte]" style="color: #007bff;">[Correo de Soporte]</a><br>
                    [Teléfono de Soporte]</p>
                  </div>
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

  getBadgeColor(estado: string) {
    switch (estado) {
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
      this.data.length !=
      this.data.filter((e) => e.estado == 'A').length
    )
      return this.alertasService.message(
        'Control de Viáticos',
        'Lo sentimos debes de aprobar todas las lineas antes de proceder!..'
      );
    // if(this.periodoLiquidacion.estado != 'A' && this.periodoLiquidacion.estado != 'F'){
    //   return this.alertasService.message('Control de Viáticos', 'Lo sentimos, el anticipo debe de estar aprobado para continuar!.');
    // }
    this.isOpen = true;
    localStorage.setItem(
      'adelantoViatico',
      JSON.stringify(this.periodoLiquidacion)
    );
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

  async changeTabs($event) {
    this.activeTab = $event.detail.value;
    this.segment = this.activeTab;
    await this.cargarGastos();
    setTimeout(async () => {
      if (this.doughnutChartCanvas && this.lineChartCanvas) {
        this.createBarChart();
        this.createDoughnutChart();
      }
    }, 200);
  }

  async generarPdf() {
    console.log(this.gastosSinAnticipoService.gastos, 'gastos');
    console.log(this.periodoLiquidacion, 'adelantoViatico');

    console.log('cuentasGastos', this.cuentasGastos);
    const pdfData = this.preparePdfData(
      this.gastosSinAnticipoService.gastos,
      this.periodoLiquidacion,
      this.cuentasGastos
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
      anticipo: this.periodoLiquidacion.numerO_TRANSACCION || 'N/A',
      compania: this.periodoLiquidacion.coD_COMPANIA || 'N/A',
      fechaInicio:
        this.formatDate(this.periodoLiquidacion.fechA_INICIAL) || 'N/A',
      fechaFin: this.formatDate(this.periodoLiquidacion.fechA_FINAL) || 'N/A',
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
    console.log(this.gastosSinAnticipoService.gastos, 'gastos');
    console.log(this.periodoLiquidacion, 'adelantoViatico');

    console.log('cuentasGastos', this.cuentasGastos);
    const pdfData = this.preparePdfData(
      this.gastosSinAnticipoService.gastos.filter(
        (u) => u.usuario == item.usuario
      ),
      this.periodoLiquidacion,
      this.cuentasGastos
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

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  postComentario() {
    this.comentariosService
      .syncPostComentarioProcesoToPromise(this.comentario)
      .then(
        (resp) => {
          this.cargarComentarios();
        },
        (error) => {
        }
      );
  }

  async eliminarComentario(comentario) {
    await this.comentariosService.syncDeleteComentarioProcesoToPromise(
      comentario.id
    );
    this.cargarComentarios();
  }
}
