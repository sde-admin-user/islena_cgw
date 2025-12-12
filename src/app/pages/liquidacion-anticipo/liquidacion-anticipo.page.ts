import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { format } from 'date-fns';
import { LineaAnticipo } from 'src/app/models/adelantoViaticos';
import { cuentasBancos } from 'src/app/models/cuentasBancos';
import { cuentasGastos } from 'src/app/models/cuentsaGastos';
import { EstadosCuenta } from 'src/app/models/estadosCuenta';
import { LineaGasto } from 'src/app/models/gastos';
import {
  ONE_Asiento_Diario,
  ONE_Diario,
  ONE_MOVDIR,
} from 'src/app/models/procesoContable';
import { AdelantoViaticosService } from 'src/app/services/adelanto-viaticos.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { CierreContableService } from 'src/app/services/cierre-contable.service';
import { CompaniasService } from 'src/app/services/companias.service';
import { EstadosCuentaService } from 'src/app/services/estados-cuenta.service';
import { GastosService } from 'src/app/services/gastos.service';
import { LineasAnticiposService } from 'src/app/services/lineas-anticipos.service';
import { ProcesoContableService } from 'src/app/services/proceso-contable.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CentroCostosPage } from '../centro-costos/centro-costos.page';
import { CuentasBancosService } from 'src/app/services/cuentas-bancos.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { ProveedoresService } from 'src/app/services/proveedores.service';
import { DocumentosCpService } from 'src/app/services/documentos-cp.service';
import { SucursalesService } from 'src/app/services/sucursales.service';
@Component({
  selector: 'app-liquidacion-anticipo',
  templateUrl: './liquidacion-anticipo.page.html',
  styleUrls: ['./liquidacion-anticipo.page.scss'],
})
export class LiquidacionAnticipoPage {
  @Input() linea: LineaAnticipo;
  @Input() gastos: any[] = [];

  diario: ONE_Diario[] = [];
  postAsiento: ONE_Diario = null;
  postSobrante: ONE_Diario = null;
  postExcedente: ONE_Diario = null;
  movDirSobrante: ONE_MOVDIR = null;
  asientoDiarioSobrante: ONE_Asiento_Diario = null;
  diarioSobrante: ONE_Diario[] = [];
  diarioDB: ONE_Diario[] = [];
  dataDiarioDB: ONE_Diario[] = [];
  nuevosDiarioDB: ONE_Diario[] = [];
  asientoDB = [];
  cuentasBancos: any[] = [];
  cuentasGastos: any[] = [];
  data = [];
  rows = [];
  temp = [];
  pageSize = 1;
  currentPage = 1;

