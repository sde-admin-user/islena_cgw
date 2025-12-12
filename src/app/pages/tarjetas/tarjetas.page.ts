import { Component, HostListener } from '@angular/core';
import { AlertasService } from 'src/app/services/alertas.service';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { ExcelService } from 'src/app/services/excel.service';
import { Router } from '@angular/router';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { TarjetasService } from 'src/app/services/tarjetas.service';
import { HorarioTarjetasService } from 'src/app/services/horario-tarjetas.service';
import { TiposDeGastosTarjetasService } from 'src/app/services/tipos-de-gastos-tarjetas.service';
import { environment } from 'src/environments/environment';
import { CargaMasivaComponent } from 'src/app/components/carga-masiva/carga-masiva.component';
import * as XLSX from 'xlsx';
import { ToastController } from '@ionic/angular';
import { BancosService } from 'src/app/services/bancos.service';
@Component({
  selector: 'app-tarjetas',
  templateUrl: './tarjetas.page.html',
  styleUrls: ['./tarjetas.page.scss'],
})
export class TarjetasPage {
  isSmallScreen: boolean | any;
  data: any[] = [];
  temp = [];
  pageSize = 6;
  currentPage = 1;
  filtro: any = { nombre: 'Nombre Tarjeta', filtro: 'nombrE_TARJETA' };
  filtros: any = [{ nombre: 'Nombre Tarjeta', filtro: 'nombrE_TARJETA' }];

tabConfigs: any[] = [
  { title: 'Tarjetas', sheetReference: 'Tarjetas' },
  { title: 'Horario', sheetReference: 'Horario' },
  { title: 'Tipos de Gasto', sheetReference: 'TiposDeGasto' }, // Fixed typo in sheet reference
];

templateData = {
  Tarjetas: [
    {
      id: null,
      iD_USUARIO: null,
      iD_BANCO: null,
      nombrE_TARJETA: "",
      numerO_TARJETA: "",
      fechA_VENCIMIENTO: null,
      iD_TIPO_TARJETA: "C",
      tipO_TARJETA:"Credito",
      iD_MARCA_TARJETA: "V",
      marcA_TARJETA:"Visa",
      limitE_DE_CREDITO: 0,
      saldo: 0,
      estado: 'A',
      descripcion: null,
      iD_MONEDA: "C",
      creadO_POR: this.usuariosService.usuario.id,
      editadO_POR: null,
      fechA_CREACION: new Date(),
      ultimA_FECHA_LIQUIDACION: null,
      fechA_EDICION: null
    },
  ],

  Horario: [
    {
      id: null,
      iD_TARJETA: null,
      dia: 0,
      horA_INICIO: 0,
      horA_FIN: 23,
      estado: 1
    },
  ],

  // CORRECTED AND FULLY INCLUDED TIPOS DE GASTO TAB
  TiposDeGasto: [ // Exact name matching your structure
    {
      id: null,
      iD_TARJETA: null,
      iD_TIPO_GASTO: null,
      estado: true
    },
  ]
};

fileInstructions = [
  'TARJETAS:',
  '* Campos obligatorios marcados con *',
  '* ID_TIPO_TARJETA: "C" (Crédito) o "D" (Débito)',
  '* ID_MARCA_TARJETA: "V" (Visa), "M" (Mastercard)',

  'HORARIO:',
  '* DIA: 0-6 (0=Domingo, 6=Sábado)',
  '* HORAS: 0-23 (formato 24h)',

  'TIPOS DE GASTO:', // Added specific instructions
  '* ID_TIPO_GASTO: Debe existir en catálogo',
  '* ESTADO: true (activo) o false (inactivo)',

  'GENERAL:',
  '* No modifique IDs ni campos de auditoría',
  '* Fechas en formato YYYY-MM-DD'
];

excludeColumns = {
  Tarjetas: [],
  Horario: [],
  TiposDeGasto: []
};

requiredColumns = {
  Tarjetas: [
    'id',
    'iD_USUARIO',
    'cedula',
    'colaborador',
    'iD_BANCO',
    'banco',
    'nombrE_TARJETA',
    'numerO_TARJETA',
    'iD_TIPO_TARJETA',
    'iD_MARCA_TARJETA',
    'estado',
    'creadO_POR',
    'fechA_CREACION'
  ],
  Horario: [
    'id',
    'iD_TARJETA',
    'dia',
    'horA_INICIO',
    'horA_FIN'
  ],
  TiposDeGasto: [ // Added required columns
    'id',
    'iD_TARJETA',
    'iD_TIPO_GASTO',
    'nombrE_GASTO',
    'estado'
  ]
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
   marcas = [
  { tipo: "V", marca: "Visa" },
  { tipo: "M", marca: "MasterCard" },
  { tipo: "A", marca: "American Express" },
  { tipo: "D", marca: "Discover" }
];
tipos = [
  { tipo: "C", nombre: "Crédito" },
  { tipo: "D", nombre: "Débito" },
  { tipo: "P", nombre: "Prepago" }
];
// Ensure all tabs are included in all configurations
excludeTabs: string[] = [ ];
  constructor(
    public modalCtrl: ModalController,
    public router: Router,
    public excelservice: ExcelService,
    public alertCrl: AlertController,
    public alertasService: AlertasService,
    public tiposGastosService: TiposGastosService,
    public popoverController: PopoverController,
    public usuariosService: UsuariosService,
    public alertsService: AlertasService,
    public tarjetasService: TarjetasService,
    public horarioTarjetasService: HorarioTarjetasService,
    public tiposDeGastosTarjetasService: TiposDeGastosTarjetasService,
    public tiposDeGastosTarjetasservice: TiposDeGastosTarjetasService,
    public toastController: ToastController,
    public bancosService: BancosService
  ) {
    this.checkScreenSize();
  }
  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.checkScreenSize();
  }

