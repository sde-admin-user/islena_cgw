import { Component, ElementRef, ViewChild } from '@angular/core';
import {
  AlertController,
  MenuController,
  ModalController,
} from '@ionic/angular';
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
import { CuentasBancosService } from 'src/app/services/cuentas-bancos.service';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { ComentariosProcesosService } from 'src/app/services/comentarios-procesos.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { AdjuntosProcesosService } from 'src/app/services/adjuntos-procesos.service';
import { environment } from 'src/environments/environment';
import { CuentasGastosService } from 'src/app/services/cuentas-gastos.service';
import { EditarGastoPage } from '../editar-gasto/editar-gasto.page';
import { HttpClient } from '@angular/common/http';
import { ListaUsuariosPage } from '../lista-usuarios/lista-usuarios.page';
interface filtros {
  nombre: any;
  filtro: any;
}
@Component({
  selector: 'app-detalle-anticipo',
  templateUrl: './detalle-anticipo.page.html',
  styleUrls: ['./detalle-anticipo.page.scss'],
})
export class DetalleAnticipoPage {
  @ViewChild('doughnutChartCanvas', { static: false })
  doughnutChartCanvas!: ElementRef;
  @ViewChild('lineChartCanvas', { static: false }) lineChartCanvas!: ElementRef;
  finalStep = false;
  doughnutChart: any;
  aprobador = false;
  aprobadores: any = [];
  usuarios: Usuarios[] = [];
  isOpen: boolean = false;
  lineas: LineaAnticipo[] = [];
  lineasPendientes = 0;
  i = 0;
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
  estado = null;
  tiposDeGastos: any[] = [];
  users = [];
  activeTab: string = 'D';
  flujoStep: any = {};
  sucursales: any[] = [];
  cuentasBancos: any[] = [];
  flujos: any[] = [];
  currentStepOpen = true;
  listaUsuarios = [];
  currentStep = 1;
  tabActivo = 'D';
  isMenuOpen = false;
  agregarComentario = false;
  comentarios: any[] = [];
  comentario = {
    id: null,
    iD_USUARIO: this.usuariosService.usuario.id,
    iD_REFERENCIA: null,
    comentario: null,
    proceso: 'GA',
    fecha: new Date(),
  };

