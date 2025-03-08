import { Component, OnInit } from '@angular/core';
import { format } from 'date-fns';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { ModalController, PopoverController } from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { CompaniasService } from 'src/app/services/companias.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';

@Component({
  selector: 'app-filtro-anticipos',
  templateUrl: './filtro-anticipos.page.html',
  styleUrls: ['./filtro-anticipos.page.scss'],
})
export class FiltroAnticiposPage implements OnInit {
  formatoFecha = new Date(format(new Date(), 'yyy/MM/dd')).toISOString();
  companias: any[] = [];
  moneda = '₡';
  estado = 'null';
  compania = null;
  valor1 = null;
  valor2 = null;
  monedas = [
    { id: '₡', valor: '₡' },
    { id: '$', valor: '$' },
  ];
  estatuses = [
    {
      id: 'P',
      valor: 'Pendiente',
    },
    {
      id: 'RA',
      valor: 'Requiere Aprobación',
    },
    {
      id: 'A',
      valor: 'Aprobado',
    },
    {
      id: 'R',
      valor: 'Rechazado',
    },
    {
      id: 'F',
      valor: 'Finalizado',
    },
    {
      id: '',
      valor: 'Todos',
    },
  ];
  true = true;
  usuarios: any[] = [];
  usuario = null;
  gastos: any[] = [];
  gasto = null;
  anticipo = null;
  constructor(
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public popOverCtrl: PopoverController,
    public companiasService: CompaniasService,
    public usuariosService: UsuariosService,
    public tiposGastosService: TiposGastosService
  ) {}

  ngOnInit() {
    this.usuariosService.syncGetUsuariosToPromise().then((resp) => {
      resp.forEach((usuario) => {
        let data = {
          id: usuario.id,
          valor: usuario.nombre + ' ' + usuario.apellido,
        };
        this.usuarios.push(data);
      });
    });
    this.companiasService.syncGetCompaniasToPromise().then((companias) => {
      companias.forEach((compania) => {
        let data = {
          id: compania.id,
          valor: compania.nombre,
        };
        this.companias.push(data);
      });
    });

    this.tiposGastosService.getgastosToPromise().then((resp) => {
      resp.forEach((gasto) => {
        let data = {
          id: gasto.tipo,
          valor: gasto.descripcion,
        };
        this.gastos.push(data);
      });
    });
  }
  async fecha(identificador: string) {
    const popover = await this.popOverCtrl.create({
      component: CalendarioPopoverPage,
      cssClass: 'my-custom-class',
      translucent: true,
    });

    await popover.present();
    const { data } = await popover.onDidDismiss();

    if (data && data.fecha) {
      const fecha = new Date(data.fecha);
      if (fecha.getDay() === 0) {
        this.alertasService.message(
          'Control de Viáticos',
          'Lo sentimos no se pueden utilizar fechas de corte.'
        );
        return;
      }

      switch (identificador) {
        case 'valor1':
          this.valor1 = fecha;
          break;
        case 'valor2':
          this.valor2 = fecha;
          break;
        default:
          console.warn('Identificador no reconocido:', identificador);
      }
    } else {
      console.warn('Data o fecha no definida');
    }
  }

  filtrarGastos() {
    let filtro = {
      compania: this.compania,
      moneda: this.moneda,
      estatus: this.estado,
      valor1: this.valor1
        ? new Date(format(this.valor1, 'yyy-MM-dd')).toISOString().split('T')[0]
        : null,
      valor2: this.valor2
        ? new Date(format(this.valor2, 'yyy-MM-dd')).toISOString().split('T')[0]
        : null,
    };
    console.log('filtro', filtro);
    this.modalCtrl.dismiss(filtro);
  }
  cerrarModal() {
    this.modalCtrl.dismiss();
  }
}
