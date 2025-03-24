import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, PopoverController } from '@ionic/angular';
import { format } from 'date-fns';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { ONE_Asiento_Diario, ONE_Diario } from 'src/app/models/procesoContable';
import { AdelantoViaticosService } from 'src/app/services/adelanto-viaticos.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { CierreContableService } from 'src/app/services/cierre-contable.service';
import { EstadosCuentaService } from 'src/app/services/estados-cuenta.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { GastosService } from 'src/app/services/gastos.service';
import { LineasAnticiposService } from 'src/app/services/lineas-anticipos.service';
import { ProcesoContableService } from 'src/app/services/proceso-contable.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { EstadosCuenta } from 'src/app/models/estadosCuenta';
import { cuentasBancos } from 'src/app/models/cuentasBancos';
import { CompaniasService } from 'src/app/services/companias.service';
import { LiquidacionSinAnticipoService } from 'src/app/services/liquidacion-sin-anticipo.service';
import { PeriodosLiquidacionesService } from 'src/app/services/periodos-liquidaciones.service';
import { CuentasGastosService } from 'src/app/services/cuentas-gastos.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { environment } from 'src/environments/environment';
import Swal from 'sweetalert2';
interface gastosSin {
  usuario: string;
  totalColones: number;
  totalDolares: number;
  gastos: GastoSinAnticipo[];
}
@Component({
  selector: 'app-liquidacion-sin-anticipo',
  templateUrl: './liquidacion-sin-anticipo.page.html',
  styleUrls: ['./liquidacion-sin-anticipo.page.scss'],
})
export class LiquidacionSinAnticipoPage {
  diarioDB: ONE_Diario[] = [];
  dataDiarioDB: ONE_Diario[] = [];
  nuevosDiarioDB: ONE_Diario[] = [];
  asientoDB = [];
  cuentasBancos: cuentasBancos[] = [];
  cuentasGastos: any[] = [];
  data = [];
  rows = [];
  temp = [];
  pageSize = 4;
  currentPage = 1;

  centros = [];
  totalDebito = 0;
  totalCredito = 0;
  isOpen: boolean = false;

  gastos: any[] = [];
  asientoDiario: ONE_Asiento_Diario;

  diario: ONE_Diario[] = [];
  postAsiento: ONE_Diario = null;