  cuentasAnticipos: any[] = [];
  gastos: any[] = [];
  adjuntos: any[] = [];
  selectedFile: File | any = null;
  selectedFileName: string | any = null;
  imagenAnterior = null;
  companyDomainApi = environment.companyDomainApi;
  rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
  adjunto = {
    id: null,
    iD_USUARIO: this.usuariosService.usuario.id,
    iD_REFERENCIA: null,
    proceso: 'GA',
    nombrE_ADJUNTO: null, // Asignamos el nuevo nombre
    etiqueta: null, // Asignamos la etiqueta
    fecha: new Date(),
  };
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
    public flujoAprobacionesService: FlujoAnticiposService,
    public menuctrl: MenuController,
    public cuentasBancosService: CuentasBancosService,
    public sucursalesService: SucursalesService,
    public comentatiosProcesosService: ComentariosProcesosService,
    public centroCostosService: UsuarioCentrosCostosService,
    public adjuntosProcesosService: AdjuntosProcesosService,
    public cuentasGastosService: CuentasGastosService,
    public http: HttpClient,
    public alertCrl: AlertController,
    public lineasAnticiposService: LineasAnticiposService,
    public adelantosService: AdelantoViaticosService,
    public lineasAnticipoService: LineasAnticiposService
  ) {
    this.cargarSucursales();
  }
  steps = [];

  imagenT(gastos: any) {
    const i = this.cuentasGastosService.cuentasGastos.findIndex(
      (e) => e.cuentA_ID === gastos.iD_CUENTA_GASTO
    );
    if (i >= 0) {
      return this.cuentasGastosService.cuentasGastos[i].imagen;
    }
  }

  async cargarFlujos() {
    let flujos: any =
      await this.flujoAprobacionesService.syncGetFlujoAprobacionesSucursalesProcesoToPromise(
        this.adelantoViaticosService.adelantoViatico.iD_SUCURSAL,
        'GA'
      );
    if (flujos.length == 0) {
      flujos =
        await this.flujoAprobacionesService.syncGetFlujoAprobacionesSucursalesProcesoToPromise(
          1,
          'GA'
        );
    }
    this.flujos = flujos.sort(
      (a, b) => a.niveL_APROBACION - b.niveL_APROBACION
    );
    await this.cargarAprobadores();
  }

  activarTab(tab: string) {
    this.tabActivo = tab;

    setTimeout(() => {
      if (tab === 'U' && this.doughnutChartCanvas && this.lineChartCanvas) {
        this.createDoughnutChart();
        this.createBarChart();
      }
    }, 100);
  }

  async cargarComentarios() {
    this.agregarComentario = false;
    this.comentario = {
      id: null,
      iD_USUARIO: this.usuariosService.usuario.id,
      iD_REFERENCIA: this.adelantoViaticosService.adelantoViatico.id,
      comentario: null,
      proceso: 'GA',
      fecha: new Date(),
    };

    let comentarios =
      await this.comentatiosProcesosService.syncGetComentariosProcesoByIdToPromise(
        this.adelantoViaticosService.adelantoViatico.id,
        'GA'
      );
    this.comentarios = comentarios;
  }
  async cargarSucursales() {
    let sucursales = await this.sucursalesService.syncGetSucursalesToPromise();
    this.sucursales = sucursales.map((item) => ({
      value: item.id,
      label: item.nombrE_SUCURSAL,
      code: item.codigO_SUCURSAL,
    }));
  }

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
    let tiposGastos: any = await this.tiposGastosSerivce.getgastosToPromise();
    // Step 2: Clear the existing arrays
    this.tiposDeGastos = [];
    this.users = [];

    // Step 3: Populate the tiposDeGastos array
    this.tiposDeGastos = tiposGastos.map((tipo) => ({
      id: tipo.id,
      name: tipo.nombrE_GASTO,
      color: this.getRandomColor(), // Assuming you have a function to get random colors
      monto: 0, // Initialize with zero, will calculate later
      currency: 'EUR', // Assuming currency is always EUR
    }));

    // Step 4: Create a lookup for quick access
    let gastosLookup = new Map<number, number>();

    // Step 5: Loop through gastos and accumulate values
    for (let gasto of this.adelantoViaticosService.gastos) {
      const userIndex = this.users.findIndex((u) => u.name === gasto.usuario);
      if (userIndex === -1) {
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
          (monto, index) =>
            this.tiposDeGastos[index].id === gasto.tipO_GASTO
              ? monto + gasto.monto
              : monto
        );
      }

      // Accumulate total per tipoGasto
      gastosLookup.set(
        gasto.tipO_GASTO,
        (gastosLookup.get(gasto.tipO_GASTO) || 0) + gasto.monto
      );
    }

    // Step 6: Assign correct monto to each tipoDeGasto
    this.tiposDeGastos.forEach((tipo) => {
      tipo.monto = gastosLookup.get(tipo.id) || 0;
    });
  }

  async createTxtFileFromArray() {
    this.aprobadores =
      await this.aprobadoresService.syncGetAprobadoresToPromise();
    this.usuarios = await this.usuariosService.syncGetUsuariosToPromise();

    let array = [];
    let promises = this.lineas.map(async (linea) => {
      let usuario = await this.usuariosService.getUsuarioToPromise(
        linea.usuario
      );
      let data = `${this.cuentasBancos[0].account},${usuario[0].nombre}  ${
        usuario[0].apellido
      },${this.cuentasAnticipos[0].account},${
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

      this.cargarDatos();
    }
  }
  async clone() {
    let lineas =
      await this.linaAnticiposService.syncGetLineasAnriciposToPromise(
        this.adelantoViaticosService.adelantoViatico.id
      );
    let clonar = {
      lineas,
      adelantoViatico: this.adelantoViaticosService.adelantoViatico,
    };
    this.adelantoViaticosService.clonar = clonar;
    console.log('clonar', this.adelantoViaticosService.clonar);
    this.router.navigateByUrl('/inicio/registro-anticipos', {
      replaceUrl: true,
    });
  }
  async requiereAprobacionSinAprobadores() {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `Este paso requiere aprobación!.
                Si continúas, estarás confirmando que fue aprobada.
                De lo contrario, espera antes de seguir.`,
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
            this.actualizarAnticipo();
          },
        },
      ],
    });
    alert.present();
  }

  async requiereAprobacionConAprobadores() {

    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `Este paso requiere aprobación!.
                Se notificará a los aprobadores registrados para continuar con el proceso.`,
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
                await this.cargarAprobadores();
            this.notificarAprobadores();
          },
        },
      ],
    });
    alert.present();
  }
  async aprobarAccion() {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Deseas continuar?
                Al hacerlo, estarás aprobando este paso.`,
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
            this.adelantoViaticosService.adelantoViatico.estado == 'A';
            this.actualizarAnticipo();
          },
        },
      ],
    });
    alert.present();
  }

  async actualizarEstadoAnticipo() {

    if(this.lineas.filter( (r:any) => r.monto == 0 ||  r.monto < 0).length > 0){
      await this.alertasService.message(
      environment.appName,
      'Hay usuarios con un monto inválido. Todos los montos deben ser mayores a cero.'
      )
      return
    }
        if(this.adelantoViaticosService.adelantoViatico.iD_FLUJO_APROBACION === 8 &&
          !this.adelantoViaticosService.adelantoViatico.numerO_TRANSACCION && this.adelantoViaticosService.adelantoViatico.estado === 'RA'){
    await this.alertasService.message(
      environment.appName,
      'El numero de transacción es requerido para continuar!.'
      )
      return
    }

    if(!this.selectedFileName &&  this.adelantoViaticosService.adelantoViatico.iD_FLUJO_APROBACION === 8
      && this.adelantoViaticosService.adelantoViatico.estado === 'RA'){
    await this.alertasService.message(
      environment.appName,
      'Lo sentimos el paso actual requiere de un adjunto!.'
      )
      return
    }
    let flujo = this.flujos.find(
      (f) =>
        f.id == this.adelantoViaticosService.adelantoViatico.iD_FLUJO_APROBACION
    );

    let indexFlujo = this.flujos.findIndex(
      (f) =>
        f.id == this.adelantoViaticosService.adelantoViatico.iD_FLUJO_APROBACION
    );
    let iniciaInteraccion = this.flujos[indexFlujo + 1]
      ? this.flujos[indexFlujo + 1].iniciA_INTERACCION
      : false;

    console.log(
      this.aprobadores,
      'aprobadores',
      'aprobador',
      this.aprobador,
      'flujo',
      flujo
    );
    if (
      this.adelantoViaticosService.adelantoViatico.estado == 'RA' &&
      this.aprobador &&
      !flujo.iniciA_INTERACCION
    ) {
      if (iniciaInteraccion) {
        this.actualizarLineas();
      }
      return this.aprobarAccion();
    } else if (
      this.adelantoViaticosService.adelantoViatico.estado == 'RA' &&
      !this.aprobador &&
      !flujo.iniciA_INTERACCIO
    ) {
      this.alertasService.message(
        'Control de Viáticos',
        `¡Acción no permitida!
        Solo un aprobador autorizado puede realizar esta acción.`
      );
      return;
    }

    if (flujo.requierE_APROBACION && flujo.requierE_APROBADORES == 'N') {
      return this.requiereAprobacionSinAprobadores();
    } else if (
      flujo.requierE_APROBADORES == 'S' &&
      this.adelantoViaticosService.adelantoViatico.estado != 'RA'
    ) {
      return this.requiereAprobacionConAprobadores();
    } else {
      if (
        flujo.iniciA_INTERACCION &&
        this.lineas.length != this.lineas.filter((e) => e.estado == 'A').length
      ) {
        return this.alertasService.message(
          'Control de Viáticos',
          'Lo sentimos debes de aprobar todas los gatos y anticipos antes de proceder!..'
        );
      } else {
        if (iniciaInteraccion) {
          this.actualizarLineas();
        }
        this.actualizarAnticipo();
      }
    }
  }

  async actualizarLineas() {
    this.adelantoViaticosService.adelantoViatico.fechA_INICIO = new Date();
    console.log('puttt', this.adelantoViaticosService.adelantoViatico);
    await this.adelantoViaticosService
      .syncPuttAdelantoViaticosToPromise(
        this.adelantoViaticosService.adelantoViatico
      )
      .then(async (resp) => {
        for (let l = 0; l < this.lineas.length; l++) {
          this.lineas[l].estado = 'P';
          await this.lineasAnticiposService.syncPutLineaAnticipoToPromise(
            this.lineas[l]
          );
        }
            await this.cargarAprobadores();
      });
  }
  async actualizarAnticipo() {
    let finalStep = false;
    let index = this.flujos.findIndex(
      (f) =>
        f.id ===
        this.adelantoViaticosService.adelantoViatico.iD_FLUJO_APROBACION
    );

    if (index !== -1 && index < this.flujos.length - 1) {
      this.alertasService.presentaLoading(
        'Actualizando estado del anticipo...'
      );
      let nextValue = this.flujos[index + 1];
      this.adelantoViaticosService.adelantoViatico.iD_FLUJO_APROBACION =
        nextValue.id;
    } else {
      //this.adelantoViaticosService.adelantoViatico.iD_FLUJO_APROBACION =  this.flujos[index].id;
      finalStep = true;
    }

    this.adelantoViaticosService.adelantoViatico.estado = this.estado;
    await this.adelantoViaticosService
      .syncPuttAdelantoViaticosToPromise(
        this.adelantoViaticosService.adelantoViatico
      )
      .then(
        async (resp) => {
              await this.cargarAprobadores();
          await this.alertasService.loadingDissmiss();

          this.alertasService.message(
            'Control de Viáticos',
            'Anticipo actualizado con exito!..'
          );
          console.log('finalStep', finalStep);

          if (finalStep) {
            this.liquidacionAnticipo();
          }
        },

        async (err) => {
          await this.alertasService.loadingDissmiss();
        }
      );
  }
  async cargarBancos() {
    let cuentasBancos: any =
      await this.cuentasBancosService.syncGetCuentasBancosToPromise();
    let sucursal = this.sucursales.find(
      (s) => s.value == this.adelantoViaticosService.adelantoViatico.iD_SUCURSAL
    );

    // Clone the array before filtering
    let cuentasBancosCopy = [...cuentasBancos];

    this.cuentasBancos = cuentasBancosCopy
      .filter(
        (item) =>
          (item.iD_TIPO_CUENTA === 'B' &&
            item.iD_SUCURSAL ==
              this.adelantoViaticosService.adelantoViatico.iD_SUCURSAL &&
            item.iD_MONEDA ==
              this.adelantoViaticosService.adelantoViatico.moneda) ||
          (item.iD_TIPO_CUENTA === 'B' &&
            sucursal?.code == '000' &&
            item.iD_MONEDA ==
              this.adelantoViaticosService.adelantoViatico.moneda)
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
            item.iD_SUCURSAL ==
              this.adelantoViaticosService.adelantoViatico.iD_SUCURSAL &&
            item.iD_MONEDA ==
              this.adelantoViaticosService.adelantoViatico.moneda) ||
          (item.iD_TIPO_CUENTA === 'A' &&
            sucursal?.code == '000' &&
            item.iD_MONEDA ==
              this.adelantoViaticosService.adelantoViatico.moneda)
      )
      .map((item) => ({
        value: item.id,
        label: item.nombrE_CUENTA,
        account: item.numerO_CUENTA,
      }));
  }

  ionViewWillEnter() {
    this.reset();
    this.cargarDatos();
  }

  reset(): void {
  this.finalStep = false;
  this.doughnutChart = null;
  this.aprobador = false;
  this.aprobadores = [];
  this.usuarios = [];
  this.isOpen = false;
  this.lineas = [];
  this.lineasPendientes = 0;
  this.i = 0;
  this.p = 0;
  this.ra = 0;
  this.a = 0;
  this.r = 0;
  this.segment = 'P';
  this.data = [];
  this.rows = [];
  this.temp = [];
  this.pageSize = 3;
  this.currentPage = 1;
  this.filtro = { nombre: 'Usuario', filtro: 'usuario' };
  this.estado = null;
  this.tiposDeGastos = [];
  this.users = [];
  this.activeTab = 'D';
  this.flujoStep = {};
  this.sucursales = [];
  this.cuentasBancos = [];
  this.flujos = [];
  this.currentStepOpen = true;
  this.listaUsuarios = [];
  this.currentStep = 1;
  this.tabActivo = 'D';
  this.isMenuOpen = false;
  this.agregarComentario = false;
  this.comentarios = [];
  this.comentario = {
    id: null,
    iD_USUARIO: this.usuariosService.usuario.id,
    iD_REFERENCIA: null,
    comentario: null,
    proceso: 'GA',
    fecha: new Date(),
  };
  this.cuentasAnticipos = [];
  this.gastos = [];
  this.adjuntos = [];
  this.selectedFile = null;
  this.selectedFileName = null;
  this.imagenAnterior = null;
  this.adjunto = {
    id: null,
    iD_USUARIO: this.usuariosService.usuario.id,
    iD_REFERENCIA: null,
    proceso: 'GA',
    nombrE_ADJUNTO: null,
    etiqueta: null,
    fecha: new Date(),
  };
}

  async cargarDatos() {
    this.alertasService.presentaLoading('Cargando datos...');
    this.finalStep = false;

    this.route.paramMap.subscribe(async (params) => {
      let id = params.get('id');
      if (!id) return;

      this.adelantoViaticosService
        .syncGetAdelantoViaticoIDToPromise(id)
        .then(async (resp) => {
          if (!resp || resp.length === 0) return; // Prevent errors if response is empty

          this.adelantoViaticosService.adelantoViatico = resp[0];
          this.estado = this.adelantoViaticosService.adelantoViatico.estado;
          this.currentStep =
            this.adelantoViaticosService.adelantoViatico.iD_FLUJO_APROBACION;
          await this.cargarFlujos();
          if (
            this.currentStep ==
            this.flujos[this.flujos.length > 1 ? this.flujos.length - 2 : 0].id
          ) {
            this.finalStep = true;
          }
          await this.cargarGastos();
          await this.loadCuentasGastos();
          await this.cargarComentarios();
          await this.cargarBancos();
          await this.cargarAprobadores();
          await this.cargarAduntos();
        });
    });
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
      // this.currentStep =
      //       this.adelantoViaticosService.adelantoViatico.iD_FLUJO_APROBACION;
     this.aprobadores = [];
    this.aprobadores =
      await this.aprobadoresService.syncGetAprobadoresProcesoToPromise(
        this.currentStep
      );
    this.listaUsuarios = this.aprobadores;

    if (
      this.aprobadores.find((u) => u.iD_USUARIO === this.usuariosService.usuario.id)
    ) {
      this.aprobador = true;
    }
    console.log('aprobadores', this.aprobadores, 'aprobador', this.aprobador)
  }

  get totalGastosPorEstado() {
    return this.gastos.filter((g) => g.estado === this.segment).length;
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
  async loadCuentasGastos() {
    if (this.cuentasGastosService.cuentasGastos.length == 0) {
      this.cuentasGastosService.cuentasGastos =
        await this.cuentasGastosService.syncGetCuentasGastosToPromise();
    }
  }
  async cargarGastos() {
    this.graficosService.labels = [];
    this.graficosService.data = [];
    this.lineas = [];
    try {
      const resp = await this.tiposGastosSerivce.getgastosToPromise();
      this.tiposGastosSerivce.tiposGastos = resp;

      for (const tipo of resp) {
        this.graficosService.labels.push(tipo.descripcion);
        this.graficosService.data.push(0);
      }
      this.lineas =
        await this.linaAnticiposService.syncGetLineasAnriciposToPromise(
          this.adelantoViaticosService.adelantoViatico.id
        );

      this.adelantoViaticosService.gastos =
        await this.adelantoViaticosService.syncGetGastosAnticipo(
          this.adelantoViaticosService.adelantoViatico.id
        );
      await this.loadGastos();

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
    } catch (error) {
      // Handle error as needed
      await this.alertasService.loadingDissmiss();
    }
  }

  async loadGastos() {
    this.p = 0;
    this.ra = 0;
    this.a = 0;
    this.r = 0;
    this.i = 0;
    this.gastos = this.adelantoViaticosService.gastos;
    if (this.adelantoViaticosService.gastos.length === 0) {
      await this.alertasService.loadingDissmiss();
    }
    for (const gasto of this.adelantoViaticosService.gastos) {
      let indexG = this.tiposGastosSerivce.tiposGastos.findIndex(
        (e) => e.tipo == gasto.tipO_GASTO
      );

      switch (gasto.estado) {
        case 'I':
          this.i += 1;
          break;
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

      if (indexG >= 0) {
        let i = this.graficosService.labels.findIndex(
          (e) => e == this.tiposGastosSerivce.tiposGastos[indexG].descripcion
        );

        if (i >= 0) {
          this.graficosService.data[i] += 1;
        }
      }
    }
    this.loadData();
  }

  get requiereAdjunto() {
    const flujo = this.flujos.find(
      (f) =>
        f.id ===
        this.adelantoViaticosService.adelantoViatico.iD_FLUJO_APROBACION
    );
    return flujo?.requierE_ADJUNTO ?? false;
  }

  async notificarAprobadores() {
    if (this.aprobadores.length == 0)
      return this.alertasService.message(
        'Control de Viáticos',
        'Lo sentimos, no se pude notiticar a los aprobadores, no hay aprobadores configurados.'
      );
    this.alertasService.presentaLoading('Notificando Aprobadores...');
    this.alertasService.presentaLoading('Actualizando estado del anticipo...');
    this.adelantoViaticosService.adelantoViatico.estado = 'RA';
    await this.adelantoViaticosService
      .syncPuttAdelantoViaticosToPromise(
        this.adelantoViaticosService.adelantoViatico
      )
      .then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();
          console.log('aprobadores', this.aprobadores);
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

            let i = this.usuariosService.usuarios.findIndex(
              (e) => e.id == aprobador.iD_USUARIO
            );
            console.log(
              'aprobador',
              aprobador,
              'usuarios',
              this.usuariosService.usuarios,
              'i',
              i
            );
            if (i >= 0) {
              await this.notificacionesService.syncPostNotificacionToPromise(
                notificacion
              );

              let usuario = this.usuariosService.usuarios[i];
              let email = {
                toEmail: usuario.correo,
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
              console.log('email', email);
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
    console.log('liquidacionAnticipo');
    if (this.lineas.length != this.lineas.filter((e) => e.estado == 'A').length)
      return this.alertasService.message(
        'Control de Viáticos',
        'Lo sentimos debes de aprobar todas las lineas antes de proceder!..'
      );

    this.isOpen = true;
    localStorage.setItem(
      'adelantoViatico',
      JSON.stringify(this.adelantoViaticosService.adelantoViatico)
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
    this.cargarGastos();
  }

  async generarPdf() {
    let cuentasGastos = await this.companiasService.syncGetCompaniaCuentaGastos(
      this.adelantoViaticosService.adelantoViatico.coD_COMPANIA
    );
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
    const logoUrl = 'assets/coris.logo.png'; // Replace with actual logo URL
    const pdf = await this.pdfService.generateGeneralExpenseReport(
      logoUrl,
      sampleExpenseData
    );
    pdf.create().download('Liquidacion de gastos.pdf');
  }

  async generarPdfUsuario(item: any) {
    let cuentasGastos = await this.companiasService.syncGetCompaniaCuentaGastos(
      this.adelantoViaticosService.adelantoViatico.coD_COMPANIA
    );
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
    const logoUrl = 'assets/coris.logo.png'; // Replace with actual logo URL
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
    this.comentatiosProcesosService
      .syncPostComentarioProcesoToPromise(this.comentario)
      .then(
        (resp) => {
          this.cargarComentarios();
        },
        (error) => {}
      );
  }

  async eliminarComentario(comentario) {
    await this.comentatiosProcesosService.syncDeleteComentarioProcesoToPromise(
      comentario.id
    );
    this.cargarComentarios();
  }

  async cargarAduntos() {
    this.adjuntos = [];
    for (let i = 0; i < this.gastos.length; i++) {
      let gasto = this.gastos[i];
      let adjuntos =
        await this.adjuntosProcesosService.syncGetAdjuntosByIdProcesoToPromise(
          gasto.id,
          'GAL'
        );
      let adjuntoaAnticipo =
        await this.adjuntosProcesosService.syncGetAdjuntosByIdProcesoToPromise(
          gasto.id,
          'GA'
        );
      if (adjuntos.length > 0) {
        this.adjuntos = this.adjuntos.concat(adjuntos);
      }
      if (adjuntoaAnticipo.length > 0) {
        this.adjuntos = this.adjuntos.concat(adjuntoaAnticipo);
      }
    }
  } //

  // Handle file input change (when selecting a file)
  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];

    if (file) {
      this.previewFile(file);
    }
  }

  // Helper method to preview the selected file
  private previewFile(file: File): void {
    const reader = new FileReader();
    reader.onload = () => {
      //   this.imagePreview = reader.result; // Set the preview image data
    };
    reader.readAsDataURL(file);
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
    this.selectedFileName = this.selectedFile.name;

    this.adjunto.iD_REFERENCIA =
      this.adelantoViaticosService.adelantoViatico.id;
    this.adjunto.nombrE_ADJUNTO = this.selectedFileName;
    this.adjunto.etiqueta =
      new Date().getTime() +
      new Date().getMinutes() +
      new Date().getSeconds() +
      new Date().getMilliseconds() +
      '.' +
      this.selectedFile.name.split('.').pop();
    this.upload();
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    // Revert the visual changes done in onDragOver
  }

  onDrop(event: any): void {
    event.preventDefault();
    event.stopPropagation();
    this.selectedFile = event.dataTransfer.files[0];
    this.selectedFileName = this.selectedFile.name;
    this.adjunto.iD_REFERENCIA =
      this.adelantoViaticosService.adelantoViatico.id;
    this.adjunto.nombrE_ADJUNTO = this.selectedFileName;
    this.adjunto.etiqueta =
      new Date().getTime() +
      new Date().getMinutes() +
      new Date().getSeconds() +
      new Date().getMilliseconds() +
      '.' +
      this.selectedFile.name.split('.').pop();
    // Call the upload method or any other action you want to perform
    this.upload();
  }

  async upload() {
    console.log(this.selectedFile, 'selectedFile');
    if (!this.selectedFile) {
      return;
    }

    const formData = new FormData();
    // Create a new Blob object using the file's content, preserving the file type
    const fileBlob = this.selectedFile.slice(
      0,
      this.selectedFile.size,
      this.selectedFile.type
    );
    // Create a new File object with the desired name and append it to FormData
    //const newFileName = this.gasto.imagen ; //  `${this.articulo.Articulo}.${this.selectedFile.name.split('.').pop()}`;
    const newFile = new File([fileBlob], this.adjunto.etiqueta, {
      type: this.selectedFile.type,
    });
    formData.append('file', newFile);
    // Adjust the URL to your server's file upload endpoint
    await this.adjuntosProcesosService.syncPostAdjuntoProcesoToPromise(
      this.adjunto
    );
    console.log('this.adjunto', this.adjunto);
    this.http
      .post(
        environment.companyDomainApi + '/cargar/archivo/' + 'CGW/Adjuntos/',
        formData
      )
      .subscribe({
        next: (response) => {
          this.imagenAnterior = null;
          console.log('response', response);
          this.adjunto = {
            id: null,
            iD_USUARIO: this.usuariosService.usuario.id,
            iD_REFERENCIA: null,
            proceso: 'GA',
            nombrE_ADJUNTO: null, // Asignamos el nuevo nombre
            etiqueta: null, // Asignamos la etiqueta
            fecha: new Date(),
          };
          this.cargarAduntos();
        },
        error: (error) => {
          console.log('error', error);
        },
      });
  }

  async deleteLineaAnticipo(item) {
    console.log(
      'item',
      item,
      'an',
      this.adelantoViaticosService.adelantoViatico
    );
    await this.alertasService.presentaLoading('Eliminando linea...');

    await this.lineasAnticiposService.syncDeleteLineaAnticipoToPromise(item.id);
    this.actualizarAnticip();
  }
  async gastoDetalle(nuevoGasto) {
    const modal = await this.modalCtrl.create({
      component: EditarGastoPage,
      cssClass: 'ui-modal',
      mode: 'md',
      componentProps: {
        nuevoGasto: nuevoGasto,
      },
    });

    modal.present();
    const { data } = await modal.onWillDismiss();
    this.loadGastos();
  }

  async actualizarAnticip() {
    let anticipo: any =
      await this.adelantosService.syncGetAdelantoViaticoIDToPromise(
        this.adelantoViaticosService.adelantoViatico.id
      );
    anticipo = anticipo.length > 0 ? anticipo[0] : [];
    if (anticipo) {
      anticipo.monto = 0;
      anticipo.utilizado = 0;
      anticipo.restante = 0;
      anticipo.excedente = 0;
      let lineas =
        await this.lineasAnticiposService.syncGetLineasAnriciposToPromise(
          this.adelantoViaticosService.adelantoViatico.id
        );

      for (let l = 0; l < lineas.length; l++) {
        anticipo.monto += lineas[l].monto;
        anticipo.utilizado += lineas[l].utilizado;
        anticipo.restante += lineas[l].restante;
        anticipo.excedente += lineas[l].excedente;
      }

      await this.adelantosService.syncPuttAdelantoViaticosToPromise(anticipo);
      console.log('anticipo', anticipo, 'lineas', lineas);
    }
    console.log('anticipo', anticipo);
        await this.alertasService.loadingDissmiss();
   this.cargarDatos();

  }

  async listaColaboradores() {
    console.log('lineas', this.lineas)
    const modal = await this.modalCtrl.create({
      component: ListaUsuariosPage,
      cssClass: 'ui-modal',
      componentProps: {
        sucursal: this.adelantoViaticosService.adelantoViatico.iD_SUCURSAL,
      },
    });

    modal.present();
    const { data } = await modal.onWillDismiss();
    if (data != undefined) {
      await this.alertasService.presentaLoading('Registrando lineas...');
      console.log(data);
      for (let u = 0; u < data.length; u++) {
        const linea: LineaAnticipo = {
          id: null,
          iD_ANTICIPO: this.adelantoViaticosService.adelantoViatico.id,
          correO_ENVIADO: 0,
          estado: 'X',
          usuario: data[u].usuario,
          iD_BANCO: data[u].iD_BANCO,
          cuentA_BANCO: data[u].cuentA_BANCO,
          monto: 0,
          utilizado: 0,
          restante: 0,
          excedente: 0,
          observaciones: '',
        };
     let index = this.lineas.findIndex( l => l.usuario === linea.usuario);
     if(index < 0){
         await this.lineasAnticipoService.syncPostLineaAnticipoToPromise(linea);
     }
      }
      this.actualizarAnticip();
    }
  }

  async  actualizaranticipo(){
      await this.alertasService.presentaLoading('Actualizando anticipo...');
        await this.adelantoViaticosService
      .syncPuttAdelantoViaticosToPromise(
        this.adelantoViaticosService.adelantoViatico
      ).then( async (resp) => {
        await this.alertasService.loadingDissmiss();
          await this.alertasService.message(
          environment.appName,
          'Anticipo actualizado!...'
        )
      }, async (error) => {
        await this.alertasService.loadingDissmiss();
        await this.alertasService.message(
          environment.appName,
          'Lo sentimos algo salio mal!...'
        )
      })
  }

    generarPdf2(item:any){
      console.log('item',item, this.usuariosService.usuarios, this.adjuntos);
      let usuario = this.usuariosService.usuarios.find( u => u.usuario == item.usuario);
    const funcionario = {
  nombre: usuario.nombre + ' ' + usuario.apellido,
  identificacion:  usuario.usuario,
//puesto: 'Ejecutivo de ventas',
// departamento: 'HORECA',
// ruta: '19',
  motivo: 'VIATICOS',
  fechaSalida:  this.adelantoViaticosService.adelantoViatico.fechA_INICIAL.split('T')[0],
  fechaLlegada:  this.adelantoViaticosService.adelantoViatico.fechA_FINAL.split('T')[0],
// localidad: 'MONTEVERDE-PUNTARENAS',
  //tarjeta: '4951'
};
console.log('this.gastos', this.gastos,'adjuntos', this.adjuntos);


    this.pdfService.generatePDFIslena(
      funcionario,this.gastos.filter( g => g.usuario == usuario.usuario),
      this.adjuntos.filter( g => g.iD_USUARIO == usuario.id)
    );
  }

}
