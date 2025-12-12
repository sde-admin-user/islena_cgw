import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, MenuController, PopoverController } from '@ionic/angular';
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
import { TarjetasService } from 'src/app/services/tarjetas.service';
import { ProveedoresService } from 'src/app/services/proveedores.service';
import { DocumentosCpService } from 'src/app/services/documentos-cp.service';
import { BancosService } from 'src/app/services/bancos.service';
import { SucursalesService } from 'src/app/services/sucursales.service';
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
tarjetas: any[] = [];
estadosDeCuenta:any[] =[];
documentosCp:any[]=[];
cuentas:any[]=[];
cuentaSeleccionada = null;
consecutivoDiario = null;
sucursal = null;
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
    public centrosDeCostosService: UsuarioCentrosCostosService,
    public tarjetasService: TarjetasService,
    public proveedoresService: ProveedoresService,
    public documentosCpService: DocumentosCpService,
    public menuCtrl:MenuController,
    public bancosService: BancosService,
    public sucursalesService: SucursalesService
  ) {
    this.cargarCuentasGastos();
    this.cargarCuentasBancos();
  }
  regresar() {
    this.router.navigateByUrl(
      '/inicio/editar-periodo-liquidacion-gastos-sin-anticipo/' +
        this.periodoLiquidacion.id
    );
  }
  toggleMenu(){
    this.menuCtrl.toggle('cuentas-gastos-menu');
  }
  cambiarCuentaContable(cuenta,consecutivo){
    this.cuentaSeleccionada = cuenta;
    this.consecutivoDiario =  consecutivo;
    console.log(this.cuentaSeleccionada)
    console.log(this.consecutivoDiario)
    this.menuCtrl.toggle('cuentas-gastos-menu');
  }
  editarCuentaContable($event){

let index = this.diario.findIndex( f => f.consecutivo = this.consecutivoDiario);
let value =  $event.detail.value;
console.log(this.diario,this.consecutivoDiario,'index',index,'value',value)
if(index >=0){
  console.log('this.diario[index]',this.diario[index])
  this.diario[index].cuentA_CONTABLE = value;
  console.log('this.diario[index]',this.diario[index]);

}
// this.consecutivoDiario = null;
// this.cuentaSeleccionada = null;
console.log('this.diario[index]',this.diario[index])
this.menuCtrl.close('cuentas-gastos-menu');
  }
  async cargarCuentasGastos() {
    let cuentasGastos: any =
      await this.cuentasGastosService.syncGetCuentasGastosToPromise();
    this.cuentasGastos = cuentasGastos;
    console.log('cuentasGastos',this.cuentasGastos );
  }
  async cargarCuentasBancos() {
    let cuentasBancos: any =
      await this.bancosService.syncGetCompaniaBancosByIdToPromise(1);
    this.cuentasBancos = cuentasBancos;
    console.log('cuentasBancos',this.cuentasBancos );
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
  let sucursales = await  this.sucursalesService.syncGetSucursalesToPromise();
       this.sucursal = sucursales.find(
          (s) => s.id === this.periodoLiquidacion.iD_SUCURSAL
        );

    await this.alertasService.presentaLoading('Cargando datos...');
    let tipoCambioVenta = await this.adelantosService.syncGetTipoCambio(this.sucursal.codigO_SUCURSAL, 'TVEN');
    let tipoCambioCompra = await this.adelantosService.syncGetTipoCambio(this.sucursal.codigO_SUCURSAL, 'TCOM');
    let cuentasGastos = await this.cuentasGastosService.syncGetCuentasGastosToPromise();
    console.log('cuentasGastos',cuentasGastos);
    this.total = 0;
    this.totalCredito = 0;
    this.totalDebito = 0;
    this.tarjetas = [];
    this.gastos  = [];
    this.documentosCp = [];

    // Fetch gastos
    this.gastos = await this.gastosSinAnticipoService.syncGetGastosPeriodooPromise(
      this.periodoLiquidacion.id
    );
    console.log('this.gastos', this.gastos, this.gastos.length);

    for (let g = 0; g < this.gastos.length; g++) {
if(this.gastos[g].numero){
  let proveedor =   await this.proveedoresService.syncGetProveedoresSoflandContribuyenteToPromise(
    this.gastos[g].numero
  );
  let cuenta = this.cuentasGastos.find( c => c.cuentA_ID ==
    this.gastos[g].iD_CUENTA_GASTO
  )
  console.log('cuenta')
if(proveedor.length > 0){
  console.log('gasto', this.gastos[g])

  let subtipo = cuenta.subtipo ? cuenta.subtipo : null;
  console.log('subtipo',subtipo);
  let documentoCp =  this.documentosCpService.crearDocumentoCP(
    this.gastos[g],
    proveedor[0],
    tipoCambioCompra.monto,
    subtipo
  );
  this.documentosCp.push(documentoCp);
  console.log('documentoCp',documentoCp);
}
  console.log('proveedor',proveedor);
}

      // Create estadoCuenta object
      let estadoCuenta: EstadosCuenta = {
        id: null,
        anticipo: false,
        referencia: this.periodoLiquidacion.id,
        iD_USUARIO: this.gastos[g].iD_USUARIO,
        fecha: format(new Date(), 'MM/dd/yyyy'),
        fechA_INICIAL: format(new Date(this.periodoLiquidacion.fechA_INICIAL), 'MM/dd/yyyy'),
        fechA_FINAL: format(new Date(this.periodoLiquidacion.fechA_FINAL), 'MM/dd/yyyy'),
        monto: this.gastos[g].total,
        restante: 0,
        utilizado: 0,
        observaciones: 'observaciones',
      };

      // Check if the estadoCuenta already exists, if not, add it
      let indexEstadoCuenta = this.estadosDeCuenta.findIndex(e => e.iD_USUARIO === estadoCuenta.iD_USUARIO);

      if (indexEstadoCuenta === -1) {
        this.estadosDeCuenta.push(estadoCuenta);
      } else {
        this.estadosDeCuenta[indexEstadoCuenta].monto += this.gastos[g].total;
      }
    }

    console.log('estadosDeCuenta', this.estadosDeCuenta);
    this.pageSize = this.gastos.length;

    if (!this.periodoLiquidacion) {
      return this.router.navigateByUrl('/inicio/gastos-sin-anticipo', {
        replaceUrl: true,
      });
    }

    // Filter gastos with 'T' method of payment
    let gatosConTarjeta = this.gastos.filter(g => g.metodO_DE_PAGO === 'T');

    for (let i = 0; i < gatosConTarjeta.length; i++) {
      let gasto = gatosConTarjeta[i];
      let tarjeta = await this.tarjetasService.syncGetTarjetaByIdToPromise(
        gasto.iD_METODO_DE_PAGO
      );
      if (tarjeta.length > 0) {
        let indexTarjeta = this.tarjetas.findIndex(t => t.id == tarjeta[0].id);
        if (indexTarjeta < 0) {
          this.tarjetas.push(tarjeta[0]);
        }
      }
    }

    console.log('tarjetas', this.tarjetas);
    console.log('gastos', this.gastos, 'gatosConTarjeta', gatosConTarjeta);

    let index = 0;
    let paquete = 'CG';
    let consecutivo = await this.adelantoViaticosService.syncGetUltimoConsecutivo(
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
    let gastoIndex = 0;

    if(this.gastos.length == 0){
       await this.alertasService.loadingDissmiss();
       await this.alertasService.message(
        environment.appName,
        'No se encontraron gastos para liquidar!'
       );
    }
    for (let indexU = 0; indexU < this.gastos.length; indexU++) {
      if (this.gastos[indexU]) {
        let cuentaGasto = this.cuentasGastos.find(
          (c) => c.cuentA_ID == this.gastos[indexU].iD_CUENTA_GASTO
        );
        let usuario = this.usuariosService.usuarios.find(
          (u) => u.id == this.gastos[indexU].iD_USUARIO
        );
        gastoIndex++;
        index++;



        let referencia = `Liquidación gastos sin anticipo ${
          this.gastos[indexU].descripcion
        } | ${usuario.nombre + ' ' + usuario.apellido}  | ${usuario.usuario} ${format(
          new Date(this.periodoLiquidacion.fechA_INICIAL),
          'MM/dd/yyyy'
        )} + ${format(new Date(this.periodoLiquidacion.fechA_FINAL), 'MM/dd/yyyy')}`;

        this.total += this.gastos[indexU].total;
        this.totalCredito += this.gastos[indexU].total;

        // Add to diario
        this.diario.push(
          await this.cierreContableService.generarDiario(
            paquete,
            this.periodoLiquidacion.iD_SUCURSAL,
            numAsiento,
            gastoIndex, // use gastoIndex instead of gastoIndex++
            '00-00-00-00',//   this.gastos[indexU].centrO_COSTOS, // centro costo
            referencia,
            false,
            this.gastosSinAnticipoService.moneda,
            this.gastos[indexU].total,
            true,
            false,
            cuentaGasto.numerO_CUENTA, // cuenta gasto,
            this.sucursal.codigO_SUCURSAL//remplazar
          )
        );

        // Finalize the postAsiento and asientoDiario if all gastos are processed
        if (index == this.gastos.length) {

          this.totalDebito = this.total;
          let indexFinal =  this.gastos.length;
          indexFinal++;
          this.postAsiento = await this.cierreContableService.generarDiario(
            paquete,
            this.periodoLiquidacion.iD_SUCURSAL,
            numAsiento,
            indexFinal,// (this.gastos.length += 1), // use gastoIndex instead of gastoIndex++
            '00-00-000-000-000',  // this.gastos[indexU].centrO_COSTOS, // centro costo
            `Liquidacion Gastos Sin Anticipo Asiento #  ${numAsiento}`,
            false,
            this.gastosSinAnticipoService.moneda,
            this.total,
            false,
            true,
            cuentaGasto.numerO_CUENTA, // cuenta gasto
            this.sucursal.codigO_SUCURSAL//remplazar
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
            `Liquidacion Gastos Sin Anticipo`,
            this.sucursal.codigO_SUCURSAL // replace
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
          await this.alertasService.loadingDissmiss();
          console.log(this.gastos,'gastos', this.gastos.length)
        }
      }
    }

    console.log('    this.diario.',    this.diario)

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
    await this.alertasService.presentaLoading('Guardando cambios...');

    this.periodoLiquidacion.estado = 'F';
    // this.periodoLiquidacion.adelantoViatico.editadO_POR = this.usuariosService.usuario.usuario;
    // this.periodoLiquidacion.adelantoViatico.completadO_POR = this.usuariosService.usuario.usuario;
    await this.periodosLiquidacionesService.syncPutPeriodoLiquidacionToPromise(
       this.periodoLiquidacion
     );

    for(let i =0; i <  this.tarjetas.length; i++){
      let tarjeta =  this.tarjetas[i];
          tarjeta.saldo  = tarjeta.limitE_DE_CREDITO;
           await this.tarjetasService.syncPutTarjetaToPromise(
           tarjeta
           );
    }
    // Procesar cada 'gasto' de forma secuencial
    console.log('this.gastos',  this.gastos, this.gastos.length);
    for(let g =0; g < this.gastos.length; g++){
     let gasto =  this.gastos[g];
     console.log('gasto',gasto)
     gasto.estado = 'F';
     await this.gastosSinAnticipoService.syncPutGastoSinAnticipoToPromise(gasto);
    }

    for(let e = 0; e < this.estadosDeCuenta.length; e++){
    await this.estadosCuentaService.syncPostEstadosCuentaToPromise(this.estadosDeCuenta[e]);
    }

    for(let d = 0; d < this.documentosCp.length; d++){
      await this.documentosCpService.syncPostDocumentoCPToPromise(this.documentosCp[d]);
      }

    // Ejecutar procesos contables finales una vez que todos los 'gastos' han sido procesados
    if (this.diario) {
     await this.procesoContableService.syncPostDiarioToPromise(this.diario);
    }
    if(this.asientoDiario){
  await this.procesoContableService.syncPostAsientoDiarioToPromise(this.asientoDiario);
    }


    await this.alertasService.loadingDissmiss();
    this.alertasService.message('Control de Viáticos', 'Gastos Sin Anticipo liquidados!..');

 this.router.navigateByUrl('/inicio/control-estados-cuenta', { replaceUrl: true });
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

  convertirColonesADolares(tipoCambio, montoColones) {
    if (tipoCambio <= 0) {
        throw new Error("El tipo de cambio debe ser mayor que cero.");
    }

    return montoColones / tipoCambio;
}


}
