import { Component } from '@angular/core';
import {
  MenuController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AlertasService } from '../../services/alertas.service';
import { GastosService } from '../../services/gastos.service';
import { UsuariosService } from '../../services/usuarios.service';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { format } from 'date-fns';
import { LineaAnticipo, adelantoViaticos } from '../../models/adelantoViaticos';
import { AdelantoViaticosService } from 'src/app/services/adelanto-viaticos.service';
import { Router } from '@angular/router';
import { VistassService } from 'src/app/services/vistas.service';
import { UsuarioExactus } from 'src/app/models/usuarios';
import { ListaUsuariosPage } from '../lista-usuarios/lista-usuarios.page';
import { LineasAnticiposService } from 'src/app/services/lineas-anticipos.service';
import {
  ONE_Asiento_Diario,
  ONE_Diario,
  ONE_MOVDIR,
} from 'src/app/models/procesoContable';
import { ProcesoContableService } from 'src/app/services/proceso-contable.service';
import { Notificaciones } from 'src/app/models/notificaciones';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { CompaniasService } from 'src/app/services/companias.service';
import { CierreContableService } from 'src/app/services/cierre-contable.service';
import { SolicitudesService } from 'src/app/services/solicitudes.service';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { BancosService } from 'src/app/services/bancos.service';
import { FlujoAnticiposService } from '../../services/flujo-anticipos.service';
import { CuentasBancosService } from 'src/app/services/cuentas-bancos.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { environment } from 'src/environments/environment';
import { AprobadoresService } from 'src/app/services/aprobadores.service';

@Component({
  selector: 'app-registro-anticipos',
  templateUrl: './registro-anticipos.page.html',
  styleUrls: ['./registro-anticipos.page.scss'],
})
export class RegistroAnticiposPage {
  usuarios: any[] = [];
  editing = {};
  rows = [];
  columns = [];
  temp = [];
  adelantoViatico: adelantoViaticos = {
    id: null,
    cREADO_POR: null,
    mODIFICADO_POR: null,
    estado: 'P',
    iD_SUCURSAL: null,
    tipO_LIQUIDACION: 'SM',
    iD_CUENTA_CREDITO: null,
    iD_CUENTA_DEBITO: null,
    iD_FLUJO_APROBACION: null,
    fecha: new Date(),
    fechA_INICIAL: new Date(),
    fechA_FINAL: new Date(),
    asientO_APERTURA: null,
    asientO_CIERRE: null,
    detalle: null,
    fechA_TRANSACCION: new Date(),
    numerO_TRANSACCION: null,
    moneda: 'C',
    monto: 0,
    utilizado: 0,
    restante: 0,
    excedente: 0,
    observaciones: null,
    lineas: 0,
    ultimA_FECHA_MODIFICACION: new Date(),
  };
  formatoFecha = new Date(format(new Date(), 'yyy/MM/dd')).toISOString();
  usuariosAnticipo: UsuarioExactus[] = [];
  multi: any = 'multi';

  sucursales: any[] = [];

  flujos: any[] = [];

  aprobadores = [];
  listaUsuarios = [];
  usuarioAprobador = false;
  cuentasBancos: any[] = [];
  cuentasAnticipos: any[] = [];
  centroCosto = null;
  currentStepOpen = true;
  currentStep = null;
  solicitudes: any[] = [];
  solicitudesEnProceso: any[] = [];
  constructor(
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public gastosService: GastosService,
    public usuariosService: UsuariosService,
    public popOverCtrl: PopoverController,
    public adelantoViaticosService: AdelantoViaticosService,
    public router: Router,
    public vistasService: VistassService,
    public lineasAnticipoService: LineasAnticiposService,
    public procesoContableService: ProcesoContableService,
    public notificacionesService: NotificacionesService,
    public companiasService: CompaniasService,
    public cierreContableService: CierreContableService,
    public solicitudesService: SolicitudesService,
    public sucursalesService: SucursalesService,
    public bancosService: BancosService,
    public fjujoAprobacionesService: FlujoAnticiposService,
    public cuentasBancosService: CuentasBancosService,
    public centroCostosService: UsuarioCentrosCostosService,
    public menuCtrl: MenuController,
    public aprobadoresService: AprobadoresService
  ) {}

