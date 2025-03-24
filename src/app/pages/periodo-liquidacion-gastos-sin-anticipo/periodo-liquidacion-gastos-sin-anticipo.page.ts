import { Component } from '@angular/core';
import { ModalController, PopoverController } from '@ionic/angular';
import { AlertasService } from '../../services/alertas.service';
import { GastosService } from '../../services/gastos.service';
import { UsuariosService } from '../../services/usuarios.service';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { format } from 'date-fns';
import { Router } from '@angular/router';
import { UsuarioExactus } from 'src/app/models/usuarios';
import { ListaUsuariosPage } from '../lista-usuarios/lista-usuarios.page';
import { CompaniasService } from 'src/app/services/companias.service';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { BancosService } from 'src/app/services/bancos.service';
import { FlujoAnticiposService } from '../../services/flujo-anticipos.service';
import { CuentasBancosService } from 'src/app/services/cuentas-bancos.service';
import { PeriodosLiquidacionesService } from 'src/app/services/periodos-liquidaciones.service';
import { UsuariosPeriodosLiquidacionesService } from 'src/app/services/usuarios-periodos-liquidaciones.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-periodo-liquidacion-gastos-sin-anticipo',
  templateUrl: './periodo-liquidacion-gastos-sin-anticipo.page.html',
  styleUrls: ['./periodo-liquidacion-gastos-sin-anticipo.page.scss'],
})
export class PeriodoLiquidacionGastosSinAnticipoPage {
  usuarios: any[] = [];
  rows = [];
  columns = [];
  temp = [];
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
  formatoFecha = new Date(format(new Date(), 'yyy/MM/dd')).toISOString();

  sucursales: any[] = [];
  flujos: any[] = [];

  aprobadores = [];
  listaUsuarios = [];
  usuarioAprobador = false;
  cuentasBancos: any[] = [];
  cuentasAnticipos: any[] = [];
  centroCosto = null;
  currentStepOpen = true;
  currentStep = 1;
  constructor(
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public gastosService: GastosService,
    public usuariosService: UsuariosService,
    public popOverCtrl: PopoverController,
    public periodoLiquidacionesService: PeriodosLiquidacionesService,
    public router: Router,
    public companiasService: CompaniasService,
    public sucursalesService: SucursalesService,
    public bancosService: BancosService,
    public fjujoAprobacionesService: FlujoAnticiposService,
    public cuentasBancosService: CuentasBancosService,
    public usuariosPeriodosLiquidacionesService: UsuariosPeriodosLiquidacionesService
  ) {}

  async cargarFlujos() {
    let flujos: any =
      await this.fjujoAprobacionesService.syncGetFlujoAprobacionesSucursalesProcesoToPromise(
        this.periodoLiquidacion.iD_SUCURSAL,
        'GSA'
      );
    this.flujos = flujos.sort(
      (a, b) => a.niveL_APROBACION - b.niveL_APROBACION
    );
  }
  updateSelection($event) {}
  updateValue($event) {
    // this.editing[rowIndex + '-' + cell] = false;
    // this.rows[rowIndex][cell] = event.target.value;

    // this.rows = [...this.rows];
    setTimeout(() => {

    }, 1500);
  }

  async cargarBancos() {
    let cuentasBancos: any =
      await this.cuentasBancosService.syncGetCuentasBancosToPromise();
    let sucursal = this.sucursales.find(
      (s) => s.value == this.periodoLiquidacion.iD_SUCURSAL
    );

    this.cuentasBancos = cuentasBancos
      .filter(
        (item) =>
          (item.iD_TIPO_CUENTA === 'B' &&
            item.iD_SUCURSAL == this.periodoLiquidacion.iD_SUCURSAL &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda) ||
          (item.iD_TIPO_CUENTA === 'B' &&
            sucursal.code == '000' &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda)
      ) // Filter first to keep only valid items
      .map((item) => ({
        value: item.id,
        label: item.nombrE_CUENTA,
        account: item.numerO_CUENTA,
      }));

    this.cuentasAnticipos = cuentasBancos
      .filter(
        (item) =>
          (item.iD_TIPO_CUENTA === 'A' &&
            item.iD_SUCURSAL == this.periodoLiquidacion.iD_SUCURSAL &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda) ||
          (item.iD_TIPO_CUENTA === 'A' &&
            sucursal.code == '000' &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda)
      ) // Filter first to keep only valid items
      .map((item) => ({
        value: item.id,
        label: item.nombrE_CUENTA,
        account: item.numerO_CUENTA,
      }));
  }


  ionViewWillEnter() {
    this.cargarDatos();
  }

