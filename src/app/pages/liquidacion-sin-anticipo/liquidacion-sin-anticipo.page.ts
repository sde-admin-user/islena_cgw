import { Component, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { format } from 'date-fns';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import {
  ONE_Asiento_Diario,
  ONE_Diario,
  ONE_MOVDIR,
} from 'src/app/models/procesoContable';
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
import { cuentasGastos } from 'src/app/models/cuentsaGastos';
import { CompaniasService } from 'src/app/services/companias.service';
import { LiquidacionSinAnticipoService } from 'src/app/services/liquidacion-sin-anticipo.service';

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
export class LiquidacionSinAnticipoPage implements OnInit {
  diarioDB: ONE_Diario[] = [];
  dataDiarioDB: ONE_Diario[] = [];
  nuevosDiarioDB: ONE_Diario[] = [];
  asientoDB = [];
  cuentasBancos: cuentasBancos[] = [];
  cuentasGastos: cuentasGastos[] = [];
  data = [];
  rows = [];
  temp = [];
  pageSize = 4;
  currentPage = 1;

  centros = [];
  totalDebito = 0;
  totalCredito = 0;
  isOpen: boolean = false;

  @Input() gastos: GastoSinAnticipo[] = [];

  asientoDiario: ONE_Asiento_Diario;
  fecha: Date = new Date();
  ano = this.fecha.getFullYear();
  mes = this.fecha.getMonth();
  fechaInicioMes = new Date(this.ano, this.mes, 1).toISOString();
  fechaFinMes = new Date(this.ano, this.mes + 1, 0).toISOString();
  diario: ONE_Diario[] = [];
  postAsiento: ONE_Diario = null;
  postSobrante: ONE_Diario = null;
  movDirSobrante: ONE_MOVDIR = null;
  asientoDiarioSobrante: ONE_Asiento_Diario = null;
  diarioSobrante: ONE_Diario[] = [];
  total = 0;
  gastosSinAnticipo: gastosSin[] = [];

  constructor(
    public modalCtrl: ModalController,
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
    public liquidacionesSinAnticipoService: LiquidacionSinAnticipoService
  ) {}

  cerrarModal() {
    this.modalCtrl.dismiss(true);
  }
  regresar() {
    if (this.gastosSinAnticipoService.liquidacionAnticipo) {
      this.router.navigateByUrl('/inicio/liquidacion-gastos-sin-anticipo', {
        replaceUrl: true,
      });
    } else {
      this.router.navigateByUrl('/inicio/gastos-sin-anticipo', {
        replaceUrl: true,
      });
    }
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

  ngOnInit() {
    this.CargarDatos();
  }

  async CargarDatos() {
    this.total = 0;
    this.totalCredito = 0;
    this.totalDebito = 0;

    this.gastos = this.gastosSinAnticipoService.gastos;
    if (!this.gastosSinAnticipoService.liquidacionAnticipo) {
      return this.router.navigateByUrl('/inicio/gastos-sin-anticipo', {
        replaceUrl: true,
      });
    }
    this.alertasService.presentaLoading('Cargando datos...');
    let index = 0;
    let paquete = 'CG';
    let consecutivo =
      await this.adelantoViaticosService.syncGetUltimoConsecutivo(
        this.gastosSinAnticipoService.liquidacionAnticipo.coD_COMPANIA,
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
    let tiposGastos = await this.companiasService.syncGetCompaniaCuentaGastos(
      this.gastosSinAnticipoService.liquidacionAnticipo.coD_COMPANIA
    );
    for (let indexU = 0; indexU < this.gastos.length; indexU++) {
      if (this.gastos[indexU]) {
        let indexT = tiposGastos.findIndex(
          (e) => e.gasto == this.gastos[indexU].iD_TIPO_GASTO
        );
        gastoIndex++; // increment gastoIndex
        index++;

        // new

        let gastoU = {
          usuario: this.gastos[indexU].usuario
            ? this.gastos[indexU].usuario
            : 'SIN USUARIO',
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
          tiposGastos[indexT].descripcion
        } | ${this.gastos[indexU].usuario} ${format(
          new Date(this.fechaInicioMes),
          'MM/dd/yyyy'
        )} + ${format(new Date(this.fechaFinMes), 'MM/dd/yyyy')}`;
        this.total += this.gastos[indexU].monto;
        this.totalCredito += this.gastos[indexU].monto;
        // DIARIO
        this.diario.push(
          await this.cierreContableService.generarDiario(
            paquete,
            this.gastosSinAnticipoService.liquidacionAnticipo.coD_COMPANIA,
            numAsiento,
            gastoIndex, // use gastoIndex instead of gastoIndex++
            this.gastos[indexU].centrO_COSTOS,
            referencia,
            false,
            this.gastosSinAnticipoService.moneda,
            this.gastos[indexU].monto,
            true,
            false
          )
        );
        if (index == this.gastos.length) {
          this.alertasService.loadingDissmiss();
          this.totalDebito = this.total;
          this.postAsiento = await this.cierreContableService.generarDiario(
            paquete,
            this.gastosSinAnticipoService.liquidacionAnticipo.coD_COMPANIA,
            numAsiento,
            (this.gastos.length += 1), // use gastoIndex instead of gastoIndex++
            '00-00-00',
            `Liquidacion Gastos Sin Anticipo Asiento #  ${numAsiento}`,
            false,
            this.gastosSinAnticipoService.moneda,
            this.total,
            false,
            true
          );
          this.diario.push(this.postAsiento);
          this.asientoDiario = await this.cierreContableService.generarAsiento(
            this.gastosSinAnticipoService.liquidacionAnticipo.coD_COMPANIA,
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
            `Liquidacion Anticipo`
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

  async liquidar() {
    await this.alertasService.presentaLoading('guardando cambios...');
    let indexG = 0;
    indexG++;
    this.gastosSinAnticipoService.liquidacionAnticipo.estatus = 'F';
    await this.liquidacionesSinAnticipoService.syncPutLiquidacionSinAnticipoToPromise(
      this.gastosSinAnticipoService.liquidacionAnticipo
    );
    this.gastos.forEach(async (gasto, index) => {
      gasto.estatus = 'F';
      if (indexG == index) {
        await this.gastosSinAnticipoService.syncPutGastoSinAnticipoToPromise(
          gasto
        );
        this.gastosSinAnticipo.forEach(async (gastoSin, index2) => {
          let estadoCuenta: EstadosCuenta = {
            id: null,
            anticipo: false,
            referencia: gasto.identificador,
            usuario: gasto.usuario,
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

  // PAGINATED DATA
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

  // NEXT PAGE
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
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