  async cargarsolicitudes() {
    this.solicitudes = [];
    let solicitudes: any[] =
      await this.solicitudesService.syncGetSolicitudesPendientesToPromise(
        'A',
        'A'
      );
    this.solicitudes = solicitudes;
  }
  async cargarFlujos() {
    let flujos: any =
      await this.fjujoAprobacionesService.syncGetFlujoAprobacionesSucursalesProcesoToPromise(
        this.adelantoViatico.iD_SUCURSAL,
        'GA'
      );
    if (flujos.length == 0) {
      flujos =
        await this.fjujoAprobacionesService.syncGetFlujoAprobacionesSucursalesProcesoToPromise(
          1,
          'GA'
        );
    }
    this.flujos = flujos.sort(
      (a, b) => a.niveL_APROBACION - b.niveL_APROBACION
    );
    if (this.flujos.length > 0) {
      console.log('his.flujos', this.flujos);
      this.currentStep = this.flujos[0].id;
      this.adelantoViatico.iD_FLUJO_APROBACION = this.currentStep;
    }
    await this.cargarAprobadores();

    if (this.adelantoViaticosService.clonar) {
      this.adelantoViatico.iD_SUCURSAL =
        this.adelantoViaticosService.clonar.adelantoViatico.iD_SUCURSAL;
      this.adelantoViatico.iD_CUENTA_CREDITO =
        this.adelantoViaticosService.clonar.adelantoViatico.iD_CUENTA_CREDITO;
      this.adelantoViatico.iD_CUENTA_DEBITO =
        this.adelantoViaticosService.clonar.adelantoViatico.iD_CUENTA_DEBITO;
      this.adelantoViatico.moneda =
        this.adelantoViaticosService.clonar.adelantoViatico.moneda;
      this.adelantoViatico.monto =
        this.adelantoViaticosService.clonar.adelantoViatico.monto;
      for (
        let c = 0;
        c < this.adelantoViaticosService.clonar.lineas.length;
        c++
      ) {
        if (this.adelantoViaticosService.clonar) {
          console.log('clonar', this.adelantoViaticosService.clonar);
          let usuarioIndex = this.usuariosService.usuarios.findIndex(
            (e) =>
              e.usuario == this.adelantoViaticosService.clonar.lineas[c].usuario
          );
          console.log(
            'this.usuariosService.usuarios',
            this.usuariosService.usuarios
          );
          console.log(
            ' this.adelantoViaticosService.clonar.lineas[c]',
            this.adelantoViaticosService.clonar.lineas[c]
          );
          if (usuarioIndex >= 0) {
          }
          let usuario = {
            iD_USUARIO: this.usuariosService.usuarios[usuarioIndex].id,
            nombre: this.usuariosService.usuarios[usuarioIndex].nombre,
            clave: this.usuariosService.usuarios[usuarioIndex].clave,
            cia: this.adelantoViaticosService.clonar.lineas[c].iD_SUCURSAL,
            seleccionado: true,
            monto: this.adelantoViaticosService.clonar.lineas[c].monto,
          };
          this.cargarUsuarios([usuario]);
        }
      }
    }
  }

  async cargarAprobadores() {
        this.aprobadores = [];
    this.aprobadores =
      await this.aprobadoresService.syncGetAprobadoresProcesoToPromise(
        this.currentStep
      );
    this.listaUsuarios = [];
    for (let a = 0; a < this.aprobadores.length; a++) {
      let indexU = this.usuariosService.usuarios.findIndex(
        (u) => u.id === this.aprobadores[a].iD_USUARIO
      );
      if (indexU >= 0) {
        this.listaUsuarios.push(this.usuariosService.usuarios[indexU]);
      }
    }
  }
  toggleMenu() {
    this.menuCtrl.toggle('solicitudes-menu');
  }
  updateSelection($event) {}
  updateValue($event) {
    setTimeout(() => {
      this.actualizarTotales();
    }, 1500);
  }

