import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MenuController } from '@ionic/angular';
import { AdelantoViaticosService } from 'src/app/services/adelanto-viaticos.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { BancosService } from 'src/app/services/bancos.service';
import { HorarioTarjetasService } from 'src/app/services/horario-tarjetas.service';
import { SolicitudesService } from 'src/app/services/solicitudes.service';
import { TarjetasService } from 'src/app/services/tarjetas.service';
import { TiposDeGastosTarjetasService } from 'src/app/services/tipos-de-gastos-tarjetas.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-nueva-tarjeta',
  templateUrl: './nueva-tarjeta.page.html',
  styleUrls: ['./nueva-tarjeta.page.scss'],
})
export class NuevaTarjetaPage implements OnInit {
  tarjeta = {
    id: null,
    iD_USUARIO: null,
    iD_BANCO: null,
    nombrE_TARJETA: null,
    numerO_TARJETA: null,
    fechA_VENCIMIENTO: null,
    iD_TIPO_TARJETA: 'C',
    iD_MARCA_TARJETA: 'V',
    limitE_DE_CREDITO: 0,
    saldo: 0,
    estado: 'A',
    descripcion: null,
    iD_MONEDA:'C',
    creado_POR: this.usuariosService.usuario.id,
    editadO_POR: null,
    fechA_CREACION: new Date().toISOString().split('T')[0],
    ultimA_FECHA_LIQUIDACION: new Date(),
    fechA_EDICION: null,
      predeterminada: false,
  };
  dias: any[] = [
    {
      id: 1,
      iD_TARJETA: null,
      dia: 'Lunes',
      horA_INICIO: 0,
      horA_FIN: 23,
      estado: true,
    },
    {
      id: 2,
      iD_TARJETA: null,
      dia: 'Martes',
      horA_INICIO: 0,
      horA_FIN: 23,
      estado: true,
    },
    {
      id: 3,
      iD_TARJETA: null,
      dia: 'Miércoles',
      horA_INICIO: 0,
      horA_FIN: 23,
      estado: true,
    },
    {
      id: 4,
      iD_TARJETA: null,
      dia: 'Jueves',
      horA_INICIO: 0,
      horA_FIN: 23,
      estado: true,
    },
    {
      id: 5,
      iD_TARJETA: null,
      dia: 'Viernes',
      horA_INICIO: 0,
      horA_FIN: 23,
      estado: true,
    },
    {
      id: 6,
      iD_TARJETA: null,
      dia: 'Sábado',
      horA_INICIO: 0,
      horA_FIN: 23,
      estado: true,
    },
    {
      id: 0,
      iD_TARJETA: null,
      dia: 'Domingo',
      horA_INICIO: 0,
      horA_FIN: 23,
      estado: true,
    },
  ];
  expiryForm = new FormGroup({
    expiryDate: new FormControl('', [
      Validators.required,
      Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/), // Validates MM/YY format
    ]),
  });
  usuarios: any[] = [];
  tiposGastos: any[] = [];
  bancos: any[] = [];
  horasDia = Array.from({ length: 24 }, (_, i) => {
    const hora =
      i === 0
        ? '12:00AM'
        : i < 12
        ? `${String(i).padStart(2, '0')}:00AM`
        : i === 12
        ? '12:00PM'
        : `${String(i - 12).padStart(2, '0')}:00PM`;

    return { id: i, hora };
  });
  isMenuOpen = false;
  isSolicitudesMenuOpen =  false;
  companyDomainApi = environment.companyDomainApi;
  rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
  solicitudes: any[] = [];
  solicitudSeleccionada: any = null;
  solicitudesEnProceso: any[] = [];
  constructor(
    public router: Router,
    public usuariosService: UsuariosService,
    public tiposGastosService: TiposGastosService,
    public bancosService: BancosService,
    public alertasService: AlertasService,
    public tarjetasService: TarjetasService,
    public horarioTarjetasService: HorarioTarjetasService,
    public tiposdeGastosTarjetasService: TiposDeGastosTarjetasService,
    public solicitudesService: SolicitudesService,
    public menuCtrl: MenuController,
    public adelantoViaticosService: AdelantoViaticosService
  ) {}

  ngOnInit() {
this.cargarDatos();
  }
  cargarDatos(){
    this.cargarsolicitudes();
    this.cargarTiposGastos();
    this.cargarUsuarios();
    this.cargarBancos();
  }
  agregarSolicitudes(){
console.log('solicitudSeleccionada',this.solicitudSeleccionada);
let indexSolicitud =  this.solicitudes.findIndex(
  s => s.id == this.solicitudSeleccionada.id
);
this.tarjeta.iD_USUARIO = this.solicitudSeleccionada.iD_USUARIO;
this.tarjeta.limitE_DE_CREDITO = this.solicitudSeleccionada.montO_APROBADO;
if(indexSolicitud >=0){
  this.solicitudesEnProceso.push(this.solicitudSeleccionada);
this.solicitudes.splice(indexSolicitud, 1);
this.toggleSolicitudesMenu();
}
  }
  private async updateSolicitudes() {
    const updatePromises =
      this.solicitudesEnProceso.map((solicitud) => {
        solicitud.estado = 'F';
       // solicitud.iD_APROBACION_SOLICITUD =  this.id;
        solicitud.editadO_POR = this.usuariosService.usuario.usuario;
        solicitud.completadO_POR = this.usuariosService.usuario.usuario;
        return this.solicitudesService.syncPutSolicitudToPromise(solicitud);
      });

    // Wait for all updates to finish
    await Promise.all(updatePromises);
  }
  async  cargarsolicitudes(){
    this.solicitudesEnProceso = [];
    this.solicitudes = [];
   let solicitudes = await  this.solicitudesService.syncGetSolicitudesPendientesToPromise(
    'A',
    'T'
   );
   this.solicitudes = solicitudes;
     console.log('solicitudes',solicitudes);
    }
  async cargarTiposGastos() {
    let tiposGastos = await this.tiposGastosService.getgastosToPromise();
    this.tiposGastos = tiposGastos;
  }
  async cargarUsuarios() {
    let usuarios = await this.usuariosService.syncGetUsuariosToPromise();
    this.usuarios = usuarios.map((item) => ({
      value: item.id,
      label: item.nombre + ' ' + item.apellido,
    }));
  }
  async cargarBancos() {
    let bancos = await this.bancosService.syncGetCompaniaBancosByIdToPromise(1);
    this.bancos = bancos.map((item) => ({
      value: item.id,
      label: item.nombrE_BANCO,
    }));
  }
  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }
  toggleSolicitudesMenu() {
    this.isSolicitudesMenuOpen = !this.isSolicitudesMenuOpen;
  }
  getSelectedGastosCount(): number {
    return this.tiposGastos
      ? this.tiposGastos.filter((f) => f.seleccionado).length
      : 0;
  }
  updateUsuario($event) {
    this.tarjeta.iD_USUARIO = $event.value;
  }
  updateBanco($event) {
    this.tarjeta.iD_BANCO = $event.value;
  }
  formatExpiryDate(event: any) {
    let value = event.target.value.replace(/\D/g, ''); // Remove non-digits

    if (value.length > 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }

    this.expiryForm.controls['expiryDate'].setValue(value, {
      emitEvent: false,
    });
  }
  async guardarTarjeta() {
    try {
      let tiposGastos = this.tiposGastos.filter((t) => t.seleccionado);
      if (tiposGastos.length === 0) {
        this.alertasService.message(
          environment.appName,
          'Debes seleccionar al menos un tipo de gasto antes de continuar.'
        );
        return;
      }

      if (!this.tarjeta.nombrE_TARJETA) {
        this.alertasService.message(
          environment.appName,
          'El nombre de la tarjeta es obligatorio para continuar.'
        );
        return;
      }
      if (!this.tarjeta.fechA_VENCIMIENTO) {
        this.alertasService.message(
          environment.appName,
          'La fecha de vencimiento es obligatoria para continuar.'
        );
        return;
      }
      if (!this.tarjeta.iD_BANCO) {
        this.alertasService.message(
          environment.appName,
          'Debes seleccionar un banco antes de continuar.'
        );
        return;
      }

      if (!this.tarjeta.iD_USUARIO) {
        // Corregí la verificación duplicada de iD_BANCO
        this.alertasService.message(
          environment.appName,
          'El titular de la tarjeta es obligatorio para continuar.'
        );
        return;
      }

      if (this.tarjeta.limitE_DE_CREDITO <= 0) {
        this.alertasService.message(
          environment.appName,
          'El límite de crédito debe ser mayor a 0.'
        );
        return;
      }

      if (!this.tarjeta.descripcion) {
        this.alertasService.message(
          environment.appName,
          'La descripción es obligatoria para continuar.'
        );
        return;
      }

      await this.alertasService.presentaLoading('Guardando Tarjeta...');
      await this.updateSolicitudes();
      this.tarjeta.saldo = this.tarjeta.limitE_DE_CREDITO;
      const tarjeta: any = await this.tarjetasService.syncPostTarjetaToPromise(
        this.tarjeta
      );

      // Process `dias`
      for (let d = 0; d < this.dias.length; d++) {
        let horario = {
          id: null,
          iD_TARJETA: tarjeta.id,
          dia: Number(this.dias[d].id),
          horA_INICIO: Number(this.dias[d].horA_INICIO),
          horA_FIN: Number(this.dias[d].horA_FIN),
          estado: Number(this.dias[d].estado),
        };

        await this.horarioTarjetasService.syncPostHorarioTarjetaToPromise(
          horario
        );
      }

      // Process `tiposGastos` (Fixing infinite loop)
      for (let i = 0; i < this.tiposGastos.length; i++) {
        // <-- Added `i++`
        if (this.tiposGastos[i].seleccionado) {
          let tipoDeGasto = {
            id: null,
            iD_TARJETA: tarjeta.id,
            iD_TIPO_GASTO: this.tiposGastos[i].id,
            estado: true,
          };
          await this.tiposdeGastosTarjetasService.syncPostTipoDeGastoTarjetaToPromise(
            tipoDeGasto
          );
        }
      }

      await this.alertasService.loadingDissmiss();
      this.router.navigateByUrl('/inicio/editar-tarjeta/' + tarjeta.id);
    } catch (error) {
      await this.alertasService.loadingDissmiss();
      await this.alertasService.message(
        environment.appName,
        'Lo sentimos, algo salió mal!'
      );
    }
  }

  cancelar() {
    this.router.navigateByUrl('/inicio/tarjetas');
  }
}