  total = 0;
  gastosSinAnticipo: gastosSin[] = [];
  periodoLiquidacion: any = {
    id: null,
    iD_SUCURSAL: 1,
    iD_CUENTA_CREDITO: null,
    iD_CUENTA_DEBITO: null,
    iD_FLUJO_APROBACION: 1,
    creadO_POR: this.usuariosService.usuario.usuario,
    modificadO_POR: null,
    estado: null,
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

  constructor(
    public adelantosService: AdelantoViaticosService,
    public procesoContableService: ProcesoContableService,
    public usuariosService: UsuariosService,
    public cierreContableService: CierreContableService,
    public gastosService: GastosService,
    public lienasAnticiposService: LineasAnticiposService,
    public alertasService: AlertasService,
    public router: Router,
    public estadosCuentaService: EstadosCuentaService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public notificacionesService: NotificacionesService,
    public adelantoViaticosService: AdelantoViaticosService,
    public popOverCtrl: PopoverController,
    public alertCtrl: AlertController,
    public companiasService: CompaniasService,
    public liquidacionesSinAnticipoService: LiquidacionSinAnticipoService,
    public periodosLiquidacionesService: PeriodosLiquidacionesService,
    public route: ActivatedRoute,
    public cuentasGastosService: CuentasGastosService,
    public centrosDeCostosService: UsuarioCentrosCostosService
  ) {
    this.cargarCuentasGastos();
  }
  regresar() {
    this.router.navigateByUrl(
      '/inicio/editar-periodo-liquidacion-gastos-sin-anticipo/' +
        this.periodoLiquidacion.id
    );
  }
  async cargarCuentasGastos() {
    let cuentasGastos: any =
      await this.cuentasGastosService.syncGetCuentasGastosToPromise();
    this.cuentasGastos = cuentasGastos;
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

  ionViewWillEnter() {
    this.route.paramMap.subscribe(async (params) => {
      let id: any = params.get('id');
      if (!id) return;

      this.periodosLiquidacionesService
        .syncGetPeriodoLiquidacionesByIdToPromise(id)
        .then(async (resp) => {
          if (!resp || resp.length === 0) return; // Prevent errors if response is empty

          this.periodoLiquidacion = resp[0];
          this.cargarDatos();
        });
    });
  }

  async cargarDatos() {
    this.total = 0;
    this.totalCredito = 0;
    this.totalDebito = 0;

    this.gastos =
      await this.gastosSinAnticipoService.syncGetGastosPeriodooPromise(
        this.periodoLiquidacion.id
      );
    this.pageSize = this.gastos.length;
    if (!this.periodoLiquidacion) {
      return this.router.navigateByUrl('/inicio/gastos-sin-anticipo', {
        replaceUrl: true,
      });
    }
    await this.alertasService.presentaLoading('Cargando datos...');
    let index = 0;
    let paquete = 'CG';
    let consecutivo =
      await this.adelantoViaticosService.syncGetUltimoConsecutivo(
        this.periodoLiquidacion.iD_SUCURSAL,
        paquete
      );

    let numAsiento = this.incrementString(
      paquete,
      consecutivo ? consecutivo.asiento : null
    );
    let tipO_ASIENTO = 'CG';
    let contabilidad = 'A';
    let origen = 'CG';
    let clasE_ASIENTO = 'N';
    let gastoIndex = 0; // initialize gastoIndex to 0

    for (let indexU = 0; indexU < this.gastos.length; indexU++) {
      if (this.gastos[indexU]) {
        let cuentaGasto = this.cuentasGastos.find(
          (c) => c.cuentA_ID == this.gastos[indexU].iD_CUENTA_GASTO
        );
        let usuario = this.usuariosService.usuarios.find(
          (u) => u.id == this.gastos[indexU].iD_USUARIO
        );
        gastoIndex++; // increment gastoIndex
        index++;
        // new
        let gastoU = {
          usuario: usuario.usuario ? usuario.usuario : 'SIN USUARIO',
          totalColones:
            this.gastos[indexU].moneda == '¢' ? +this.gastos[indexU].monto : 0,
          totalDolares:
            this.gastos[indexU].moneda == '$' ? +this.gastos[indexU].monto : 0,
          gastos: [this.gastos[indexU]],
        };
        let i = this.gastosSinAnticipo.findIndex(
          (e) => e.usuario == this.gastos[indexU].usuario
        );
        if (i < 0) {
          this.gastosSinAnticipo.push(gastoU);
        } else {
          this.gastosSinAnticipo[i].totalColones += this.gastos[indexU].monto;
          this.gastosSinAnticipo[i].gastos.push(this.gastos[indexU]);
        }

        //

        let referencia = `Liquidación gastos sin anticipo ${
          this.gastos[indexU].descripcion
        } | ${usuario.nombre + ' ' + usuario.apellido}  | ${
          usuario.usuario
        } ${format(
          new Date(this.periodoLiquidacion.fechA_INICIAL),
          'MM/dd/yyyy'
        )} + ${format(
          new Date(this.periodoLiquidacion.fechA_FINAL),
          'MM/dd/yyyy'
        )}`;
        this.total += this.gastos[indexU].monto;
        this.totalCredito += this.gastos[indexU].monto;
        // DIARIO
        this.diario.push(
          await this.cierreContableService.generarDiario(
            paquete,
            this.periodoLiquidacion.iD_SUCURSAL,
            numAsiento,
            gastoIndex, // use gastoIndex instead of gastoIndex++
            this.gastos[indexU].centrO_COSTOS, // centro costo
            referencia,
            false,
            this.gastosSinAnticipoService.moneda,
            this.gastos[indexU].monto,
            true,
            false,
            cuentaGasto.numerO_CUENTA // cuenta gasto
          )
        );
        if (index == this.gastos.length) {
          await this.alertasService.loadingDissmiss();
          this.totalDebito = this.total;
          this.postAsiento = await this.cierreContableService.generarDiario(
            paquete,
            this.periodoLiquidacion.iD_SUCURSAL,
            numAsiento,
            (this.gastos.length += 1), // use gastoIndex instead of gastoIndex++
            this.gastos[indexU].centrO_COSTOS, // centro costo
            `Liquidacion Gastos Sin Anticipo Asiento #  ${numAsiento}`,
            false,
            this.gastosSinAnticipoService.moneda,
            this.total,
            false,
            true,
            cuentaGasto.numerO_CUENTA // cuenta gasto
          );
          this.diario.push(this.postAsiento);
          this.asientoDiario = await this.cierreContableService.generarAsiento(
            this.periodoLiquidacion.iD_SUCURSAL,
            numAsiento,
            numAsiento,
            paquete,
            tipO_ASIENTO,
            contabilidad,
            origen,
            clasE_ASIENTO,
            true,
            this.gastosSinAnticipoService.moneda,
            this.total,
            true,
            false,
            `Liquidacion Gastos Sin Anticipo`
          );

          this.data = this.diario;
          this.data = this.data.filter((e) => e.fuente == 'CG');

          this.dataDiarioDB.forEach((diario, index) => {
            if (diario.fuente == 'CG') {
              if (diario.creditO_LOCAL > 0) {
                this.totalCredito += diario.creditO_LOCAL;
              }
            }
          });
          this.nuevosDiarioDB.sort((a, b) => a.consecutivo - b.consecutivo);
        }
      }
    }
  }

  async confirmarLiquidacion() {
    const resultado = await Swal.fire({
      title: environment.appName,
      text: '¿Desea finalizar el periodo de gastos?',
      icon: 'warning',
      backdrop: false,
      showCancelButton: true,
      confirmButtonText: 'Continuar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
    });

    if (resultado.isConfirmed) {
      await this.liquidar();
    }
  }
  async liquidar() {
    await this.alertasService.presentaLoading('guardando cambios...');
    let indexG = 0;
    indexG++;
    this.periodoLiquidacion.estado = 'F';
    await this.periodosLiquidacionesService.syncPutPeriodoLiquidacionToPromise(
      this.periodoLiquidacion
    );
    this.gastos.forEach(async (gasto, index) => {
      gasto.estado = 'F';
      if (indexG == index) {
        await this.gastosSinAnticipoService.syncPutGastoSinAnticipoToPromise(
          gasto
        );
        this.gastosSinAnticipo.forEach(async (gastoSin, index2) => {
          let estadoCuenta: EstadosCuenta = {
            id: null,
            anticipo: false,
            referencia: gasto.identificador,
            iD_USUARIO: 1,
            fecha: format(new Date(), 'MM/dd/yyyy'),
            fechA_INICIAL: format(new Date(gasto.fechA_INICIAL), 'MM/dd/yyyy'),
            fechA_FINAL: format(new Date(gasto.fechA_FINAL), 'MM/dd/yyyy'),
            monto:
              gastoSin.totalColones > 0
                ? gastoSin.totalColones
                : gastoSin.totalDolares,
            restante: 0,
            utilizado:
              gastoSin.totalColones > 0
                ? gastoSin.totalColones
                : gastoSin.totalDolares,
            observaciones: 'observaciones',
          };
          await this.estadosCuentaService.syncPostEstadosCuentaToPromise(
            estadoCuenta
          );
          if (this.gastosSinAnticipo.length - 1 == index2) {
            if (this.diario) {
              await this.procesoContableService.syncPostDiarioToPromise(
                this.diario
              );
            }
            await this.procesoContableService.syncPostAsientoDiarioToPromise(
              this.asientoDiario
            );
            await this.alertasService.loadingDissmiss();
            this.alertasService.message(
              'Control de Viáticos',
              'Gastos Sin Anticipo liquidados!..'
            );
            this.router.navigateByUrl('/inicio/control-estados-cuenta', {
              replaceUrl: true,
            });
          }
        });
      }
    });
  }

  get paginatedData(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  todos($event) {
    let todos = $event.detail.checked;
    if (todos) {
      this.data = [...this.diario];
    } else {
      this.data = [...this.diario];
      this.data = this.data.filter((e) => e.fuente == 'CG');
    }
    this.actualizarMontos();
  }

  fuenteChange($event) {
    let fuente = $event.detail.value;
    let data = [...this.diario];
    this.data = data.filter((e) => e.fuente == fuente);
    this.actualizarMontos();
  }

  actualizarMontos() {
    this.total = 0;
    this.totalCredito = 0;
    this.totalDebito = 0;
    this.data.forEach((diario, index) => {
      if (diario.fuente == 'CG') {
        if (diario.creditO_LOCAL > 0) {
          this.totalCredito += diario.creditO_LOCAL;
        }
      }
    });
    this.totalDebito = this.totalCredito;
    this.total = this.totalCredito;
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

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
}
