import {
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
  ViewChild,
} from '@angular/core';
import { AlertController, ModalController } from '@ionic/angular';
import { LineaAnticipo } from 'src/app/models/adelantoViaticos';
import { LineaGasto } from 'src/app/models/gastos';
import { Sobrantes } from 'src/app/models/sobrantes';
import { SobrantesService } from 'src/app/models/sobrantes.service';
import { AdelantoViaticosService } from 'src/app/services/adelanto-viaticos.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { GastosAnticiposService } from 'src/app/services/gastos-anticipos.service';
import { LineasAnticiposService } from 'src/app/services/lineas-anticipos.service';
import { SobrantesPage } from '../sobrantes/sobrantes.page';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { Notificaciones } from 'src/app/models/notificaciones';
import { EditarGastoPage } from '../editar-gasto/editar-gasto.page';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { Excedentes } from 'src/app/models/excedentes';
import { ExcedentesService } from 'src/app/services/excedentes.service';
import { ExcedentePage } from '../excedente/excedente.page';
import { UsuariosService } from 'src/app/services/usuarios.service';

@Component({
  selector: 'app-linea-gastos',
  templateUrl: './linea-gastos.page.html',
  styleUrls: ['./linea-gastos.page.scss'],
})
export class LineaGastosPage implements OnInit {
  @Input() linea: LineaAnticipo;
  gastos: LineaGasto[] = [];
  observaciones = null;
  isOpen: boolean = false;
  sobrante: Sobrantes = null;
  excedente: Excedentes = null;
  @ViewChild(DatatableComponent) table: DatatableComponent;
  public columns: any;
  public rows: any[] = [];
  temp = [];
  multi: any = 'multi';
  url =
    'https://sde1.sderp.site/api-coris-control-viaticos/api/descargar-archivo?id=';
  constructor(
    public modalCtrl: ModalController,
    public adelantosService: AdelantoViaticosService,
    public lineasAnticiposService: LineasAnticiposService,
    public alertasService: AlertasService,
    public gastosAnticiposService: GastosAnticiposService,
    public sobrantesService: SobrantesService,
    public changeDetector: ChangeDetectorRef,
    public notificacionesService: NotificacionesService,
    public alertCtrl: AlertController,
    public excedentesService: ExcedentesService,
    public usuariosService: UsuariosService
  ) {}

  ngOnInit() {
    console.log(this.linea);
    this.cargarDatos();
  }
  cerrarModal() {
    this.modalCtrl.dismiss();
  }

  async cargarDatos() {
    let usuarios = await this.usuariosService.syncGetUsuariosToPromise();
    let usuario = usuarios.find((u) => u.usuario == this.linea.usuario);
    console.log('usuarios', usuarios);
    this.lineasAnticiposService
      .syncGetGastosLineasToPromise(this.linea.id)
      .then(async (resp) => {
        this.gastos = resp;
        let sobrante =
          await this.sobrantesService.syncGetSobranteAnticipoUsuarioToPromise(
            usuario.id,
            this.adelantosService.adelantoViatico.numerO_TRANSACCION
          );
        console.log('sobrante', sobrante);
        let exedente =
          await this.excedentesService.syncGetExcedenteUsuarioToPromise(
            usuario.id,
            this.adelantosService.adelantoViatico.numerO_TRANSACCION
          );
        this.excedente = exedente[0];
        this.sobrante = sobrante[0];
        console.log(this.sobrante, 'sobrante');
        this.columns = [
          { id: 'referencia', label: 'Factura', size: 2 },
          { id: 'descripcion', label: 'Descripcion', size: 2 },
          { id: 'monto', label: 'Monto', size: 2 },
          { id: 'estatus', label: 'Estatus', size: 2 },
          { id: 'opciones', label: 'Opciones', size: 2 },
        ];
        this.lineasAnticiposService
          .syncGetGastosLineasToPromise(this.linea.id)
          .then((res) => {
            console.log(res);
            this.temp = [...res];

            // push our inital complete list
            this.rows = res;
          });
      });
  }

  editarElemento(row) {
    console.log(row, 'editarElemento');
    let i = this.rows.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.gastoDetalle(this.rows[i]);
    }
  }
  async consultarSobrante() {
    if (this.temp.length != this.rows.filter((e) => e.estado == 'A').length)
      return this.alertasService.message(
        'Control de Viáticos',
        'Lo sentimos!, debes de aprobar todos los gastos antes de proceder!..'
      );
    const modal = await this.modalCtrl.create({
      component: SobrantesPage,
      cssClass: 'ui-modal',
      mode: 'md',
      componentProps: {
        sobrante: this.sobrante,
      },
    });

    modal.present();
    const { data } = await modal.onWillDismiss();
    if (data != undefined) {
    }
  }
  async consultarExcedente() {
    if (this.temp.length != this.rows.filter((e) => e.estado == 'A').length)
      return this.alertasService.message(
        'Control de Viáticos',
        'Lo sentimos!, debes de aprobar todos los gastos antes de proceder!..'
      );
    const modal = await this.modalCtrl.create({
      component: ExcedentePage,
      cssClass: 'ui-modal',
      mode: 'md',
      componentProps: {
        excedente: this.excedente,
      },
    });

    modal.present();
    const { data } = await modal.onWillDismiss();
    if (data != undefined) {
    }
  }

  async gastoDetalle(nuevoGasto) {
    const modal = await this.modalCtrl.create({
      component: EditarGastoPage,
      cssClass: 'ui-modal',
      mode: 'md',
      componentProps: {
        nuevoGasto: nuevoGasto,
        linea: this.linea,
      },
    });

    modal.present();
    const { data } = await modal.onWillDismiss();
    if (data != undefined) {
    }
    this.cargarDatos();
  }

  notificarUsuario() {}
  async rechazar(linea: LineaGasto) {
    const alert = await this.alertCtrl.create({
      header: 'Rechazar Gasto',
      subHeader: 'Detallar motivo',
      mode: 'ios',
      buttons: ['OK'],
      inputs: [
        {
          type: 'textarea',
          placeholder: 'A little about yourself',
        },
      ],
    });

    await alert.present();
  }

  async actualizarLineaAnticipo() {
    if (this.sobrante && this.sobrante.estado != 'A')
      return this.alertasService.message(
        'SD1',
        'Lo sentimos, debes de aprobar el sobrante antes de proceder!..'
      );
    if (this.temp.length != this.rows.filter((e) => e.estado == 'A').length)
      return this.alertasService.message(
        'Control de Viáticos',
        'Lo sentimos!, debes de aprobar todos los gastos antes de proceder!..'
      );
    const alert = await this.alertCtrl.create({
      header: 'Control de Viáticos',
      subHeader: '¿Desea completar la linea anticipo?',
      mode: 'ios',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {},
        },
        {
          text: 'Continuar',
          role: 'confirm',
          handler: () => {
            this.actualizar();
          },
        },
      ],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }

  actualizar() {
    this.alertasService.presentaLoading('Guardando cambios...');
    this.linea.estado = 'A';
    this.lineasAnticiposService.syncPutLineaAnticipoToPromise(this.linea).then(
      (resp: LineaAnticipo) => {
        this.alertasService.loadingDissmiss();
        this.alertasService.message(
          'Control de Viáticos',
          'Linea Anticipo Completada!..'
        );
      },
      (error) => {
        this.alertasService.loadingDissmiss();
        this.alertasService.message(
          'Control de Viáticos',
          'Lo sentimos algo salio mal!..'
        );
      }
    );
  }
}
