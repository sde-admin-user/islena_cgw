import { Component, ChangeDetectorRef } from '@angular/core';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { GraficosService } from 'src/app/services/graficos.service';
import { EstadisticasPage } from '../estadisticas/estadisticas.page';
import { AlertController, ModalController, PopoverController } from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { LineaGastosSinAnticipoPage } from '../linea-gastos-sin-anticipo/linea-gastos-sin-anticipo.page';
import { LiquidacionSinAnticipoPage } from '../liquidacion-sin-anticipo/liquidacion-sin-anticipo.page';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { format } from 'date-fns';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { Router } from '@angular/router';
import { LiquidacionSinAnticipoService } from 'src/app/services/liquidacion-sin-anticipo.service';
import { AprobadoresService } from 'src/app/services/aprobadores.service';
import { CorreoService } from 'src/app/services/correo.service';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { Notificaciones } from 'src/app/models/notificaciones';
interface usuariosGastos {
  usuario: string;
  pendientes: number;
  utilizado: number;
  gastos: GastoSinAnticipo[];
}
interface filtros {
  nombre: any;
  filtro: any;
}

interface apro {
  id: number;
  usuario: string;
  nombre: string;
  apellido: string;
  role: string;
  coD_COMPANIA: string;
  departamento: string;

}
@Component({
  selector: 'app-liquidacion-gastos-sin-anticipo',
  templateUrl: './liquidacion-gastos-sin-anticipo.page.html',
  styleUrls: ['./liquidacion-gastos-sin-anticipo.page.scss'],
})
export class LiquidacionGastosSinAnticipoPage {
  isOpen: boolean = false;
  lineas: GastoSinAnticipo[] = [];
  totalLineas: GastoSinAnticipo[] = [];
  usuarios = [];
  lineasPendientes = 0;
  gastos: usuariosGastos[] = [];
  img = null;
  file: any = null;
  p = 0;
  ra = 0;
  a = 0;
  r = 0;
  segment = 'P';
  identificador = null;
  utilizado = 0;
  data: any[] = [];
  rows = [];
  temp: any[] = [];
  pageSize = 3;
  currentPage = 1;
  filtro: filtros = { nombre: 'Usuario', filtro: 'usuario' };
  formatoFecha = new Date(format(new Date(), 'yyy/MM/dd')).toISOString();
  opciones = ['COOK', 'CVET', 'CRCB'];
  liquidacion = {
    id: null,
    creadO_POR: null,
    modificadO_POR: null,
    aprobadO_POR: null,
    rechazadO_POR: null,
    estatus: null,
    coD_COMPANIA: null,
    fecha: null,
    fechA_INICIAL: null,
    fechA_FINAL: null,
    asiento: null,
    asientO_CIERRE: null,
    detalle: null,
    moneda: null,
    monto: null,
    observaciones: '',
    lineas: null,
    ultimA_FECHA_MODIFICACION: null,
  };
aprobadores: apro[] = [];
aprobador = false;
estatus = null;
  constructor(
    public gastosSinanticipoService: GastosSinAnticipoService,
    public graficosService: GraficosService,
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public tiposGastosSerivce: TiposGastosService,
    public cd: ChangeDetectorRef,
    public usuariosService: UsuariosService,
    public popOverCtrl: PopoverController,
    public router: Router,
    public liquidacionesSinAnticipoService: LiquidacionSinAnticipoService,
    public aprobadoresService:AprobadoresService,
    public alertCtrl: AlertController,
    public correosService: CorreoService,
    public notificacionesService: NotificacionesService
  ) {}
  guardarLiquidacion() {
    if(this.estatus == 'RA') return this.notificarAprobador();
    this.liquidacion.estatus = this.estatus;
   this.procederLiquidacion();
  }
procederLiquidacion(){
  this.liquidacion.estatus = this.estatus;
  this.alertasService.presentaLoading('Guardando Liquidacion...');
  if (this.gastosSinanticipoService.liquidacionAnticipo) {
 
    this.liquidacionesSinAnticipoService
      .syncPutLiquidacionSinAnticipoToPromise(this.liquidacion)
      .then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();
          this.router.navigate(['/inicio/gastos-sin-anticipo']);
          this.alertasService.message(
            'D1',
            'Liquidacion Actualizada Correctamente'
          );
        },
        async (error) => {
          await this.alertasService.loadingDissmiss();
          this.alertasService.message(
            'D1',
            'Lo sentimos ha ocurrido un error al guardar la liquidacion'
          );
        }
      );
  } else {
    this.liquidacion.fechA_INICIAL = new Date(
      this.gastosSinanticipoService.fechaInicioMes
    );
    this.liquidacion.fechA_FINAL = new Date(
      this.gastosSinanticipoService.fechaFinMes
    );
    this.liquidacion.monto = this.utilizado;
    this.liquidacion.lineas = this.usuarios.length;
    this.liquidacion.coD_COMPANIA =
      this.gastosSinanticipoService.compania.descripcion;
    this.liquidacion.moneda = this.gastosSinanticipoService.moneda;
    this.liquidacion.fecha = new Date();
    this.liquidacion.ultimA_FECHA_MODIFICACION = new Date();
    this.liquidacion.creadO_POR = this.usuariosService.usuario.usuario;
    this.liquidacion.modificadO_POR = this.usuariosService.usuario.usuario;
    let totalGastos = 0;
    this.liquidacionesSinAnticipoService
      .syncPostLiquidacionSinAnticipoToPromise(this.liquidacion)
      .then(
        (resp: any) => {
          this.usuarios.forEach((usuario, index) => {
            usuario.gastos.forEach(async (gasto) => {
              gasto.iD_LINEA_LIQUIDACION = resp.id;
              await this.gastosSinanticipoService.syncPutGastoSinAnticipoToPromise(
                gasto
              );
              if (index == this.usuarios.length - 1) {
                await this.alertasService.loadingDissmiss();
                this.router.navigate(['/inicio/gastos-sin-anticipo']);
                this.alertasService.message(
                  'D1',
                  'Liquidacion Guardada Correctamente'
                );
              }
            });
          });
        },
        async (error) => {
          await this.alertasService.loadingDissmiss();
          this.alertasService.message(
            'D1',
            'Lo sentimos ha ocurrido un error al guardar la liquidacion'
          );
        }
      );
  }
}
 
  async notificarAprobador() {
    const alert = await this.alertCtrl.create({
      header: 'Requiere Aprobación',
      message: 'Esta acción notificara a los aprobadores',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
        
          },
        },
        {
          text: 'Continuar',
          role: 'confirm',
          handler: () => {
          
            if(this.aprobadores.length == 0) return this.alertasService.message('D1','No hay aprobadores configurados');
            this.notificarAprobadores();
            this.procederLiquidacion();
          },
        },
      ],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  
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
  regresar() {
    this.router.navigate(['/inicio/gastos-sin-anticipo']);
  }

  ionViewWillEnter() {
this.datosIniciales();
  }

  datosIniciales(){
 
 
    // if(!this.gastosSinanticipoService.liquidacionAnticipo){
    // return   this.router.navigateByUrl('/inicio/gastos-sin-anticipo',{replaceUrl:true}); 
    // } 
    this.aprobadoresService.syncGetAprobadoresToPromise().then((resp) => {
      this.aprobadores = resp;
      let i = this.aprobadores.findIndex((e) => e.usuario ==  this.usuariosService.usuario.usuario);
      if(i >= 0) this.aprobador = true;
  

      if (this.gastosSinanticipoService.liquidacionAnticipo) {
        this.liquidacion = this.gastosSinanticipoService.liquidacionAnticipo;
        this.estatus = this.liquidacion.estatus;
        this.gastosSinanticipoService.moneda = this.liquidacion.moneda;
        this.gastosSinanticipoService
          .syncGetGastosSinAnticipoLineasToPromise(this.liquidacion.id)
          .then((resp: any) => {
            this.gastosSinanticipoService.gastos = resp;
            this.identificador =
              (this.gastosSinanticipoService.filtro.compania
                ? this.gastosSinanticipoService.filtro.valor1
                : this.gastosSinanticipoService.fechaInicioMes) +
              (this.gastosSinanticipoService.filtro.compania
                ? this.gastosSinanticipoService.filtro.valor2
                : this.gastosSinanticipoService.fechaFinMes);
            this.cargarGastos(this.segment);
           
          });
      } else {
        this.liquidacion = {
          id: null,
          creadO_POR: this.usuariosService.usuario.usuario,
          modificadO_POR: null,
          aprobadO_POR: null,
          rechazadO_POR: null,
          estatus: 'P',
          coD_COMPANIA: this.gastosSinanticipoService.compania.descripcion,
          fecha: new Date(),
          fechA_INICIAL: new Date(this.gastosSinanticipoService.fechaInicioMes),
          fechA_FINAL: new Date(this.gastosSinanticipoService.fechaFinMes),
          asiento: null,
          asientO_CIERRE: null,
          detalle: 'Liquidacion Gastos Sin anticipo',
          moneda: this.gastosSinanticipoService.moneda,
          monto: this.utilizado,
          observaciones: '',
          lineas: this.usuarios.length,
          ultimA_FECHA_MODIFICACION: new Date(),
        };
        this.estatus = this.liquidacion.estatus;
        this.identificador =
          (this.gastosSinanticipoService.filtro.compania
            ? this.gastosSinanticipoService.filtro.valor1
            : this.gastosSinanticipoService.fechaInicioMes) +
          (this.gastosSinanticipoService.filtro.compania
            ? this.gastosSinanticipoService.filtro.valor2
            : this.gastosSinanticipoService.fechaFinMes);
        this.cargarGastos(this.segment);
      
      }

    });
   
    
  }
  async mostrarEstadisiticas() {
    this.isOpen = true;

    const modal = await this.modalCtrl.create({
      component: EstadisticasPage,
      cssClass: 'medium-modal',
      mode: 'ios',
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data != undefined) {
      }
    }
  }
  segmentChanged(data: any) {
    this.segment = data;
    this.cargarGastos(this.segment);
  }
  async lineaGastos(usuario: usuariosGastos) {
    this.isOpen = true;
    const modal = await this.modalCtrl.create({
      component: LineaGastosSinAnticipoPage,
      cssClass: 'medium-modal',
      mode: 'ios',
      componentProps: {
        gastosSinAnticipo: usuario,
      },
    });
    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      this.cargarGastos(this.segment);
      if (data != undefined) {
      }
    }
  }
  cargarGastos(estado) {
    this.utilizado = 0;
    this.gastos = [];
    this.usuarios = [];
    this.p = 0;
    this.ra = 0;
    this.a = 0;
    this.r = 0;

    this.gastosSinanticipoService.gastos.forEach((gasto, index) => {
      if (gasto.moneda == this.gastosSinanticipoService.moneda) {
        this.utilizado += gasto.monto;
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

        if (gasto.estatus == estado) {
          let gastoUsuario = {
            usuario: gasto.usuario,
            pendientes: 0,
            monto: gasto.monto,
            gastos: [gasto],
            estatus: gasto.estatus, // Agrega esta línea
          };

          let i = this.usuarios.findIndex((e) => e.usuario == gasto.usuario);
          if (i < 0) {
            if (
              gasto.estatus == 'P' ||
              gasto.estatus == 'RA' ||
              gasto.estatus == 'R'
            ) {
              gastoUsuario.pendientes = 1;
            }
            this.usuarios.push(gastoUsuario);
          }

          if (i >= 0) {
            if (
              gasto.estatus == 'P' ||
              gasto.estatus == 'RA' ||
              gasto.estatus == 'R'
            ) {
              this.usuarios[i].pendientes += 1;
            }
            this.usuarios[i].monto += gasto.monto;
            this.usuarios[i].gastos.push(gasto);

            // Actualiza el estatus del usuario
            if (gasto.estatus == 'R') {
              this.usuarios[i].estatus = 'R'; // Si al menos uno es rechazado, todos son rechazados
            } else if (
              this.usuarios[i].estatus != 'R' &&
              gasto.estatus == 'P'
            ) {
              this.usuarios[i].estatus = 'P'; // Si al menos uno es pendiente y ninguno es rechazado, todos son pendientes
            } else if (
              this.usuarios[i].estatus != 'R' &&
              this.usuarios[i].estatus != 'P' &&
              gasto.estatus == 'A'
            ) {
              this.usuarios[i].estatus = 'A'; // Si todos son aprobados y ninguno es rechazado o pendiente, todos son aprobados
            }
          }
        }
      }

      if (this.gastosSinanticipoService.gastos.length - 1 == index) {
        this.cargarGraficos();
        this.data = this.usuarios;
        this.temp = [...this.usuarios];
        this.cd.detectChanges();
      }
    });
  }
  cargarGraficos() {
    this.temp = [...this.usuarios];
    this.graficosService.labels = [];
    this.graficosService.data = [];
    this.tiposGastosSerivce.getgastosToPromise().then((resp) => {
      this.tiposGastosSerivce.tiposGastos = resp;
      resp.forEach(async (tipo, index) => {
        if (tipo.descripcion) {
          // Verifica que la descripción no esté vacía
          // Solo agrega la etiqueta si hay al menos un gasto de este tipo y no se ha agregado aún
          if (
            this.gastos.some((usuario) =>
              usuario.gastos.some((gasto) => gasto.iD_TIPO_GASTO == tipo.tipo)
            ) &&
            !this.graficosService.labels.includes(tipo.descripcion)
          ) {
            this.graficosService.labels.push(tipo.descripcion);
            this.graficosService.data.push(0);
          }
        }
        if (index == resp.length - 1) {
          this.usuarios.forEach(async (usuario, index) => {
            usuario.gastos.forEach(async (gasto, indexGasto) => {
              let tipoGasto = this.tiposGastosSerivce.tiposGastos.findIndex(
                (e) => e.tipo == gasto.iD_TIPO_GASTO
              );
              let iD_TIPO_GASTO = null;
              if (tipoGasto >= 0) {
                iD_TIPO_GASTO =
                  this.tiposGastosSerivce.tiposGastos[tipoGasto].descripcion;
              }
              let i = this.graficosService.labels.findIndex(
                (e) => e == iD_TIPO_GASTO
              );
              if (i >= 0) {
                this.graficosService.data[i] += 1;
              }
              if (indexGasto == usuario.gastos.length - 1) {
                await this.alertasService.loadingDissmiss();
                this.graficosService.cargarGRaficos();
              }
            });
            if (index == this.gastos.length - 1) {
              await this.alertasService.loadingDissmiss();
            }
          });
        }
      });
    });
  }

  async liquidacionAnticipo() {
    if(this.liquidacion.estatus != 'A' && this.liquidacion.estatus != 'F'){
      return this.alertasService.message('D1', 'Lo sentimos, el anticipo debe de estar aprobado para continuar!.');
    }
    return  this.router.navigate(['/inicio/liquidacion-sin-anticipo'])}

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  async createTxtFileFromArray() {
    let array = [];
    let promises = this.totalLineas.map(async (linea) => {
      let usuario = await this.usuariosService.getUsuarioToPromise(
        linea.usuario
      );
      let data = `..,${usuario[0].nombre}  ${usuario[0].apellido},..,${
        linea.monto
      },PAGO DE VIATICOS DEL ..).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} AL  ${new Date().toLocaleDateString(
        'es-ES',
        { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
      )},CODIGO 150`;
      array.push(data);
    });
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

  async calendario(identificador: string) {
    let nuevaFecha = null;
    switch (identificador) {
      case 'fechaInicial':
        nuevaFecha = new Date(this.liquidacion.fechA_INICIAL).toISOString();

        break;
      case 'fechaFinal':
        nuevaFecha = new Date(this.liquidacion.fechA_FINAL).toISOString();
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
          this.liquidacion.fechA_INICIAL = new Date(
            this.formatoFecha
          ).toISOString();
          break;
        case 'fechaFinal':
          this.liquidacion.fechA_FINAL = new Date(
            this.formatoFecha
          ).toISOString();
          break;
      }
    }
  }
 

  async notificarAprobadores(){
    this.aprobadores = await this.aprobadoresService.syncGetAprobadoresToPromise();
    this.aprobadores.forEach( async (aprobador, index) =>{

      let notificacion:Notificaciones = {
        id : 0,
        remitente : this.usuariosService.usuario.usuario,
        usuario : aprobador.usuario,
        canal:'web',
        tipo:'N', // Registro Anticipo
        referencia:'Liquidacion Gastos Sin Anticipo',
        estatus:'P',
        fecha: new Date(),
        fechaLimite: new Date(),
        titulo:`Se requiere de su aprobacion para la liquidacion de gastos sin anticipo`,
        descripcion: `Se require de su aprobacion para la liquidacion de gastos sin anticipo`,
     }
  
    
 
   

      let usuarios =  await this.usuariosService.syncGetUsuariosToPromise();
      let i  =  usuarios.findIndex(e => e.usuario == aprobador.usuario);
      if(i >= 0){
      await  this.notificacionesService.syncPostNotificacionToPromise(notificacion) 

        let usuario = usuarios[i];
        let email = {
          toEmail:usuario.correo,
          file:null,
          subject:'Aprobacion Gastos Sin Anticipo',
          body:`
   
    <ul>
    <li>
    Se require de su aprobacion para la liquidacion de gastos sin anticipos..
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
          `
            }
        this.correosService.syncPostEmailToPromise(email)
      }
      if(index == this.aprobadores.length -1){
        this.alertasService.loadingDissmiss();
      }
    })
    
  }




}