  checkScreenSize() {
    this.isSmallScreen = window.innerWidth < 768;
  }

  async tableOptions(e: Event) {
    const popover = await this.popoverController.create({
      component: TableOptionsComponent,
      event: e,
      componentProps: {
        filtros: this.filtros,
      },
    });

    await popover.present();

    const { data } = await popover.onDidDismiss();

    if (data) {
      this.filtro = data;
    }
  }
async cargaMasiva() {
    const modal = await this.modalCtrl.create({
      component: CargaMasivaComponent,
      componentProps: {
        tabConfigs: this.tabConfigs,
        templateData: this.templateData,
        fileInstructions: this.fileInstructions,
        excludeColumns: this.excludeColumns,
        excludeTabs: this.excludeTabs,
        requiredColumns: this.requiredColumns,
      },
    });
    modal.present();

    const { data } = await modal.onWillDismiss();
    if (data) {
      console.log('data', data);
      let tarjetas = data.data.Tarjetas;
      let horarios = data.data.Horario;
        let tiposDeGastos = data.data.TiposDeGasto;
       console.log('tarjetas', tarjetas,'horarios',horarios,'tiposDeGastos',tiposDeGastos);

       await this.alertasService.presentaLoading('Guardando datos...');
      await this.tarjetasService.syncPostTarjetasToPromise(
       tarjetas
      );
            await this.horarioTarjetasService.syncPostHorarioTarjetasToPromise(
       horarios
      );
            await this.tiposDeGastosTarjetasservice.syncPostTipoDeGastoTarjetasToPromise(
       tiposDeGastos
      );
      await this.alertasService.loadingDissmiss();
      this.cargarDatos();
    }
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

  async ionViewWillEnter() {
    this.cargarDatos();
  }
  async cargarDatos() {
    this.data = await this.tarjetasService.syncGetTarjetasToPromise();
    this.temp = [...this.data];
  }

  //  FILTRO BUSQUEDA

  updateFilter(event, filtro: any) {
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

  // EXPORTAR EXCEL
// Export data to Excel
async descargarDatos() {
   let bancos = await this.bancosService.syncGetCompaniaBancosByIdToPromise(1);
  // Get selected data or all data
  let datos = this.data.filter((e) => e.seleccionado == true).length > 0
        ? this.data.filter((e) => e.seleccionado == true)
        : this.data;
        for(let d = 0; d < datos.length; d++){
         let horarios =      await this.horarioTarjetasService.syncGetHorarioTarjetaToPromise(
                datos[d].id
              );
                datos[d].horarios = [];
              datos[d].horarios.push(horarios);

                 let tiposDeGastos =      await this.tiposDeGastosTarjetasService.syncGetTiposDeGastosTarjetaToPromise(
                datos[d].id
              );
                datos[d].tiposDeGastos = [];
              datos[d].tiposDeGastos.push(tiposDeGastos);
        }
           console.log('data', datos);

  if (datos.length === 0) {
    this.showToast('No hay datos para exportar', 'warning');
    return;
  }
  let hasSelected = false;

  // Check for selected items
  for (let i = 0; i < this.data.length; i++) {
    if (this.data[i].seleccionado) {
      hasSelected = true;
      break;
    }
  }

  // Filter data
  if (hasSelected) {
    for (let i = 0; i < this.data.length; i++) {
      if (this.data[i].seleccionado) {
        datos.push(this.data[i]);
      }
    }
  } else {
    datos = this.data.slice();
  }

  if (datos.length === 0) {
    this.showToast('No hay datos para exportar', 'warning');
    return;
  }

  // Prepare data structure matching your exact requirements
  const exportData = {
    Tarjetas: [],
    Horario: [],
    TiposDeGasto: []
  };

  // Process each tarjeta
  for (let i = 0; i < datos.length; i++) {
    const tarjeta = datos[i];
 let usuario = this.usuariosService.usuarios.find(
  u => u.id == tarjeta.iD_USUARIO
 );
 let banco = bancos.find( b => b.id ==  tarjeta.iD_BANCO );
 let marca = this.marcas.find( m => m.tipo == tarjeta.iD_MARCA_TARJETA );
 let tipo = this.tipos.find( t => t.tipo == tarjeta.iD_TIPO_TARJETA);


    // Add tarjeta data
    exportData.Tarjetas.push({
      id: tarjeta.id || "",
      iD_USUARIO: tarjeta.iD_USUARIO || "",
      cedula: usuario.usuario || "",
      colaborador:(usuario.nombre + " " + usuario.apellido )|| "",
      iD_BANCO: tarjeta.iD_BANCO || "",
      banco: banco.nombrE_BANCO || "",
      nombrE_TARJETA: tarjeta.nombrE_TARJETA || "",
      numerO_TARJETA: tarjeta.numerO_TARJETA || "",
      fechA_VENCIMIENTO: tarjeta.fechA_VENCIMIENTO || "",
      iD_TIPO_TARJETA: tarjeta.iD_TIPO_TARJETA || "C",
      tipO_TARJETA:tipo.nombre || "",
      iD_MARCA_TARJETA: tarjeta.iD_MARCA_TARJETA || "V",
      marcA_TARJETA: marca.marca ||  "",
      limitE_DE_CREDITO: tarjeta.limitE_DE_CREDITO || 0,
      saldo: tarjeta.saldo || 0,
      estado: tarjeta.estado || "A",
      descripcion: tarjeta.descripcion || "",
      iD_MONEDA: tarjeta.iD_MONEDA || "C",
      creadO_POR: tarjeta.creadO_POR || this.usuariosService.usuario.id,
      editadO_POR: tarjeta.editadO_POR || "",
      fechA_CREACION: tarjeta.fechA_CREACION || new Date(),
      ultimA_FECHA_LIQUIDACION: tarjeta.ultimA_FECHA_LIQUIDACION || "",
      fechA_EDICION: tarjeta.fechA_EDICION || ""
    });
console.log('tarjeta ',tarjeta ,datos);
    // Process horarios (ensure at least one empty row if no data)
    if (tarjeta.horarios && tarjeta.horarios.length > 0) {
      for (let j = 0; j < tarjeta.horarios.length; j++) {

        const horarioGroup = tarjeta.horarios[j];
        if (horarioGroup && horarioGroup.length > 0) {
          for (let k = 0; k < horarioGroup.length; k++) {
            const horario = horarioGroup[k];
             let dia = this.dias.find( d => d.id ==horario.dia)
            console.log('horario',horario);
            exportData.Horario.push({
              id: horario.id || "",
              iD_TARJETA: horario.iD_TARJETA || tarjeta.id,
              dia: horario.dia || 0,
              nombre:dia.dia,
              horA_INICIO: horario.horA_INICIO || 0,
              horA_FIN: horario.horA_FIN || 23,
              estado: horario.estado || 1
            });
          }
        }
      }
    } else {
      // Add empty horario row if none exist

      exportData.Horario.push({
        id: "",
        iD_TARJETA: tarjeta.id,
        dia: 0,
        horA_INICIO: 0,
        horA_FIN: 23,
        estado: 1
      });
                 console.log('horario',{
        id: "",
        iD_TARJETA: tarjeta.id,
        dia: 0,
        horA_INICIO: 0,
        horA_FIN: 23,
        estado: 1
      });
    }
console.log('tarjeta.tiposDeGastos ',tarjeta.tiposDeGastos );
    // Process tiposDeGastos (ensure at least one empty row if no data)
    if (tarjeta.tiposDeGastos && tarjeta.tiposDeGastos.length > 0) {
      for (let j = 0; j < tarjeta.tiposDeGastos.length; j++) {
        const tipoGastoGroup = tarjeta.tiposDeGastos[j];
        if (tipoGastoGroup && tipoGastoGroup.length > 0) {
          for (let k = 0; k < tipoGastoGroup.length; k++) {
            const tipoGasto = tipoGastoGroup[k];

              console.log('tipoGasto',tipoGasto,'this.tiposGastosService.tiposGastos',this.tiposGastosService.tiposGastos);
               let gasto =  this.tiposGastosService.tiposGastos.find( t => t.id == tipoGasto.id);
            exportData.TiposDeGasto.push({
              id: tipoGasto.id || "",
              iD_TARJETA: tipoGasto.iD_TARJETA || tarjeta.id,
              iD_TIPO_GASTO: tipoGasto.iD_TIPO_GASTO || "",
              nombrE_GASTO:gasto?.nombrE_GASTO || "",
              estado: tipoGasto.estado || true
            });
          }
        }
      }
    } else {
      // Add empty tipo de gasto row if none exist
      exportData.TiposDeGasto.push({
        id: "",
        iD_TARJETA: tarjeta.id,
        iD_TIPO_GASTO: "",
        estado: true
      });

              console.log('tipoGasto',{
        id: "",
        iD_TARJETA: tarjeta.id,
        iD_TIPO_GASTO: "",
        estado: true
      });
    }
  }

  // Create workbook
  const workbook = XLSX.utils.book_new();

  // Add instructions sheet
  const instructionsSheet = XLSX.utils.json_to_sheet([{
    "INSTRUCCIONES": "TARJETAS:",
    " ": "* Campos obligatorios marcados con *"
  }, {
    "INSTRUCCIONES": " ",
    " ": "* ID_TIPO_TARJETA: 'C' (Crédito) o 'D' (Débito)"
  }, {
    "INSTRUCCIONES": " ",
    " ": "* ID_MARCA_TARJETA: 'V' (Visa), 'M' (Mastercard)"
  }, {
    "INSTRUCCIONES": "HORARIO:",
    " ": "* DIA: 0-6 (0=Domingo, 6=Sábado)"
  }, {
    "INSTRUCCIONES": " ",
    " ": "* HORAS: 0-23 (formato 24h)"
  }, {
    "INSTRUCCIONES": "TIPOS DE GASTO:",
    " ": "* ID_TIPO_GASTO: Debe existir en catálogo"
  }, {
    "INSTRUCCIONES": " ",
    " ": "* ESTADO: true (activo) o false (inactivo)"
  }, {
    "INSTRUCCIONES": "GENERAL:",
    " ": "* No modifique IDs ni campos de auditoría"
  }, {
    "INSTRUCCIONES": " ",
    " ": "* Fechas en formato YYYY-MM-DD"
  }]);
  XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instrucciones');

  // Add Tarjetas sheet (always create even if empty)
  const tarjetasSheet = XLSX.utils.json_to_sheet(exportData.Tarjetas.length > 0 ?
    exportData.Tarjetas :
    [{
      id: "",
      iD_USUARIO: "",
      iD_BANCO: "",
      nombrE_TARJETA: "",
      numerO_TARJETA: "",
      fechA_VENCIMIENTO: "",
      iD_TIPO_TARJETA: "C",
      iD_MARCA_TARJETA: "V",
      limitE_DE_CREDITO: 0,
      saldo: 0,
      estado: "A",
      descripcion: "",
      iD_MONEDA: "C",
      creadO_POR: this.usuariosService.usuario.id,
      editadO_POR: "",
      fechA_CREACION: new Date(),
      ultimA_FECHA_LIQUIDACION: "",
      fechA_EDICION: ""
    }]);
  XLSX.utils.book_append_sheet(workbook, tarjetasSheet, 'Tarjetas');

  // Add Horario sheet (always create even if empty)
  const horarioSheet = XLSX.utils.json_to_sheet(exportData.Horario.length > 0 ?
    exportData.Horario :
    [{
      id: "",
      iD_TARJETA: "",
      dia: 0,
      horA_INICIO: 0,
      horA_FIN: 23,
      estado: 1
    }]);
  XLSX.utils.book_append_sheet(workbook, horarioSheet, 'Horario');

  // Add TiposDeGasto sheet (always create even if empty)
  const tiposSheet = XLSX.utils.json_to_sheet(exportData.TiposDeGasto.length > 0 ?
    exportData.TiposDeGasto :
    [{
      id: "",
      iD_TARJETA: "",
      iD_TIPO_GASTO: "",
      estado: true
    }]);
  XLSX.utils.book_append_sheet(workbook, tiposSheet, 'TiposDeGasto');

  // Generate filename
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `Tarjetas.xlsx`;

  // Download file
  XLSX.writeFile(workbook, filename);

  this.showToast(
    `Archivo exportado exitosamente: ${datos.length} tarjetas`,
    'success'
  );
}


  get ordersToDisplay(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }
  async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'top',
      color: color,
      buttons: [
        {
          side: 'end',
          icon: 'close',
          handler: () => {
            console.log('Toast closed');
          },
        },
      ],
    });
    await toast.present();
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  async editarElemento(tarjeta: any) {
    this.router.navigateByUrl('/inicio/editar-tarjeta/' + tarjeta.id);
  }