  centros = [];
  totalDebito = 0;
  totalCredito = 0;
  centroCosto = null;
  cuentasAnticipos: any[] = [];
  usuarios: any[] = [];
  documentosCp:any[]=[];
  sucursal = null;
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
    public companiasService: CompaniasService,
    public adelantoViaticosService: AdelantoViaticosService,
    public anticiposService: AnticiposService,
    public cuentasBancosService: CuentasBancosService,
    public centroCostosService: UsuarioCentrosCostosService,
    public proveedoresService: ProveedoresService,
    public documentosCpService: DocumentosCpService,
    public sucursalesService: SucursalesService
  ) {

    this.cargarUsuarios();
  }
  // PAGINATED DATA
  get paginatedData(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  async cargarUsuarios() {
    this.usuarios = await this.usuariosService.syncGetUsuariosToPromise();
  }

  async cargarBancos() {
    let cuentasBancos: any =
      await this.cuentasBancosService.syncGetCuentasBancosToPromise();

    let centroCosto =
      await this.centroCostosService.syncGetCentrosDeCostoToPromise(
        'S',
        this.adelantoViaticosService.adelantoViatico.iD_SUCURSAL
      );
    if (centroCosto.length > 0) {
      this.centroCosto = centroCosto[0].centrO_COSTO;
    }
    this.cuentasBancos = cuentasBancos.filter(
      (item) =>
        item.id ==
        this.adelantoViaticosService.adelantoViatico.iD_CUENTA_CREDITO
    );
    this.cuentasAnticipos = cuentasBancos.filter(
      (item) =>
        item.id == this.adelantoViaticosService.adelantoViatico.iD_CUENTA_DEBITO
    );
  }

  todos($event) {
    let todos = $event.detail.checked;
    if (todos) {
      this.data = [...this.dataDiarioDB];
      this.pageSize = this.data.length;
    } else {
      this.data = [...this.dataDiarioDB];
      this.data = this.data.filter((e) => e.fuente == 'CG');
    }
  }

  fuenteChange($event) {
    let fuente = $event.detail.value;
    console.log(this.dataDiarioDB, 'this.dataDiarioDB');
    let data = [...this.dataDiarioDB];
    this.data = data.filter((e) => e.fuente == fuente);
    console.log(fuente, 'fuente');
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
  regresar() {
    this.router.navigateByUrl(
      '/inicio/detalle-anticipo/' +
        this.adelantoViaticosService.adelantoViatico.id
    );
  }

  async ionViewWillEnter() {
    this.data = [];
    this.rows = [];
    this.temp = [];

    this.currentPage = 1;

    this.centros = [];
    this.totalDebito = 0;
    this.totalCredito = 0;

    let adelantoViatico: any = localStorage.getItem('adelantoViatico');
    this.adelantosService.adelantoViatico = JSON.parse(adelantoViatico);
    this.alertasService.presentaLoading('Cargando datos...');
    this.cargarBancos();
    let usuarios = [];
    this.centros = await this.companiasService.syncGetCompaniaCuentaGastos(1); // this.adelantosService.adelantoViatico.ID
    this.cuentasGastos =
      await this.companiasService.syncGetCompaniaCuentaGastos(1); //   this.adelantosService.adelantoViatico.coD_COMPANIA
    let anticipo = await this.procesoContableService.syncGetAsientoDiario(
      this.adelantosService.adelantoViatico.asientO_APERTURA
    );

    this.diarioDB = await this.procesoContableService.syncGetDiario(
      this.adelantosService.adelantoViatico.asientO_APERTURA
    );
    let sucursales = await  this.sucursalesService.syncGetSucursalesToPromise();
       this.sucursal = sucursales.find(
          (s) => s.id === this.adelantosService.adelantoViatico.iD_SUCURSAL
        );

   console.log('sucursalsucursal√',this.sucursal);

    if (anticipo.length > 0) {
      this.diarioDB = this.diarioDB.concat(
        await this.procesoContableService.syncGetDiario(
          anticipo[0].asientO_CIERRE
        )
      );
      console.log(this.diarioDB, 'this.diarioDB1');
    }

    this.asientoDB = await this.procesoContableService.syncGetAsientoDiario(
      this.adelantosService.adelantoViatico.asientO_APERTURA
    );
    console.log(this.asientoDB, 'this.asientoDB1');

    let consecutivo = this.diarioDB.length;
    let totalDiario = 0;

    this.gastosService
      .syncGetGastosAnticipoToPtomise(this.adelantosService.adelantoViatico.id)
      .then(
        async (gastos: any) => {
          let tipoCambioVenta = await this.adelantosService.syncGetTipoCambio(this.sucursal.codigO_SUCURSAL, 'TVEN');
          let tipoCambioCompra = await this.adelantosService.syncGetTipoCambio(this.sucursal.codigO_SUCURSAL, 'TCOM');
          // start
          console.log(gastos, 'gastos');

          this.documentosCp = []; // Initialize array if not already initialized

          // First loop to create documentos CP
          for (let g = 0; g < gastos.length; g++) {
            const currentGasto = gastos[g]; // Store reference to current gasto

            if (currentGasto.numero) {
              let proveedor = await this.proveedoresService.syncGetProveedoresSoflandContribuyenteToPromise(
                currentGasto.numero
              );

              let cuenta = this.cuentasGastos.find(c => c.cuentA_ID == currentGasto.iD_CUENTA_GASTO);
              console.log('cuenta');

              if (proveedor.length > 0) {
                console.log('gasto', currentGasto);

                let subtipo = cuenta && cuenta.subtipo ? cuenta.subtipo : null;
                console.log('subtipo', subtipo);

                let documentoCp = this.documentosCpService.crearDocumentoCP(
                  currentGasto, // Use the stored reference
                  proveedor[0],
                  tipoCambioCompra.monto,
                  subtipo
                );

                this.documentosCp.push(documentoCp);
                console.log('documentoCp', documentoCp);
              }

              console.log('proveedor', proveedor);
            }
          }

          // Second loop for processing diarios
          for (let gastoIndex = 0; gastoIndex < gastos.length; gastoIndex++) {
            const gasto: any = gastos[gastoIndex];

            let users = await this.usuariosService.syncGetUsuariosToPromise();
            let usuario = users.findIndex((e) => e.usuario == gasto.usuario);
            let nombre =
              usuario >= 0
                ? users[usuario].nombre + ' ' + users[usuario].apellido
                : '';

            console.log('gasto', gasto);

            consecutivo++;

            let referencia = `Usuario : ${nombre} ${gasto.usuario} - Gastos ${
              gasto.nombrE_CUENTA
            } ${format(
              new Date(this.adelantosService.adelantoViatico.fechA_INICIAL),
              'MM/dd/yyyy'
            )}  ${format(
              new Date(this.adelantosService.adelantoViatico.fechA_FINAL),
              'MM/dd/yyyy'
            )}`;

            totalDiario += gasto.total;

            if (gasto.porcentajeiva > 0) {
              this.nuevosDiarioDB.push(
                await this.cierreContableService.generarDiario(
                  'CG',
                  this.adelantosService.adelantoViatico.iD_SUCURSAL,
                  null,
                  consecutivo,
                  this.centroCosto,
                  `Usuario : ${nombre}  ${gasto.usuario} - Gastos ${
                    gasto.nombrE_CUENTA
                  } ${format(
                    new Date(
                      this.adelantosService.adelantoViatico.fechA_INICIAL
                    ),
                    'MM/dd/yyyy'
                  )}  ${format(
                    new Date(this.adelantosService.adelantoViatico.fechA_FINAL),
                    'MM/dd/yyyy'
                  )}`,
                  false,
                  this.adelantosService.adelantoViatico.moneda,
                  gasto.total, //  - gasto.montoiva,
                  false,
                  true,
                  gasto.numerO_CUENTA,
                  this.sucursal.codigO_SUCURSAL//remplazar
                )
              );
              consecutivo++;
              this.nuevosDiarioDB.push(
                await this.cierreContableService.generarDiario(
                  'CG',
                  this.adelantosService.adelantoViatico.iD_SUCURSAL,
                  null,
                  consecutivo,
                  this.centroCosto,
                  `Usuario : ${nombre} ${gasto.usuario} - IVA Gastos ${
                    gasto.nombrE_CUENTA
                  } ${format(
                    new Date(
                      this.adelantosService.adelantoViatico.fechA_INICIAL
                    ),
                    'MM/dd/yyyy'
                  )}  ${format(
                    new Date(this.adelantosService.adelantoViatico.fechA_FINAL),
                    'MM/dd/yyyy'
                  )}`,
                  false,
                  this.adelantosService.adelantoViatico.moneda,
                  gasto.montoiva,
                  false,
                  true,
                  gasto.numerO_CUENTA,
                    this.sucursal.codigO_SUCURSAL//remplazar
                )
              );
            } else {
              // consecutivo++;
              this.nuevosDiarioDB.push(
                await this.cierreContableService.generarDiario(
                  'CG',
                  this.adelantosService.adelantoViatico.iD_SUCURSAL,
                  null,
                  consecutivo,
                  this.centroCosto,
                  referencia,
                  false,
                  this.adelantosService.adelantoViatico.moneda,
                  gasto.total,
                  false,
                  true,
                  gasto.numerO_CUENTA,
                    this.sucursal.codigO_SUCURSAL//remplazar
                )
              );
            }
            let iu = usuarios.findIndex((e) => e == gasto.usuario);
            console.log(iu, 'iu');
            if (iu < 0) {
              usuarios.push(gasto.usuario);
              consecutivo++;

              let diario = await this.cierreContableService.generarDiario(
                'CG',
                this.adelantosService.adelantoViatico.iD_SUCURSAL,
                null,
                consecutivo,
                '00-00-000-000-000',
                `Usuario : ${nombre}   ${
                  gasto.usuario
                } -  Liquidación de viáticos Anticipo ${format(
                  new Date(this.adelantosService.adelantoViatico.fechA_INICIAL),
                  'MM/dd/yyyy'
                )}  ${format(
                  new Date(this.adelantosService.adelantoViatico.fechA_FINAL),
                  'MM/dd/yyyy'
                )}`,
                false,
                this.adelantosService.adelantoViatico.moneda,
                gasto.montO_ANTICIPO,
                true,
                false,
                this.cuentasBancos[0].numerO_CUENTA,
                  this.sucursal.codigO_SUCURSAL//remplazar
              );
              this.nuevosDiarioDB.push(diario);
              if (gasto.restante > 0) {
                consecutivo++;
                let postSobrante =
                  await this.cierreContableService.generarDiario(
                    'CG',
                    this.adelantosService.adelantoViatico.iD_SUCURSAL,
                    null,
                    consecutivo, // use the number 4 directly
                    this.centroCosto,
                    `Usuario :  ${nombre}  ${
                      gasto.usuario
                    } -  Sobrante de viáticos Anticipo ${format(
                      new Date(
                        this.adelantosService.adelantoViatico.fechA_INICIAL
                      ),
                      'MM/dd/yyyy'
                    )}  ${format(
                      new Date(
                        this.adelantosService.adelantoViatico.fechA_FINAL
                      ),
                      'MM/dd/yyyy'
                    )}`,
                    true,
                    this.adelantosService.adelantoViatico.moneda,
                    gasto.restante,
                    false,
                    true,
                    this.cuentasBancos[0].numerO_CUENTA,
                      this.sucursal.codigO_SUCURSAL//remplazar
                  );
                  console.log(postSobrante, 'postSobrante');
                this.nuevosDiarioDB.push(postSobrante);
              }

              if (gasto.excedente > 0) {
                consecutivo++;
                let postExcedente =
                  await this.cierreContableService.generarDiario(
                    'CG',
                    this.adelantosService.adelantoViatico.coD_COMPANIA,
                    null,
                    consecutivo, // use the number 4 directly
                    this.centroCosto,
                    `Usuario :   ${nombre} ${
                      gasto.usuario
                    } -  Excedente de viáticos Anticipo ${format(
                      new Date(
                        this.adelantosService.adelantoViatico.fechA_INICIAL
                      ),
                      'MM/dd/yyyy'
                    )}  ${format(
                      new Date(
                        this.adelantosService.adelantoViatico.fechA_FINAL
                      ),
                      'MM/dd/yyyy'
                    )}`,
                    true,
                    this.adelantosService.adelantoViatico.moneda,
                    gasto.excedente,
                    true,
                    false,
                    this.cuentasBancos[0].numerO_CUENTA,
                      this.sucursal.codigO_SUCURSAL//remplazar
                  );
                this.nuevosDiarioDB.push(postExcedente);
              }
            }

            if (gastoIndex == gastos.length - 1) {
              console.log(this.nuevosDiarioDB, 'this.nuevosDiarioDB');
              console.log(this.diarioDB, 'this.diarioDB');
              //  this.data = this.nuevosDiarioDB;
              this.dataDiarioDB = [
                ...(this.dataDiarioDB || []),
                ...(Array.isArray(this.diarioDB) ? this.diarioDB : []),
                ...(Array.isArray(this.nuevosDiarioDB) ? this.nuevosDiarioDB : [])
              ];
              console.log(this.dataDiarioDB, 'this.dataDiarioDB');
              this.data = [...this.dataDiarioDB];
              this.data = this.data.filter((e) => e.fuente == 'CG');
              this.pageSize = this.data.length;
              console.log(this.data, 'data');
              this.totalDebito = 0;
              this.totalDebito +=
                this.adelantosService.adelantoViatico.monto +
                this.adelantoViaticosService.adelantoViatico.excedente;

              this.dataDiarioDB.forEach((diario, index) => {
                if (diario.fuente == 'CG') {
                  if (diario.creditO_LOCAL > 0) {
                    this.totalCredito += diario.creditO_LOCAL;
                  }
                }
              });

              //  cargar lineas   liquidacion, sobrantes, excedentes
              this.nuevosDiarioDB.sort((a, b) => a.consecutivo - b.consecutivo);

              this.alertasService.loadingDissmiss();
            }
          }

          // end
        },
        (error) => {
          this.alertasService.loadingDissmiss();
          this.alertasService.message('Error', 'Error al cargar los gastos');
        }
      );
  }
  async ionViewWillEnter22() {
    this.data = [];
    this.rows = [];
    this.temp = [];

    this.currentPage = 1;

    this.centros = [];
    this.totalDebito = 0;
    this.totalCredito = 0;

    let adelantoViatico: any = localStorage.getItem('adelantoViatico');
    this.adelantosService.adelantoViatico = JSON.parse(adelantoViatico);
    this.alertasService.presentaLoading('Cargando datos...');
    this.cargarBancos();
    let usuarios = [];
    this.centros = await this.companiasService.syncGetCompaniaCuentaGastos(1); // this.adelantosService.adelantoViatico.ID
    this.cuentasGastos =
      await this.companiasService.syncGetCompaniaCuentaGastos(1); //   this.adelantosService.adelantoViatico.coD_COMPANIA
    let anticipo = await this.procesoContableService.syncGetAsientoDiario(
      this.adelantoViaticosService.adelantoViatico.asientO_APERTURA
    );

    this.diarioDB = await this.procesoContableService.syncGetDiario(
      this.adelantosService.adelantoViatico.asientO_APERTURA
    );

    if (anticipo.length > 0) {
      this.diarioDB = this.diarioDB.concat(
        await this.procesoContableService.syncGetDiario(
          anticipo[0].asientO_CIERRE
        )
      );
      console.log(this.diarioDB, 'this.diarioDB1');
    }

    this.asientoDB = await this.procesoContableService.syncGetAsientoDiario(
      this.adelantosService.adelantoViatico.asientO_APERTURA
    );
    console.log(this.asientoDB, 'this.asientoDB1');

    let consecutivo = this.diarioDB.length;
    let totalDiario = 0;

    this.gastosService
      .syncGetGastosAnticipoToPtomise(this.adelantosService.adelantoViatico.id)
      .then(
        async (gastos:any) => {
          let tipoCambioVenta = await this.adelantosService.syncGetTipoCambio(1, 'TVEN');
          let tipoCambioCompra = await this.adelantosService.syncGetTipoCambio(1, 'TCOM');
          // start
          console.log(gastos, 'gastos');
          for(let  g = 0; g < gastos.length; g++){
            if(gastos[g].numero){
              let proveedor =   await this.proveedoresService.syncGetProveedoresSoflandContribuyenteToPromise(
                gastos[g].numero
              );
              let cuenta = this.cuentasGastos.find( c => c.cuentA_ID ==
                gastos[g].iD_CUENTA_GASTO
              )
              console.log('cuenta')
            if(proveedor.length > 0){
              console.log('gasto', gastos[g])

              let subtipo = cuenta.subtipo ? cuenta.subtipo : null;
              console.log('subtipo',subtipo);
              let documentoCp =  this.documentosCpService.crearDocumentoCP(
                gastos[g],
                proveedor[0],
                tipoCambioCompra.monto,
                subtipo
              );
              this.documentosCp.push(documentoCp);
              console.log('documentoCp',documentoCp);
            }
              console.log('proveedor',proveedor);
            }

          }

          for (let gastoIndex = 0; gastoIndex < gastos.length; gastoIndex++) {
            const gasto: any = gastos[gastoIndex];

            let users = await this.usuariosService.syncGetUsuariosToPromise();
            let usuario = users.findIndex((e) => e.usuario == gasto.usuario);
            let nombre =
              usuario >= 0
                ? users[usuario].nombre + ' ' + users[usuario].apellido
                : '';

            console.log('gasto', gasto);

            consecutivo++;

            let referencia = `Usuario : ${nombre} ${gasto.usuario} - Gastos ${
              gasto.nombrE_CUENTA
            } ${format(
              new Date(this.adelantosService.adelantoViatico.fechA_INICIAL),
              'MM/dd/yyyy'
            )}  ${format(
              new Date(this.adelantosService.adelantoViatico.fechA_FINAL),
              'MM/dd/yyyy'
            )}`;

            totalDiario += gasto.total;

            if (gasto.porcentajeiva > 0) {
              this.nuevosDiarioDB.push(
                await this.cierreContableService.generarDiario(
                  'CG',
                  this.adelantosService.adelantoViatico.iD_SUCURSAL,
                  null,
                  consecutivo,
                  this.centroCosto,
                  `Usuario : ${nombre}  ${gasto.usuario} - Gastos ${
                    gasto.nombrE_CUENTA
                  } ${format(
                    new Date(
                      this.adelantosService.adelantoViatico.fechA_INICIAL
                    ),
                    'MM/dd/yyyy'
                  )}  ${format(
                    new Date(this.adelantosService.adelantoViatico.fechA_FINAL),
                    'MM/dd/yyyy'
                  )}`,
                  false,
                  this.adelantosService.adelantoViatico.moneda,
                  gasto.total, // - gasto.montoiva,
                  false,
                  true,
                  gasto.numerO_CUENTA,
                    this.sucursal.codigO_SUCURSAL//remplazar
                )
              );
              consecutivo++;
              this.nuevosDiarioDB.push(
                await this.cierreContableService.generarDiario(
                  'CG',
                  this.adelantosService.adelantoViatico.iD_SUCURSAL,
                  null,
                  consecutivo,
                  this.centroCosto,
                  `Usuario : ${nombre} ${gasto.usuario} - IVA Gastos ${
                    gasto.nombrE_CUENTA
                  } ${format(
                    new Date(
                      this.adelantosService.adelantoViatico.fechA_INICIAL
                    ),
                    'MM/dd/yyyy'
                  )}  ${format(
                    new Date(this.adelantosService.adelantoViatico.fechA_FINAL),
                    'MM/dd/yyyy'
                  )}`,
                  false,
                  this.adelantosService.adelantoViatico.moneda,
                  gasto.montoiva,
                  false,
                  true,
                  gasto.numerO_CUENTA,
                    this.sucursal.codigO_SUCURSAL//remplazar
                )
              );
            } else {
              // consecutivo++;
              this.nuevosDiarioDB.push(
                await this.cierreContableService.generarDiario(
                  'CG',
                  this.adelantosService.adelantoViatico.iD_SUCURSAL,
                  null,
                  consecutivo,
                  this.centroCosto,
                  referencia,
                  false,
                  this.adelantosService.adelantoViatico.moneda,
                  gasto.total,
                  false,
                  true,
                  gasto.numerO_CUENTA,
                    this.sucursal.codigO_SUCURSAL//remplazar
                )
              );
            }
            let iu = usuarios.findIndex((e) => e == gasto.usuario);
            console.log(iu, 'iu');
            if (iu < 0) {
              usuarios.push(gasto.usuario);
              consecutivo++;

              let diario = await this.cierreContableService.generarDiario(
                'CG',
                this.adelantosService.adelantoViatico.iD_SUCURSAL,
                null,
                consecutivo,
                '00-00-000-000-000',
                `Usuario : ${nombre}   ${
                  gasto.usuario
                } -  Liquidación de viáticos Anticipo ${format(
                  new Date(this.adelantosService.adelantoViatico.fechA_INICIAL),
                  'MM/dd/yyyy'
                )}  ${format(
                  new Date(this.adelantosService.adelantoViatico.fechA_FINAL),
                  'MM/dd/yyyy'
                )}`,
                false,
                this.adelantosService.adelantoViatico.moneda,
                gasto.montO_ANTICIPO,
                true,
                false,
                this.cuentasBancos[0].numerO_CUENTA,
                  this.sucursal.codigO_SUCURSAL//remplazar
              );
              this.nuevosDiarioDB.push(diario);
              if (gasto.restante > 0) {
                consecutivo++;
                let postSobrante =
                  await this.cierreContableService.generarDiario(
                    'CG',
                    this.adelantosService.adelantoViatico.iD_SUCURSAL,
                    null,
                    consecutivo, // use the number 4 directly
                    this.centroCosto,
                    `Usuario :  ${nombre}  ${
                      gasto.usuario
                    } -  Sobrante de viáticos Anticipo ${format(
                      new Date(
                        this.adelantosService.adelantoViatico.fechA_INICIAL
                      ),
                      'MM/dd/yyyy'
                    )}  ${format(
                      new Date(
                        this.adelantosService.adelantoViatico.fechA_FINAL
                      ),
                      'MM/dd/yyyy'
                    )}`,
                    true,
                    this.adelantosService.adelantoViatico.moneda,
                    gasto.restante,
                    false,
                    true,
                    this.cuentasBancos[0].numerO_CUENTA,
                      this.sucursal.codigO_SUCURSAL//remplazar
                  );
                  console.log(postSobrante, 'postSobrante');
                this.nuevosDiarioDB.push(postSobrante);
              }

              if (gasto.excedente > 0) {
                consecutivo++;
                let postExcedente =
                  await this.cierreContableService.generarDiario(
                    'CG',
                    this.adelantosService.adelantoViatico.coD_COMPANIA,
                    null,
                    consecutivo, // use the number 4 directly
                    this.centroCosto,
                    `Usuario :   ${nombre} ${
                      gasto.usuario
                    } -  Excedente de viáticos Anticipo ${format(
                      new Date(
                        this.adelantosService.adelantoViatico.fechA_INICIAL
                      ),
                      'MM/dd/yyyy'
                    )}  ${format(
                      new Date(
                        this.adelantosService.adelantoViatico.fechA_FINAL
                      ),
                      'MM/dd/yyyy'
                    )}`,
                    true,
                    this.adelantosService.adelantoViatico.moneda,
                    gasto.excedente,
                    true,
                    false,
                    this.cuentasBancos[0].numerO_CUENTA,
                      this.sucursal.codigO_SUCURSAL//remplazar
                  );
                this.nuevosDiarioDB.push(postExcedente);
              }
            }

            if (gastoIndex == gastos.length - 1) {
              console.log(this.nuevosDiarioDB, 'this.nuevosDiarioDB');
              console.log(this.diarioDB, 'this.diarioDB');
              //  this.data = this.nuevosDiarioDB;
              this.dataDiarioDB = [
                ...(this.dataDiarioDB || []),
                ...(Array.isArray(this.diarioDB) ? this.diarioDB : []),
                ...(Array.isArray(this.nuevosDiarioDB) ? this.nuevosDiarioDB : [])
              ];
              console.log(this.dataDiarioDB, 'this.dataDiarioDB');
              this.data = [...this.dataDiarioDB];
              this.data = this.data.filter((e) => e.fuente == 'CG');
              this.pageSize = this.data.length;
              console.log(this.data, 'data');
              this.totalDebito = 0;
              this.totalDebito +=
                this.adelantosService.adelantoViatico.monto +
                this.adelantoViaticosService.adelantoViatico.excedente;

              this.dataDiarioDB.forEach((diario, index) => {
                if (diario.fuente == 'CG') {
                  if (diario.creditO_LOCAL > 0) {
                    this.totalCredito += diario.creditO_LOCAL;
                  }
                }
              });

              //  cargar lineas   liquidacion, sobrantes, excedentes
              this.nuevosDiarioDB.sort((a, b) => a.consecutivo - b.consecutivo);

              this.alertasService.loadingDissmiss();
            }
          }

          // end
        },
        (error) => {
          this.alertasService.loadingDissmiss();
          this.alertasService.message('Error', 'Error al cargar los gastos');
        }
      );
  }
  cerrarModal() {
    this.modalCtrl.dismiss();
  }

  async centrosCostos() {
    const modal = await this.modalCtrl.create({
      component: CentroCostosPage,
      cssClass: 'ui-modal',
      mode: 'ios',
      componentProps: {
        centroCostos: this.centros,
      },
    });

    modal.present();
    const { data } = await modal.onWillDismiss();
    if (data != undefined) {
      //this.centroCosto  = data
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

  async liquidar() {
   //    let sucursal = this.companiasService
    this.alertasService.presentaLoading('Guadando cambios...');
    let paquete = 'CG';
    let consecutivo =
      await this.adelantoViaticosService.syncGetUltimoConsecutivo(1, paquete);
    let numAsiento = this.incrementString(
      paquete,
      consecutivo ? consecutivo.asiento : null
    );
    let tipO_ASIENTO = 'CG';
    let contabilidad = 'A';
    let origen = 'CG';
    let clasE_ASIENTO = 'N';

    let asientoDiario: ONE_Asiento_Diario =
      await this.cierreContableService.generarAsiento(
        1,
        numAsiento,
        this.adelantoViaticosService.adelantoViatico.asientO_APERTURA,
        paquete,
        tipO_ASIENTO,
        contabilidad,
        origen,
        clasE_ASIENTO,
        true,
        this.adelantoViaticosService.adelantoViatico.moneda,
        this.adelantoViaticosService.adelantoViatico.monto,
        true,
        false,
        `Liquidacion Anticipo`,
        this.sucursal.codigO_SUCURSAL // replace
      );
      for(let d = 0; d < this.documentosCp.length; d++){
        await this.documentosCpService.syncPostDocumentoCPToPromise(this.documentosCp[d]);
        }

    this.nuevosDiarioDB.forEach(async (diario, index) => {
      diario.asiento = numAsiento;
      if (index == this.nuevosDiarioDB.length - 1) {
        let anticipo = await this.procesoContableService.syncGetAsientoDiario(
          this.adelantoViaticosService.adelantoViatico.asientO_APERTURA
        );
        anticipo[0].asientO_CIERRE = numAsiento;
        await this.procesoContableService.syncPutAsientoDiarioToPromise(
          anticipo[0]
        );
        await this.procesoContableService.syncPostAsientoDiarioToPromise(
          asientoDiario
        );

        this.adelantosService.adelantoViatico.estado = 'F';
        this.adelantoViaticosService.adelantoViatico.asientO_CIERRE =
          numAsiento;
          this.adelantoViaticosService.adelantoViatico.editadO_POR = this.usuariosService.usuario.usuario;
          this.adelantoViaticosService.adelantoViatico.completadO_POR = this.usuariosService.usuario.usuario;
        await this.adelantosService.syncPuttAdelantoViaticosToPromise(
          this.adelantosService.adelantoViatico
        );
        // [this.postAsiento, this.postSobrante]
        await this.procesoContableService.syncPostDiarioToPromise(
          this.adelantosService.adelantoViatico.restante > 0
            ? this.nuevosDiarioDB
            : this.nuevosDiarioDB
        );

        this.lienasAnticiposService
          .syncGetLineasAnriciposToPromise(
            this.adelantosService.adelantoViatico.id
          )
          .then(
          async  (resp) => {
              for (let index = 0; index < resp.length; index++) {
                const linea = resp[index];
                linea.estado = 'F';
                await this.lienasAnticiposService.syncPutLineaAnticipoToPromise(linea);

                const usuario = this.usuarios.find((u) => u.usuario === linea.usuario);

                const estadoCuenta: EstadosCuenta = {
                  id: null,
                  anticipo: true,
                  referencia: this.adelantosService.adelantoViatico.numerO_TRANSACCION,
                  iD_USUARIO: usuario.id,
                  fecha: format(new Date(), 'MM/dd/yyyy'),
                  fechA_INICIAL: format(
                    new Date(this.adelantosService.adelantoViatico.fechA_INICIAL),
                    'MM/dd/yyyy'
                  ),
                  fechA_FINAL: format(
                    new Date(this.adelantosService.adelantoViatico.fechA_FINAL),
                    'MM/dd/yyyy'
                  ),
                  monto: linea.monto,
                  restante: linea.restante,
                  utilizado: linea.utilizado,
                  observaciones: 'observaciones',
                };

                await this.estadosCuentaService.syncPostEstadosCuentaToPromise(estadoCuenta);

                if (index === resp.length - 1) {
                  await this.alertasService.loadingDissmiss();
                  this.cerrarModal();
                  this.router.navigateByUrl('/inicio/control-estados-cuenta', {
                    replaceUrl: true,
                  });
                }
              }

            },
            (error) => {
              console.log('error', error);
            }
          );
      }
    });
  }
}