  obtenerFechaCorte() {
    let currentDate = this.periodoLiquidacion.fechA_INICIAL;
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
        sucursal: this.periodoLiquidacion.iD_SUCURSAL,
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
    this.listaUsuarios = usuariosDB;
    this.rows = [];
    console.log('usuariosDB', usuariosDB);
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
          console.log('usuario', usuario, usuariosDB[ui]);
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
            this.temp = [...this.rows];
          }
        });
      }
    });
  }

  regresar() {
    this.router.navigateByUrl('/inicio/gastos-sin-anticipo');
  }
  cargarDatos() {
    let fecha = new Date(this.formatoFecha);
    let diaSemana = fecha.getDay();
    let diferencia = fecha.getDate() - diaSemana + (diaSemana === 0 ? -6 : 1); // si es domingo, restamos 6 días para llegar al lunes anterior

    this.periodoLiquidacion.fechA_INICIAL = new Date(fecha.setDate(diferencia));
    this.periodoLiquidacion.fechA_FINAL = this.obtenerFechaCorte();
    this.cargarSucursales();
  }
  cerrarModal() {
    this.modalCtrl.dismiss();
  }

  borrarElemento(row) {
    this.periodoLiquidacion.monto -= Number(row.monto);
    let i = this.rows.findIndex((e) => e.usuario == row.usuario);
    if (i >= 0) {
      let u = this.usuarios.findIndex((e) => e.usuario == row.usuario);
      if (u >= 0) {
        this.usuarios.splice(u, 1);
      }
      this.rows.splice(i, 1);
      this.cargarUsuarios(this.usuarios);
    }
  }
  borrarDatos() {
    this.formatoFecha = new Date(format(new Date(), 'yyy/MM/dd')).toISOString();

    this.periodoLiquidacion = {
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
    this.usuarios = [];
    //  this.periodoLiquidacionsService.solicitudes = [];
    this.cargarDatos();
  }
  async cargarSucursales() {
    let sucursales = await this.sucursalesService.syncGetSucursalesToPromise();
    let idSucursal = this.usuariosService.usuario.iD_SUCURSAL;
    this.periodoLiquidacion.iD_SUCURSAL = idSucursal;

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
    this.cargarUsuarios(this.usuarios);
    this.cargarFlujos();
    this.cargarBancos();
  }

  updateSucursal($event) {
    this.periodoLiquidacion.iD_SUCURSAL = $event.value;
    this.cargarBancos();
    this.cargarFlujos();
  }

  updateCuentaBanco($event) {
    this.periodoLiquidacion.iD_CUENTA_CREDITO = $event.value;
  }
  updateCuentaAnticipo($event) {
    this.periodoLiquidacion.iD_CUENTA_DEBITO = $event.value;
  }

  async fecha(identificador: string) {
    let nuevaFecha = null;
    switch (identificador) {
      case 'fechaInicial':
        nuevaFecha = this.periodoLiquidacion.fechA_INICIAL.toISOString();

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
          if (new Date(this.formatoFecha).getDay() == 0) {
            this.alertasService.message(
              'Control de Viáticos',
              'Lo sentimos no se pueden utilizar fechas de corte.'
            );
            return;
          } else if (new Date(this.formatoFecha).getDay() != 1) {
            this.alertasService.message(
              'Control de Viáticos',
              'Lo sentimos la fecha inicial debe de ser un lunes.'
            );
            return;
          }
          this.periodoLiquidacion.fechA_INICIAL = new Date(this.formatoFecha);

          this.periodoLiquidacion.fechA_FINAL = this.obtenerFechaCorte();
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
    this.periodoLiquidacion.monto += usuario.monto;
    this.actualziarTotales();
  }
  actualziarTotales() {
    this.periodoLiquidacion.monto = 0;
    this.usuarios.forEach((usuario) => {
      this.periodoLiquidacion.monto += Number(usuario.monto);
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
    const { detalle, fechA_INICIAL, fechA_FINAL } = this.periodoLiquidacion;

    // Validation checks
    const validationErrors = [
      {
        condition: this.flujos.length == 0,
        message: 'Se debe de crear un flujo de proceso antes de continuar!',
      },
      { condition: !this.periodoLiquidacion.iD_CUENTA_CREDITO, message: 'La cuenta banco es requerida para continuar!.' },
      { condition: !this.periodoLiquidacion.iD_CUENTA_DEBITO, message:  'La cuenta re-integro es requerida para continuar!.'},

      { condition: !detalle, message: 'Debes de agregar una justificacion' },
      {
        condition:
          this.periodoLiquidacion.niveL_VISIBILIDAD == 'PR' &&
          this.rows.length === 0,
        message: 'Debes de agregar al menos un usuario',
      },
      {
        condition: !fechA_INICIAL,
        message: 'Debes de seleccionar una fecha inicial',
      },
      {
        condition: !fechA_FINAL,
        message: 'Debes de seleccionar una fecha final',
      },
    ];

    for (const error of validationErrors) {
      if (error.condition) {
        return this.showAlert(environment.appName, error.message);
      }
    }

    console.log(this.periodoLiquidacion, 'periodo');
    console.log(this.rows, 'rows');


    try {
      // Start the process
      this.alertasService.presentaLoading('Guardando Datos...');

      this.completarPost();
    } catch (error) {
      this.alertasService.loadingDissmiss();
      this.alertasService.message(
        environment.appName,
        'Lo sentimos algo salio mal...'
      );
    }
  }

  // Helper to show an alert
  private showAlert(title: string, message: string) {
    this.alertasService.message(title, message);
  }


  async postPeriodo() {
    // Make sure the async operation completes before continuing
   return await this.periodoLiquidacionesService.syncPostPeriodoLiquidacionToPromise(this.periodoLiquidacion);
  }
  async postUsuariosPeriodo(idPeriodo: number) {
    if (this.rows.length === 0) return;

    const usuarios = this.rows.map((item) => ({
      id: null,
      iD_PERIODO_LIQUIDACION: idPeriodo,
      iD_USUARIO: item.id,
      total: 0,
      estado:'P'
    }));
    console.log('usuarios',usuarios);
    // Execute all requests in parallel and wait for all of them to complete
    await Promise.all(
      usuarios.map((usuario) =>

        this.usuariosPeriodosLiquidacionesService.syncPostUsuarioPeriodoLiquidacionToPromise(usuario)
      )
    );
  }




  async completarPost() {

    let periodo:any =  await this.postPeriodo();
    // After all asynchronous calls complete, perform additional actions
    await this.postUsuariosPeriodo(periodo.id);
    this.alertasService.message(
     environment.appName,
      'El periodo se creo con exito!.'
    );
    this.rows = [];
    this.temp = [];
    this.borrarDatos();
    this.alertasService.loadingDissmiss();
    this.router.navigateByUrl('/inicio/editar-periodo-liquidacion-gastos-sin-anticipo/' + periodo.id);

  }


}
