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
import { AprobadoresService } from 'src/app/services/aprobadores.service';
import { LimiteCuentasGastosService } from 'src/app/services/limite-cuentas-gastos.service';
import { TarjetasService } from 'src/app/services/tarjetas.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';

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
              tipO_LIQUIDACION:'SM',
    iD_CUENTA_CREDITO: null,
    iD_CUENTA_DEBITO: null,
    iD_FLUJO_APROBACION: null,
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
    fechA_CREACION: new Date(),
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
  currentStep = null;
  limites:[] = [];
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
    public usuariosPeriodosLiquidacionesService: UsuariosPeriodosLiquidacionesService,
    public aprobadoresService: AprobadoresService,
    public limitesService: LimiteCuentasGastosService,
    public tarjetasService: TarjetasService,
    public centroCostosService: UsuarioCentrosCostosService
  ) {}
  async cargarFlujos() {
    let flujos: any =
      await this.fjujoAprobacionesService.syncGetFlujoAprobacionesSucursalesProcesoToPromise(
         this.periodoLiquidacion.iD_SUCURSAL,
        'GSA'
      );
    if (flujos.length == 0) {
      flujos =
        await this.fjujoAprobacionesService.syncGetFlujoAprobacionesSucursalesProcesoToPromise(
          1,
          'GSA'
        );
    }
    this.flujos = flujos.sort(
      (a, b) => a.niveL_APROBACION - b.niveL_APROBACION
    );

        if(this.flujos.length > 0){
      this.currentStep = this.flujos[0].id;
      this.periodoLiquidacion.iD_FLUJO_APROBACION =   this.currentStep;
    }
    console.log('this.currentStep',this.currentStep);
    await this.cargarAprobadores();
  }
   async cargarAprobadores() {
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
  updateSelection($event) {}
  updateValue($event) {
    // this.editing[rowIndex + '-' + cell] = false;
    // this.rows[rowIndex][cell] = event.target.value;

    // this.rows = [...this.rows];
    setTimeout(() => {}, 1500);
  }


    async cargarBancos() {
    this.cuentasBancos = [];
    let cuentasBancos: any =
      await this.cuentasBancosService.syncGetCuentasBancosToPromise();
    let sucursal = this.sucursales.find(
      (s) => s.value == this.periodoLiquidacion.iD_SUCURSAL
    );
    let centroCosto =
      await this.centroCostosService.syncGetCentrosDeCostoToPromise(
        'S',
        this.periodoLiquidacion.iD_SUCURSAL
      );
    if (centroCosto.length > 0) {
      this.centroCosto = centroCosto[0].centrO_COSTO;
    }
    this.cuentasBancos = cuentasBancos
      .filter(
        (item) =>
          (item.iD_SUCURSAL == 1 &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda &&
            item.iD_TIPO_CUENTA === 'B') ||
          (item.iD_TIPO_CUENTA === 'B' &&
            item.iD_SUCURSAL == this.periodoLiquidacion.iD_SUCURSAL &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda) ||
          (item.iD_TIPO_CUENTA === 'B' &&
            sucursal.code == 'ALL' &&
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
          (item.iD_SUCURSAL == 1 &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda &&
            item.iD_TIPO_CUENTA === 'A') ||
          (item.iD_TIPO_CUENTA === 'A' &&
            item.iD_SUCURSAL == this.periodoLiquidacion.iD_SUCURSAL &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda) ||
          (item.iD_TIPO_CUENTA === 'A' &&
            sucursal.code == 'ALL' &&
            item.iD_MONEDA == this.periodoLiquidacion.moneda)
      ) // Filter first to keep only valid items
      .map((item) => ({
        value: item.id,
        label: item.nombrE_CUENTA,
        account: item.numerO_CUENTA,
      }));
  }

  async cargarBancos22() {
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
            sucursal.code == 'ALL' &&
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
            sucursal.code == 'ALL' &&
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

  async cargarLimites(){
    let limites:any = await this.limitesService.syncGetLimiteCuentasGastosToPromise();
 if(limites.length > 0){
     this.limites = limites.filter( l => l.iD_TIPO_LIMITE == 'T');
 }
    console.log('limites', this.limites);
  }
  clonarDatos(){
    console.log('clonando',this.periodoLiquidacionesService.clonar)
        if( this.periodoLiquidacionesService.clonar) {
      this.periodoLiquidacion.iD_SUCURSAL  = this.periodoLiquidacionesService.clonar.periodoLiquidacion.iD_SUCURSAL;
      this.periodoLiquidacion.iD_CUENTA_CREDITO  = this.periodoLiquidacionesService.clonar.periodoLiquidacion.iD_CUENTA_CREDITO;
      this.periodoLiquidacion.iD_CUENTA_DEBITO  = this.periodoLiquidacionesService.clonar.periodoLiquidacion.iD_CUENTA_DEBITO;
      this.periodoLiquidacion.moneda  = this.periodoLiquidacionesService.clonar.periodoLiquidacion.moneda;
      this.periodoLiquidacion.niveL_VISIBILIDAD  =  this.periodoLiquidacionesService.clonar.periodoLiquidacion.niveL_VISIBILIDAD;

    this.periodoLiquidacion.fechA_FINAL = this.obtenerFechaCorte();


     for(let c = 0; c < this.periodoLiquidacionesService.clonar.data.length; c++){
            if( this.periodoLiquidacionesService.clonar){
      console.log('clonar', this.periodoLiquidacionesService.clonar);
          let usuarioIndex = this.usuariosService.usuarios.findIndex(
      (e) => e.usuario == this.periodoLiquidacionesService.clonar.data[c].usuario
    );
    console.log('this.usuariosService.usuarios',this.usuariosService.usuarios)
    console.log(' this.periodoLiquidacionsService.clonar.lineas[c]', this.periodoLiquidacionesService.clonar.data[c]);
    if (usuarioIndex >= 0) {

    }
                 let usuario = {
        iD_USUARIO: this.usuariosService.usuarios[usuarioIndex].id,
        nombre: this.usuariosService.usuarios[usuarioIndex].nombre,
        clave: this.usuariosService.usuarios[usuarioIndex].clave,
        cia: this.periodoLiquidacionesService.clonar.data[c].iD_SUCURSAL,
        seleccionado: true,
        monto: this.periodoLiquidacionesService.clonar.data[c].monto,
      };
      this.cargarUsuarios([usuario]);


      }



    }
    }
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
    //this.listaUsuarios = usuariosDB;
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
    this.cargarLimites();
    let fecha = new Date(this.formatoFecha);
    let diaSemana = fecha.getDay();
    let diferencia = fecha.getDate() - diaSemana + (diaSemana === 0 ? -6 : 1); // si es domingo, restamos 6 días para llegar al lunes anterior

    this.periodoLiquidacion.fechA_INICIAL = new Date(fecha.setDate(diferencia));
    this.periodoLiquidacion.fechA_FINAL = this.obtenerFechaCorte();
    this.cargarSucursales();
    this.clonarDatos();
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
      iD_FLUJO_APROBACION: this.flujos[0].id,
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
      fechA_CREACION: new Date(),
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
        nuevaFecha = this.periodoLiquidacion.fechA_INICIAL?.toISOString();
        break;
      case 'fechaTransaccion':
        nuevaFecha = this.periodoLiquidacion.fechA_TRANSACCION?.toISOString();
        break;
      case 'fechaFin':
        nuevaFecha = this.periodoLiquidacion.fechA_FINAL?.toISOString();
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
              'Control de Viáticos',
              'La fecha inicial no puede ser sábado ni domingo.'
            );
            return;
          }
          this.periodoLiquidacion.fechA_INICIAL = new Date(this.formatoFecha);
          break;

        case 'fechaTransaccion':
          this.periodoLiquidacion.fechA_TRANSACCION = new Date(
            this.formatoFecha
          );
          break;

        case 'fechaFin':
          const diaFin = new Date(this.formatoFecha).getDay();
          if (diaFin != 0) {
            this.alertasService.message(
              'Control de Viáticos',
              'La fecha final debe ser un domingo.'
            );
            return;
          }
          this.periodoLiquidacion.fechA_FINAL = new Date(this.formatoFecha);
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
      {
        condition: !this.periodoLiquidacion.iD_CUENTA_CREDITO,
        message: 'La cuenta banco es requerida para continuar!.',
      },
      {
        condition: !this.periodoLiquidacion.iD_CUENTA_DEBITO,
        message: 'La cuenta re-integro es requerida para continuar!.',
      },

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
let indexFlujos = this.flujos.findIndex(f => Number(f.id) === Number( this.periodoLiquidacion.iD_FLUJO_APROBACION));
console.log('indexFlujos', indexFlujos, this.flujos,  this.periodoLiquidacion);
if (indexFlujos >= 0 && indexFlujos < this.flujos.length - 1) { // Also fixed the bounds check
  this.periodoLiquidacion.iD_FLUJO_APROBACION = this.flujos[indexFlujos + 1].id;
}
    console.log(this.periodoLiquidacion, 'periodo');
    console.log(this.rows, 'rows');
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
    return await this.periodoLiquidacionesService.syncPostPeriodoLiquidacionToPromise(
      this.periodoLiquidacion
    );
  }
  async postUsuariosPeriodo(idPeriodo: number) {
    if (this.rows.length === 0) return;

    const usuarios = this.rows.map((item) => ({
      id: null,
      iD_PERIODO_LIQUIDACION: idPeriodo,
      iD_USUARIO: item.id,
      total: 0,
      estado: 'P',
    }));
    console.log('usuarios', usuarios);
    // Execute all requests in parallel and wait for all of them to complete
    await Promise.all(
      usuarios.map((usuario) =>
        this.usuariosPeriodosLiquidacionesService.syncPostUsuarioPeriodoLiquidacionToPromise(
          usuario
        )
      )
    );
  }

  async completarPost() {


    let periodo: any = await this.postPeriodo();
    // After all asynchronous calls complete, perform additional actions
    await this.postUsuariosPeriodo(periodo.id);

         this.actualizarSaldos(periodo);



  }

async actualizarSaldos(periodo) {
  let tarjetas = await this.tarjetasService.syncGetTarjetasToPromise();
console.log('row', this.rows,'imites', this.limites)
  for(let r = 0; r < this.rows.length; r++) {
    let usuario = this.usuariosService.usuarios.find( u=> u.usuario === this.rows[r].usuario);
    let limites: any = this.limites.filter((l: any) => l.iD_USUARIO == usuario.id);

    console.log(' limites', limites);
    let tarjetaPredeterminada = tarjetas.find(t => t.iD_USUARIO == usuario.id);

    if(tarjetaPredeterminada) {
 if(limites.length > 0){
       tarjetaPredeterminada.saldo = 0;
      tarjetaPredeterminada.limitE_DE_CREDITO = 0;
 }
      console.log('tarjetaPredeterminada',tarjetaPredeterminada);

      for(let lu = 0; lu < limites.length; lu++) {
        let multiplicador = 1;

        // Apply multiplier based on frequency code
        switch(limites[lu].dia) { // Assuming there's a 'frecuencia' property
          case 'T': // Todos los días (Every day)
            multiplicador = 7;
            break;
          case 'F': // Lunes - Viernes (Monday - Friday)
            multiplicador = 5;
            break;
          case 'A': // Lunes - Sábado (Monday - Saturday)
            multiplicador = 6;
            break;
          case 'L': // Lunes (Monday)
          case 'M': // Martes (Tuesday)
          case 'X': // Miércoles (Wednesday)
          case 'J': // Jueves (Thursday)
          case 'V': // Viernes (Friday)
          case 'S': // Sábado (Saturday)
          case 'D': // Domingo (Sunday)
            multiplicador = 1; // Individual days get multiplier of 1
            break;
          default:
            multiplicador = 1; // Default to 1 if no match
        }

        tarjetaPredeterminada.saldo += limites[lu].montO_DIARIO * multiplicador;
        tarjetaPredeterminada.limitE_DE_CREDITO += limites[lu].montO_DIARIO * multiplicador;
      }
console.log('tarjetaPredeterminada',tarjetaPredeterminada);
      await this.tarjetasService.syncPutTarjetaToPromise(tarjetaPredeterminada);

    }
  }
      await this.alertasService.loadingDissmiss();
        this.alertasService.message(
      environment.appName,
      'El periodo se creo con exito!.'
    );
    this.rows = [];
    this.temp = [];
    this.borrarDatos();

    this.router.navigateByUrl(
      '/inicio/editar-periodo-liquidacion-gastos-sin-anticipo/' + periodo.id
    );
}



}