  agregarSolicitudes() {
    let validarSeleccionados = this.solicitudes.filter(
      (s) => s.seleccionado
    ).length;
    if (validarSeleccionados <= 0) {
      this.alertasService.message(
        environment.appName,
        'Debes de seleccionar al menos una solicitud para continuar.'
      );
      return;
    }
    for (let i = 0; i < this.solicitudes.length; i++) {
      if (this.solicitudes[i].seleccionado) {
        let solicitud = { ...this.solicitudes[i] };
        this.usuarioSolicitud(solicitud);
        this.solicitudesEnProceso.push(solicitud);
        this.solicitudes.splice(i, 1);
      }
    }
    this.toggleMenu();
  }
  usuarioSolicitud(solicitud) {
    let usuarioIndex = this.usuariosService.usuarios.findIndex(
      (e) => e.id == solicitud.iD_USUARIO
    );
    if (usuarioIndex >= 0) {
      let usuario = {
        iD_USUARIO: solicitud.iD_USUARIO,
        nombre: this.usuariosService.usuarios[usuarioIndex].nombre,
        clave: this.usuariosService.usuarios[usuarioIndex].clave,
        cia: solicitud.iD_SUCURSAL,
        seleccionado: true,
        monto: solicitud.montO_APROBADO,
      };
      this.cargarUsuarios([usuario]);
    }
  }
  async cargarBancos() {
    this.cuentasBancos = [];
    let cuentasBancos: any =
      await this.cuentasBancosService.syncGetCuentasBancosToPromise();
    let sucursal = this.sucursales.find(
      (s) => s.value == this.adelantoViatico.iD_SUCURSAL
    );
    let centroCosto =
      await this.centroCostosService.syncGetCentrosDeCostoToPromise(
        'S',
        this.adelantoViatico.iD_SUCURSAL
      );
    if (centroCosto.length > 0) {
      this.centroCosto = centroCosto[0].centrO_COSTO;
    }
    this.cuentasBancos = cuentasBancos
      .filter(
        (item) =>
          (item.iD_SUCURSAL == 1 &&
            item.iD_MONEDA == this.adelantoViatico.moneda &&
            item.iD_TIPO_CUENTA === 'B') ||
          (item.iD_TIPO_CUENTA === 'B' &&
            item.iD_SUCURSAL == this.adelantoViatico.iD_SUCURSAL &&
            item.iD_MONEDA == this.adelantoViatico.moneda) ||
          (item.iD_TIPO_CUENTA === 'B' &&
            sucursal.code == 'ALL' &&
            item.iD_MONEDA == this.adelantoViatico.moneda)
      ) // Filter first to keep only valid items
      .map((item) => ({
        value: item.id,
        label: item.nombrE_CUENTA,
        account: item.numerO_CUENTA,
      }));

    this.cuentasAnticipos = cuentasBancos
      .filter(
        (item) =>
          (item.iD_SUCURSAL == 1 &&
            item.iD_MONEDA == this.adelantoViatico.moneda &&
            item.iD_TIPO_CUENTA === 'A') ||
          (item.iD_TIPO_CUENTA === 'A' &&
            item.iD_SUCURSAL == this.adelantoViatico.iD_SUCURSAL &&
            item.iD_MONEDA == this.adelantoViatico.moneda) ||
          (item.iD_TIPO_CUENTA === 'A' &&
            sucursal.code == 'ALL' &&
            item.iD_MONEDA == this.adelantoViatico.moneda)
      ) // Filter first to keep only valid items
      .map((item) => ({
        value: item.id,
        label: item.nombrE_CUENTA,
        account: item.numerO_CUENTA,
      }));
  }

  actualizarTotales() {
    this.adelantoViatico.monto = 0;
    this.usuarios.forEach((u) => {
      this.adelantoViatico.monto += Number(u.monto);
    });
  }

  ionViewWillEnter() {
    this.cargarDatos();
    this.cargarsolicitudes();
  }

