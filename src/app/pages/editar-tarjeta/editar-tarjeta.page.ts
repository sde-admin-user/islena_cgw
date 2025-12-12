import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertasService } from 'src/app/services/alertas.service';
import { BancosService } from 'src/app/services/bancos.service';
import { HorarioTarjetasService } from 'src/app/services/horario-tarjetas.service';
import { TarjetasService } from 'src/app/services/tarjetas.service';
import { TiposDeGastosTarjetasService } from 'src/app/services/tipos-de-gastos-tarjetas.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-editar-tarjeta',
  templateUrl: './editar-tarjeta.page.html',
  styleUrls: ['./editar-tarjeta.page.scss'],
})
export class EditarTarjetaPage implements OnInit {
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
  companyDomainApi = environment.companyDomainApi;
  rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
  id = null;
  horarioTarjetaDB:any[]=[];
  tiposDeGastosTarjetaDB:any[]=[];
  constructor(
    public router: Router,
    public usuariosService: UsuariosService,
    public tiposGastosService: TiposGastosService,
    public bancosService: BancosService,
    public alertasService: AlertasService,
    public tarjetasService: TarjetasService,
    public horarioTarjetasService: HorarioTarjetasService,
    public tiposdeGastosTarjetasService: TiposDeGastosTarjetasService,
        public route: ActivatedRoute
  ) {}

  ngOnInit() {

    this.route.paramMap.subscribe(async (params) => {
      let id = params.get('id');
      if (!id) return;
      this.id =  id;
      this.cargarTiposGastos();
      this.cargarUsuarios();
      this.cargarBancos();
      this.cargarTarjeta();
      this.cargarHorarioTarjeta();


    })


  }
  async cargarTarjeta() {
    let tarjeta = await this.tarjetasService.syncGetTarjetaByIdToPromise(this.id);
    this.tarjeta = tarjeta[0];
    this.tarjeta.fechA_CREACION =  new Date(this.tarjeta.fechA_CREACION).toISOString().split('T')[0];
  }
  async cargarHorarioTarjeta() {
    let horarioTarjeta = await this.horarioTarjetasService.syncGetHorarioTarjetaToPromise(this.id);
    this.horarioTarjetaDB =  horarioTarjeta;
    for(let h = 0; h < horarioTarjeta.length; h++){
      let index = this.dias.findIndex( d => d.id ==  horarioTarjeta[h].dia);
      if(index >= 0){
        console.log('index',index)
        this.dias[index].horA_INICIO =  horarioTarjeta[h].horA_INICIO;
        this.dias[index].horA_FIN =  horarioTarjeta[h].horA_FIN;
        this.dias[index].estado =  horarioTarjeta[h].estado;
      }
    }
        console.log('horarioTarjeta',horarioTarjeta);
  }
  async cargarTiposDeGastosTarjeta() {
    let tiposDeGastosTarjeta = await this.tiposdeGastosTarjetasService.syncGetTiposDeGastosTarjetaToPromise(this.id);
    this.tiposDeGastosTarjetaDB =  tiposDeGastosTarjeta;

    for(let i =0; i < tiposDeGastosTarjeta.length; i++){
      let indexTipoGasto =  this.tiposGastos.findIndex( t => t.id ==  tiposDeGastosTarjeta[i].iD_TIPO_GASTO);
      console.log('indexTipoGasto',indexTipoGasto)
      if(indexTipoGasto >=0){
        this.tiposGastos[indexTipoGasto].seleccionado = true;
      }
    }
  }
  async cargarTiposGastos() {
    let tiposGastos = await this.tiposGastosService.getgastosToPromise();
    this.tiposGastos = tiposGastos;
    this.cargarTiposDeGastosTarjeta();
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
      const tarjeta: any = await this.tarjetasService.syncPutTarjetaToPromise(
        this.tarjeta
      );
let dias = [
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

 for (let d = 0; d < this.dias.length; d++) {
  let indexDia = this.horarioTarjetaDB.findIndex(h => h.dia == this.dias[d].id);

  if (indexDia >= 0) {
    // Update existing record
    this.horarioTarjetaDB[indexDia].dia = Number(this.dias[d].id);
    this.horarioTarjetaDB[indexDia].horA_INICIO = Number(this.dias[d].horA_INICIO);
    this.horarioTarjetaDB[indexDia].horA_FIN = Number(this.dias[d].horA_FIN);
    this.horarioTarjetaDB[indexDia].estado = Number(this.dias[d].estado);

    await this.horarioTarjetasService.syncPostHorarioTarjetasToPromise(
      [this.horarioTarjetaDB[indexDia]]
    );
  } else {
    // Create new record when index not found
    // Find the template from dias array to get default settings
    let templateDia = dias.find(dia => dia.id == this.dias[d].id);

    if (templateDia) {
      // Create new object with same structure as existing horarioTarjetaDB items
      // but with settings from the missing dia
      let newHorario = {
        // Copy structure from existing item if available, otherwise use defaults
        ...(this.horarioTarjetaDB[0] || {}), // Use first item as template for structure
        // Override with specific values for this dia
        dia: Number(this.dias[d].id),
        horA_INICIO: Number(this.dias[d].horA_INICIO),
        horA_FIN: Number(this.dias[d].horA_FIN),
        estado: Number(this.dias[d].estado),
        // You might need to set other properties like iD_TARJETA based on your needs
      };

      // Remove any id property to avoid conflicts when creating new record
      delete newHorario.id;

      // Add to array
      this.horarioTarjetaDB.push(newHorario);

      // Sync the new record
      await this.horarioTarjetasService.syncPostHorarioTarjetasToPromise([newHorario]);
    }
  }
 }
      // Process `tiposGastos` (Fixing infinite loop)
      for (let i = 0; i < this.tiposGastos.length; i++) {
        let indexTipoGasto =  this.tiposDeGastosTarjetaDB.findIndex( tg => tg.iD_TIPO_GASTO == this.tiposGastos[i].id);
        if(indexTipoGasto >=0){
          if(!this.tiposGastos[i].seleccionado){
            await this.tiposdeGastosTarjetasService.syncDeleteTipoDeGastoTarjetaToPromise(
              this.tiposDeGastosTarjetaDB[indexTipoGasto].id
            )
          }

        }else {

 if (this.tiposGastos[i].seleccionado) {
  let tipoDeGasto = {
    id: null,
    iD_TARJETA: this.tarjeta.id,
    iD_TIPO_GASTO: this.tiposGastos[i].id,
    estado: true,
  };
  await this.tiposdeGastosTarjetasService.syncPostTipoDeGastoTarjetasToPromise(
    [tipoDeGasto]
  );
}
        }

      }


      await this.alertasService.loadingDissmiss();
      this.alertasService.message(environment.appName,'Tarjeta actualizada con éxito!.');
      this.cargarTiposGastos();
      this.cargarUsuarios();
      this.cargarBancos();
      this.cargarTarjeta();
      this.cargarHorarioTarjeta();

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