  async borrarElemento(tarjeta: any) {
    const alert = await this.alertCrl.create({
      subHeader: environment.appName,
      message: `¿Desea borrar la tarjeta ${tarjeta.nombrE_TARJETA}?`,
      mode: 'ios',
      buttons: [
        {
          text: 'cancelar',
          role: 'cancel',
          handler: () => {},
        },
        {
          text: 'continuar',
          role: 'confirm',
          handler: async () => {
            this.eliminarTarjeta(tarjeta);
          },
        },
      ],
    });
    alert.present();
  }

  async eliminarTarjeta(tarjeta) {
    try {
      this.alertasService.presentaLoading('Borrando datos...');

      // Obtener los datos relacionados con la tarjeta en paralelo
      const [horarioTarjeta, tiposDeGastosTarjeta] = await Promise.all([
        this.horarioTarjetasService.syncGetHorarioTarjetaToPromise(tarjeta.id),
        this.tiposDeGastosTarjetasService.syncGetTiposDeGastosTarjetaToPromise(
          tarjeta.id
        ),
      ]);

      // Eliminar horarios en paralelo
      await Promise.all(
        horarioTarjeta.map((h) =>
          this.horarioTarjetasService.syncDeleteHorarioTarjetaToPromise(h.id)
        )
      );

      // Eliminar tipos de gastos en paralelo
      await Promise.all(
        tiposDeGastosTarjeta.map((t) =>
          this.tiposDeGastosTarjetasService.syncDeleteTipoDeGastoTarjetaToPromise(
            t.id
          )
        )
      );

      // Eliminar la tarjeta
      await this.tarjetasService.syncDeleteTarjetaToPromise(tarjeta.id);

      // Cargar los datos nuevamente y ocultar el loading
      this.cargarDatos();
      await this.alertasService.loadingDissmiss();
    } catch (error) {
      await this.alertasService.loadingDissmiss();
      this.alertasService.message(
        environment.appName,
        'Lo sentimos, algo salió mal...'
      );
      console.error('Error al eliminar la tarjeta:', error);
    }
  }

  addCard() {
    this.router.navigateByUrl('/inicio/nueva-tarjeta');
  }
}