  obtenerFechaCorte() {
    let currentDate = this.adelantoViatico.fechA_INICIAL;
    let date = currentDate.getDay();
    let daysToSunday = 7 - date;
    return new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + daysToSunday
    );
  }
  async listaColaboradores() {
    const modal = await this.modalCtrl.create({
      component: ListaUsuariosPage,
      cssClass: 'ui-modal',
      componentProps: {
        sucursal: this.adelantoViatico.iD_SUCURSAL,
      },
    });

    modal.present();
    const { data } = await modal.onWillDismiss();
    if (data != undefined) {
      this.cargarUsuarios(data);
    }
  }

  async cargarUsuarios(usuarios: any[]) {
    let usuariosDB = await this.usuariosService.syncGetUsuariosToPromise();
    console.log('usuarios', usuarios, 'usuariosDB', usuariosDB);
    //this.listaUsuarios = usuariosDB;
    this.rows = [];
    usuarios.forEach((usuario, index) => {
      let i = this.usuarios.findIndex(
        (e) => e.usuario == usuario.usuario || e.id == usuario.iD_USUARIO
      );
      if (i < 0) {
        usuario.monto = usuario.monto ? usuario.monto : 0;
        let ui = usuariosDB.findIndex(
          (e) => e.usuario == usuario.usuario || e.id == usuario.iD_USUARIO
        );
        if (ui >= 0) {
          usuario.nombre =
            usuariosDB[ui].nombre + ' ' + usuariosDB[ui].apellido;
          usuario.usuario = usuariosDB[ui].usuario;
          this.usuarios.push(usuario);
        }
      }

      if (usuarios.length - 1 == index) {
        this.usuarios.forEach((usuario, index) => {
          this.rows.push(usuario);
          if (this.usuarios.length - 1 == index) {
            //this.rows = this.usuarios
            this.temp = [...this.rows];
            this.actualizarTotales();
          }
        });
      }
    });
  }

  regresar() {
    this.router.navigateByUrl('/inicio/control-anticipos');
  }
  cargarDatos() {
    let fecha = new Date(this.formatoFecha);
    let diaSemana = fecha.getDay();
    let diferencia = fecha.getDate() - diaSemana + (diaSemana === 0 ? -6 : 1); // si es domingo, restamos 6 días para llegar al lunes anterior

    this.adelantoViatico.fechA_INICIAL = new Date(fecha.setDate(diferencia));
    this.adelantoViatico.fechA_FINAL = this.obtenerFechaCorte();
    this.adelantoViatico.fechA_TRANSACCION = new Date(this.formatoFecha);
    this.cargarSucursales();
  }
  cerrarModal() {
    this.modalCtrl.dismiss();
  }

  borrarElemento(row) {
    this.adelantoViatico.monto -= Number(row.monto);
    let i = this.rows.findIndex((e) => e.usuario == row.usuario);
    if (i >= 0) {
      let u = this.usuarios.findIndex((e) => e.usuario == row.usuario);
      if (u >= 0) {
        this.usuarios.splice(u, 1);
      }
      this.rows.splice(i, 1);
      //  this.cargarUsuarios(this.usuarios);
    }
  }
  borrarDatos() {
    this.formatoFecha = new Date(format(new Date(), 'yyy/MM/dd')).toISOString();

    this.adelantoViatico = {
      id: null,
      cREADO_POR: null,
      mODIFICADO_POR: null,
      estado: 'P',
      iD_SUCURSAL: null,
      tipO_LIQUIDACION: 'SM',
      iD_CUENTA_CREDITO: null,
      iD_CUENTA_DEBITO: null,
      iD_FLUJO_APROBACION: 1,
      fecha: new Date(),
      fechA_INICIAL: new Date(),
      fechA_FINAL: new Date(),
      asientO_APERTURA: null,
      asientO_CIERRE: null,
      detalle: null,
      fechA_TRANSACCION: new Date(),
      numerO_TRANSACCION: null,
      moneda: 'C',
      monto: 0,
      utilizado: 0,
      restante: 0,
      excedente: 0,
      observaciones: null,
      lineas: 0,
      ultimA_FECHA_MODIFICACION: new Date(),
    };
    this.usuarios = [];
    this.adelantoViatico.iD_SUCURSAL = null;
    this.adelantoViaticosService.solicitudes = [];
    this.cargarDatos();
  }
  async cargarSucursales() {
    let sucursales = await this.sucursalesService.syncGetSucursalesToPromise();
    let idSucursal = this.usuariosService.usuario.iD_SUCURSAL;
    this.adelantoViatico.iD_SUCURSAL = idSucursal;

    if (idSucursal == 1) {
      this.sucursales = sucursales.map((item) => ({
        value: item.id,
        label: item.nombrE_SUCURSAL,
        code: item.codigO_SUCURSAL,
      }));
    } else {
      this.sucursales = sucursales
        .filter((s) => s.id == idSucursal)
        .map((item) => ({
          value: item.id,
          label: item.nombrE_SUCURSAL,
          code: item.codigO_SUCURSAL,
        }));
    }

    // this.cargarUsuarios(this.usuarios);
    this.cargarFlujos();
    this.cargarBancos();
  }

  updateSucursal($event) {
    this.adelantoViatico.iD_SUCURSAL = $event.value;
    this.cargarBancos();
    this.cargarFlujos();
  }

  updateCuentaBanco($event) {
    this.adelantoViatico.iD_CUENTA_CREDITO = $event.value;
  }
  updateCuentaAnticipo($event) {
    this.adelantoViatico.iD_CUENTA_DEBITO = $event.value;
  }

  async fecha(identificador: string) {
    let nuevaFecha = null;

    switch (identificador) {
      case 'fechaInicial':
        nuevaFecha = this.adelantoViatico.fechA_INICIAL?.toISOString();
        break;
      case 'fechaTransaccion':
        nuevaFecha = this.adelantoViatico.fechA_TRANSACCION?.toISOString();
        break;
      case 'fechaFin':
        nuevaFecha = this.adelantoViatico.fechA_FINAL?.toISOString();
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
          const diaInicial = new Date(this.formatoFecha).getDay();
          if (diaInicial === 0 || diaInicial === 6) {
            this.alertasService.message(
              environment.appName,
              'La fecha inicial no puede ser sábado ni domingo.'
            );
            return;
          }
          this.adelantoViatico.fechA_INICIAL = new Date(this.formatoFecha);
          break;

        case 'fechaTransaccion':
          this.adelantoViatico.fechA_TRANSACCION = new Date(this.formatoFecha);
          break;

        case 'fechaFin':
          const diaFin = new Date(this.formatoFecha).getDay();
          if (diaFin != 0) {
            this.alertasService.message(
              environment.appName,
              'La fecha final debe ser un domingo.'
            );
            return;
          }
          this.adelantoViatico.fechA_FINAL = new Date(this.formatoFecha);
          break;
      }
    }
  }

  borrarUsuario(i) {
    this.usuarios.splice(i, 1);
  }

  selectAll($event) {}
  incrementarMonto(usuario: UsuarioExactus, $event) {
    usuario.monto = $event.detail.value;
    this.adelantoViatico.monto += usuario.monto;
    this.actualziarTotales();
  }
  actualziarTotales() {
    this.adelantoViatico.monto = 0;
    this.usuarios.forEach((usuario) => {
      this.adelantoViatico.monto += Number(usuario.monto);
    });
  }

  incrementString(paquete: string, str: string): string {
    let prefix = paquete; // get the first two letters

    if (!str) {
      return prefix + '00000001';
    }
    let numberPart = str.substring(2); // get the number part

    // Use regex to extract leading zeros and the numeric part
    const regexResult = numberPart.match(/^0*(\d+)$/);

    if (regexResult) {
      let number = parseInt(regexResult[1]); // convert the numeric part to a number
      number++; // increment the number

      // Convert the incremented number back to a string and pad with leading zeros
      let newNumberPart = number.toString().padStart(numberPart.length, '0');

      return prefix + newNumberPart;
    } else {
      // If the number part doesn't match the expected format, return an error or handle it as needed
      return this.incrementString(paquete, str);
    }
  }

  async generarPost() {
    const {
      monto,
      detalle,
      iD_SUCURSAL,
      fechA_INICIAL,
      fechA_FINAL,
      numerO_TRANSACCION,
    } = this.adelantoViatico;

    let validacionFechas = this.isValidTipo(
      this.adelantoViatico.fechA_INICIAL,
      this.adelantoViatico.fechA_FINAL,
      this.adelantoViatico.tipO_LIQUIDACION
    );
    // if (!validacionFechas) {
    //   this.alertasService.message(
    //     environment.appName,
    //     'El rango de fechas no es válido para el tipo de liquidación especificado.'
    //   );
    //   return;
    // }

    // Validation checks
    const validationErrors = [
      {
        condition: this.flujos.length == 0,
        message: 'Se debe de crear un flujo de proceso antes de continuar!',
      },
      {
        condition: !this.adelantoViatico.iD_CUENTA_CREDITO,
        message: 'La cuenta banco es requerida para continuar!.',
      },
      {
        condition: !this.adelantoViatico.iD_CUENTA_DEBITO,
        message: 'La cuenta adelanto es requerida para continuar!.',
      },

      {
        condition: !this.centroCosto,
        message: 'El centro de costo es requerido!',
      },
      { condition: !detalle, message: 'Debes de agregar una justificacion' },
      {
        condition: !fechA_INICIAL,
        message: 'Debes de seleccionar una fecha inicial',
      },
      {
        condition: !fechA_FINAL,
        message: 'Debes de seleccionar una fecha final',
      },
      {
        condition: this.rows.length === 0,
        message: 'Debes de agregar al menos un usuario',
      },
      { condition:  this.rows.filter( (r:any) => r.monto == 0 ||  r.monto < 0).length > 0, message: 'Hay usuarios con un monto inválido. Todos los montos deben ser mayores a cero.' },
    ];
    let sucursal = this.sucursales.find(
      (s) => s.value === this.adelantoViatico.iD_SUCURSAL
    );

    if (!sucursal) {
      this.alertasService.message(
        environment.appName,
        'La sucursal seleccionada no es válida. Selecciona una diferente para continuar.'
      );
      return;
    }

    for (const error of validationErrors) {
      if (error.condition) {
        return this.showAlert(environment.appName, error.message);
      }
    }
    if (this.listaUsuarios.length > 0) {
      let indexU = this.listaUsuarios.findIndex(
        (u) => u.id === this.usuariosService.usuario.id
      );
      if (indexU < 0) {
        return this.showAlert(
          environment.appName,
          'Solamente un aprobador puede crear el anticipo!'
        );
      }
    }
    try {
      // Start the process
      this.alertasService.presentaLoading('Guardando Datos...');
      let indexFlujos = this.flujos.findIndex(
        (f) => Number(f.id) === Number(this.adelantoViatico.iD_FLUJO_APROBACION)
      );
      console.log(
        'indexFlujos',
        indexFlujos,
        this.flujos,
        this.adelantoViatico
      );
      if (indexFlujos >= 0 && indexFlujos < this.flujos.length - 1) {
        // Also fixed the bounds check
        this.adelantoViatico.iD_FLUJO_APROBACION =
          this.flujos[indexFlujos + 1].id;
      }
      // Generate asiento number
      const paquete = 'CB';
      let sucursal = this.sucursales.find((c) => c.value === iD_SUCURSAL);
      const consecutivo =
        await this.adelantoViaticosService.syncGetUltimoConsecutivo(
          sucursal.label,
          paquete
        );

      const numAsiento = this.incrementString(
        paquete,
        consecutivo ? consecutivo.asiento : null
      );

      // Prepare data for saving
      this.prepareDataForSaving(numAsiento);

      // Update all requests
      await this.updateSolicitudes(numAsiento);

      // Post the adelanto
      let anticipo: any = await this.createAdelantoViatico();
      this.actualizarSolicitudesEnProceso(anticipo.id, numAsiento);
      this.completarPost(anticipo.id, paquete, numAsiento, sucursal.label);
    } catch (error) {
      this.alertasService.loadingDissmiss();
      this.alertasService.message(
        environment.appName,
        'Lo sentimos algo salio mal...'
      );
    }
  }

  async actualizarSolicitudesEnProceso(idAnticipo, numAsiento) {
    for (let i = 0; this.solicitudesEnProceso.length; i++) {
      let solicitud = { ...this.solicitudesEnProceso[i] };
      solicitud.estado = 'F';
      solicitud.iD_APROBACION_SOLICITUD = idAnticipo;
      solicitud.referencia = numAsiento;
      solicitud.editadO_POR = this.usuariosService.usuario.usuario;
      solicitud.completadO_POR = this.usuariosService.usuario.usuario;
      await this.solicitudesService.syncPutSolicitudToPromise(solicitud);
      if (i === this.solicitudesEnProceso.length - 1) {
        this.solicitudesEnProceso = [];
      }
    }
  }

  // Helper to show an alert
  private showAlert(title: string, message: string) {
    this.alertasService.message(title, message);
  }

  // Prepares adelantoViatico data for saving
  private prepareDataForSaving(numAsiento: string) {
    this.adelantoViatico.cREADO_POR = this.usuariosService.usuario.id;
    this.adelantoViatico.mODIFICADO_POR = this.usuariosService.usuario.id;
    this.adelantoViatico.lineas = this.usuarios.length;
    this.adelantoViatico.restante = this.adelantoViatico.monto;
    this.adelantoViatico.asientO_APERTURA = numAsiento;
  }

  // Update all solicitudes
  private async updateSolicitudes(numAsiento: string) {
    const updatePromises =
      this.adelantoViaticosService.solicitudesActualizar.map(
        (solicitud: any) => {
          solicitud.estado = 'F';
          solicitud.asiento = numAsiento;
          solicitud.editadO_POR = this.usuariosService.usuario.usuario;
          solicitud.completadO_POR = this.usuariosService.usuario.usuario;
          return this.solicitudesService.syncPutSolicitudToPromise(solicitud);
        }
      );

    // Wait for all updates to finish
    await Promise.all(updatePromises);
  }

  // Create adelanto viatico
  private async createAdelantoViatico() {
    // Await the response from the service call and return it
    const resp =
      await this.adelantoViaticosService.syncPostAdelantoViaticosToPromise(
        this.adelantoViatico
      );

    // Return the response to the caller
    return resp; // This will return the created adelanto viatico object or the service response
  }

  async postMovDir() {
    let movDir: ONE_MOVDIR = {
      id: null,
      iD_SUCURSAL: this.adelantoViatico.iD_SUCURSAL,
      tipO_GASTO: 'N/D',
      tipo: 'N/D',
      suB_TIPO: 'N/D',
      fecha: this.adelantoViatico.fechA_TRANSACCION,
      monto: this.adelantoViatico.monto,
      tipO_ASIENTO: 'CB',
      paquete: 'CB',
      concepto: `Pago de viáticos +
        ${format(this.adelantoViatico.fechA_INICIAL, 'MM/dd/yyyy')} +
        ${format(this.adelantoViatico.fechA_FINAL, 'MM/dd/yyyy')}`,
      nuM_ASIENTO: this.adelantoViatico.asientO_APERTURA,
    };

    // Make sure the async operation completes before continuing
    await this.procesoContableService.syncPostMovDirToPromise(movDir);
  }

  async postAsientoDiario(paquete: string, numAsiento: string, cia: string) {
    let origen = 'CB';
    let clasE_ASIENTO = 'C';
    let tipO_ASIENTO = 'CB';
    let contabilidad = 'C';

    // Generate the asiento diario object asynchronously
    let asientoDiario: ONE_Asiento_Diario =
      await this.cierreContableService.generarAsiento(
        this.adelantoViatico.iD_SUCURSAL,
        numAsiento,
        null,
        paquete,
        tipO_ASIENTO,
        contabilidad,
        origen,
        clasE_ASIENTO,
        true,
        this.adelantoViatico.moneda,
        this.adelantoViatico.monto,
        true,
        false,
        `Anticipos Viáticos ${format(
          this.adelantoViatico.fechA_INICIAL,
          'MM/dd/yyyy'
        )}  / ${format(this.adelantoViatico.fechA_FINAL, 'MM/dd/yyyy')}`,
        cia
      );

    // Post the generated asiento diario object asynchronously
    await this.procesoContableService.syncPostAsientoDiarioToPromise(
      asientoDiario
    );
  }

  async postDiario(idAnticipo: number, numAsiento: string) {
    let cuentaBanco = this.cuentasBancos.find(
      (c) => c.value == this.adelantoViatico.iD_CUENTA_CREDITO
    );
    let cuentaAnticipo = this.cuentasAnticipos.find(
      (c) => c.value == this.adelantoViatico.iD_CUENTA_DEBITO
    );
    let consecutivoNum = 0;
    let centroCosto = this.centroCosto;
    let usuariosSinMontoAsignado = 0;
    let sucursal = this.sucursales.find(
      (s) => s.value === this.adelantoViatico.iD_SUCURSAL
    );

    // Collect all promises in an array
    const promises = this.usuarios.map(async (usuario, index) => {
      consecutivoNum++;
      if (usuario.monto == 0) {
        usuariosSinMontoAsignado += 1;
      }

      // Generate the "banco" diario entry
      let banco: ONE_Diario = await this.cierreContableService.generarDiario(
        'CB',
        this.adelantoViatico.iD_SUCURSAL,
        numAsiento,
        consecutivoNum,
        centroCosto,
        `Usuario: ${usuario.nombre} - Cedula ${
          usuario.usuario
        } - Bancos Viáticos.  ${format(
          this.adelantoViatico.fechA_INICIAL,
          'MM/dd/yyyy'
        )} / ${format(this.adelantoViatico.fechA_FINAL, 'MM/dd/yyyy')}`,
        true,
        this.adelantoViatico.moneda,
        usuario.monto,
        true,
        false,
        cuentaBanco.account,
        sucursal.code //remplazar
      );

      consecutivoNum++;

      // Generate the "anticipo" diario entry
      let diario: ONE_Diario = await this.cierreContableService.generarDiario(
        'CB',
        this.adelantoViatico.iD_SUCURSAL,
        numAsiento,
        consecutivoNum,
        centroCosto,
        `Usuario: ${usuario.nombre}- Cedula ${
          usuario.usuario
        } - Anticipo Viáticos.  ${format(
          this.adelantoViatico.fechA_INICIAL,
          'MM/dd/yyyy'
        )} / ${format(this.adelantoViatico.fechA_FINAL, 'MM/dd/yyyy')}`,
        false,
        this.adelantoViatico.moneda,
        usuario.monto,
        false,
        true,
        cuentaAnticipo.account,
        sucursal.code //remplazar
      );

      // Post the diario entries
      await this.procesoContableService.syncPostDiarioToPromise([
        banco,
        diario,
      ]);

      // Prepare the "linea" entry
      const linea: LineaAnticipo = {
        id: null,
        iD_ANTICIPO: idAnticipo,
        correO_ENVIADO: 0,
        estado: 'X',
        usuario: usuario.usuario,
        iD_BANCO: usuario.iD_BANCO,
        cuentA_BANCO: usuario.cuentA_BANCO,
        monto: usuario.monto,
        utilizado: 0,
        restante: usuario.monto,
        excedente: 0,
        observaciones: '',
      };

      // Post the linea anticipo
      await this.lineasAnticipoService.syncPostLineaAnticipoToPromise(linea);

      // Notify the user
      this.notificarUsuario(usuario.usuario, numAsiento);
      return index; // For tracking the last user
    });

    // Wait for all promises to resolve
    const results = await Promise.all(promises);

    // After all promises are done, process the last user (for the alert message)
    const lastUserIndex = results[results.length - 1];
    if (lastUserIndex === this.usuarios.length - 1) {
      this.rows = [];
      this.temp = [];
      // this.alertasService.loadingDissmiss();
      //  this.alertasService.message(environment.appName, 'El Anticipo se creó con éxito!');
    }
  }

  async completarPost(idAnticipo, paquete, numAsiento, cia: string) {
    // Call postMovDir and wait for it to complete
    await this.postMovDir();

    // Call postAsientoDiario and wait for it to complete
    await this.postAsientoDiario(paquete, numAsiento, cia);

    // Call postDiario and wait for it to complete
    await this.postDiario(idAnticipo, numAsiento);

    // After all asynchronous calls complete, perform additional actions

    this.rows = [];
    this.temp = [];
    this.router.navigateByUrl('/inicio/detalle-anticipo/' + idAnticipo);
    this.alertasService.loadingDissmiss();
    this.alertasService.message(
      environment.appName,
      'El Anticipo se creo con exito!.'
    );
    this.borrarDatos();
  }
  notificarUsuario(nombreUsuario, referencia) {
    let usuario = this.usuariosService.usuarios.find(
      (u) => u.usuario == nombreUsuario
    );
    let notificacion: Notificaciones = {
      id: 0,
      remitente: this.usuariosService.usuario.id,
      iD_USUARIO: usuario.id,
      canal: 'co',
      tipo: 'RA', // Registro Anticipo
      referencia: `Registro Anticipo ${referencia}`,
      estado: 'P',
      fecha: new Date(),
      fechaLimite: new Date(),
      titulo: `Registro Anticipo ${referencia}`,
      descripcion: `Se ha creado un nuevo anticipo ${referencia}`,
    };

    this.notificacionesService.syncPostNotificacionToPromise(notificacion).then(
      (resp) => {},
      (error) => {}
    );
  }

  isValidTipo(startDateStr: any, endDateStr: any, tipo: any) {
    const startDate: any = new Date(startDateStr);
    const endDate: any = new Date(endDateStr);

    // Normalize time to 00:00 to avoid time-related errors
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    const dayInMs = 1000 * 60 * 60 * 24;
    const diffDays = Math.round((endDate - startDate) / dayInMs) + 1; // inclusive of both dates

    switch (tipo) {
      case 'DI': // Daily
        return diffDays === 1;

      case 'SM': // Weekly
        return diffDays === 7;

      case 'QN': // Biweekly (15 days)
        return diffDays === 15;

      case 'BS': // Twice a month – might vary, treat like 15 days for now
        return diffDays === 15;

      case 'MS': // Monthly
        return (
          (startDate.getDate() === endDate.getDate() ||
            (startDate.getDate() === 1 &&
              new Date(
                startDate.getFullYear(),
                startDate.getMonth() + 1,
                0
              ).getDate() === endDate.getDate())) &&
          startDate.getMonth() !== endDate.getMonth()
        );

      case 'BM': // Bimonthly
        const bmStart = new Date(startDate);
        bmStart.setMonth(bmStart.getMonth() + 2);
        return (
          bmStart.getDate() === endDate.getDate() &&
          bmStart.getMonth() === endDate.getMonth() &&
          bmStart.getFullYear() === endDate.getFullYear()
        );

      case 'TM': // Quarterly (3 months)
        const tmStart = new Date(startDate);
        tmStart.setMonth(tmStart.getMonth() + 3);
        return (
          tmStart.getDate() === endDate.getDate() &&
          tmStart.getMonth() === endDate.getMonth() &&
          tmStart.getFullYear() === endDate.getFullYear()
        );

      case 'AN': // Yearly
        const anStart = new Date(startDate);
        anStart.setFullYear(anStart.getFullYear() + 1);
        return (
          anStart.getDate() === endDate.getDate() &&
          anStart.getMonth() === endDate.getMonth() &&
          anStart.getFullYear() === endDate.getFullYear()
        );

      default:
        return false;
    }
  }
}
