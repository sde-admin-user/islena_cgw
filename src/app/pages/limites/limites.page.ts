import { Component, HostListener } from '@angular/core';
import {
  AlertController,
  MenuController,
  ModalController,
  PopoverController,
  ToastController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { EditarUsuarioPage } from '../editar-usuario/editar-usuario.page';
import { Usuarios } from 'src/app/models/usuarios';
import { UsuariosMatrizAccesoService } from 'src/app/services/usuarios-matriz-acceso.service';
import { MatrizAccesoService } from 'src/app/services/matriz-acceso.service';
import { ExcelService } from 'src/app/services/excel.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { environment } from 'src/environments/environment';
import { UsuarioCentroCosto } from 'src/app/models/usuarioCentroCosto';
import { DepartamentosService } from 'src/app/services/departamentos.service';
import { ProveedoresService } from 'src/app/services/proveedores.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { LimiteCuentasGastosService } from 'src/app/services/limite-cuentas-gastos.service';
import { CargaMasivaComponent } from 'src/app/components/carga-masiva/carga-masiva.component';
import * as XLSX from 'xlsx';
import { TarjetasService } from 'src/app/services/tarjetas.service';
interface filtros {
  nombre: any;
  filtro: any;
}

interface data {
  id: any;
  valor: any;
}
@Component({
  selector: 'app-limites',
  templateUrl: './limites.page.html',
  styleUrls: ['./limites.page.scss'],
})
export class LimitesPage  {
  isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];
  matriz: data[] = [];
  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Limite', filtro: 'nombrE_LIMITE' };
  filtros: any = [
    { nombre: 'Límite', filtro: 'nombrE_LIMITE' },
    { nombre: 'Cédula', filtro: 'cedula' },
    { nombre: 'Colaborador', filtro: 'colaborador' },
  ];
departamentos:any[]=[];
proveedores:any[]=[];
 limiteTipoGasto = {
  id: null, // Primary Key, Auto-incremented
  iD_USUARIO: null, // Foreign Key to USUARIOS_SUCURSALES (ID)
  cedula:null,
  colaborador:null,
  iD_TIPO_GASTO: null,
  iD_DEPARTAMENTO: null,
  iD_PROVEEDOR: null,
  iD_CATEGORIA: "G", // VARCHAR(50)
  iD_TIPO_LIMITE: "", // VARCHAR(50)
  dia:"T",
 nombrE_LIMITE: "", // VARCHAR(255)
      montO_DIARIO: 0, // DECIMAL(18,2)
      montO_SEMANAL: 0,
 porcentajE_TOLERANCIA: 0, // DECIMAL(18,2)
 estado:'A',
 creadO_POR: this.usuariosService.usuario.usuario, // User who created the record
 editadO_POR: null, // User who edited the record (nullable)
 fechA_CREACION: new Date()
};
tiposDeGastos:any[] =[];
// Updated structure for multi-tab component
tabConfigs: any[] = [
  { title: 'Limites', sheetReference: 'Limites' },
];

templateData = {
  Limites: [
    {
  id: null, // Primary Key, Auto-incremented
  iD_USUARIO: null, // Foreign Key to USUARIOS_SUCURSALES (ID)
  cedula:null,
  colaborador:null,
  iD_TIPO_GASTO: null,
  iD_DEPARTAMENTO: null,
  iD_PROVEEDOR: null,
  iD_CATEGORIA: "G", // VARCHAR(50)
  iD_TIPO_LIMITE: "", // VARCHAR(50)
  dia:"T",
 nombrE_LIMITE: "", // VARCHAR(255)
      montO_DIARIO: 0, // DECIMAL(18,2)
           montO_SEMANAL: 0,
 porcentajE_TOLERANCIA: 0, // DECIMAL(18,2)
 estado:'A',
 creadO_POR: this.usuariosService.usuario.usuario, // User who created the record
 editadO_POR: null, // User who edited the record (nullable)
 fechA_CREACION: new Date()
    },
  ],
};

   fileInstructions = [
   'En caso de que desee crear un nuevo registro dejar el campo id vacio.',
    'En caso de querer actualizar un usuario, verificar que exista y en la columna id colocar el id, el cual puedes encontrar en el modulo de usuarios.',
    'El valor para la columna Id_Departamento la puedes obtener desde el modulo de departamentos',
    'No deje celdas vacías en campos requeridos',
    'Verifique que no haya espacios extra al inicio o final',
     'El estado debe ser "A" (Activo) o "I" (Inactivo)',
    'No modifique los campos CREADO_POR y FECHA_CREACION',
  ];


// Optional: Exclude columns that shouldn't be editable by users
excludeColumns = {
  Limites: [],
};

// Optional: If you have tabs to exclude (empty in this case)
excludeTabs: string[] = [];

// Required columns for validation (now per tab)
requiredColumns = {
  Limites: [
    'iD_USUARIO',
    'iD_TIPO_GASTO',
    'iD_DEPARTAMENTO',
    'iD_PROVEEDOR',
    'iD_CATEGORIA',
    'iD_TIPO_LIMITE',
    'nombrE_LIMITE',
    'dia',
    'montO_DIARIO',
    'montO_SEMANAL',
    'porcentajE_TOLERANCIA',
    'estado',
    'creadO_POR',
    'fechA_CREACION'
  ],
};
  constructor(
    public usuariosService: UsuariosService,
    public alertasService: AlertasService,
    public modalCtrl: ModalController,
    public alertCrl: AlertController,
    public usuarioMatrizAccesoService: UsuariosMatrizAccesoService,
    public matrizAccesoService: MatrizAccesoService,
    public excelservice: ExcelService,
    public centroCostosService: UsuarioCentrosCostosService,
    public popoverController: PopoverController,
    public menuCtrl: MenuController,
    public sucursalesService: SucursalesService,
    public centrosDeCostosService: UsuarioCentrosCostosService,
    public departamentosService:DepartamentosService,
    public proveedoresService: ProveedoresService,
  public tiposGastosService: TiposGastosService,
  public limitesTiposDeGastosService: LimiteCuentasGastosService,
   public toastController: ToastController,
   public tarjetasService:TarjetasService
  ) {
    this.checkScreenSize();
    this.cargarTiposDeGastos()
  }
  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.checkScreenSize();
  ;
  }
  checkScreenSize() {
    this.isSmallScreen = window.innerWidth < 768;
  }
  async cargarTiposDeGastos(){
    let tiposDeGastos:any = await this.tiposGastosService.getgastosToPromise();
    this.tiposDeGastos = tiposDeGastos.map((item) => ({
      value: item.id,
      label: item.nombrE_GASTO, // Asegurar que la propiedad está bien escrita
    }));
    console.log('tiposDeGastos',this.tiposDeGastos);
  }
async cargarProveedores(){
  this.proveedores =
  await this.proveedoresService.syncGetProveedoresToPromise();

}
async cargarDepartamentos(){
  this.departamentos =
  await this.departamentosService.syncGetDepartamentoToPromise();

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
      let dataToPost = data.data.Limites;
      console.log('dataToPost', dataToPost);
      await this.alertasService.presentaLoading(
        'Guardando datos...'
      )
let totales: any[] = [];

for (let d = 0; d < dataToPost.length; d++) {
  const post = [dataToPost[d]];
  await this.limitesTiposDeGastosService.syncPostLimitesCuentaGastosToPromise(post);

  const usuarioId = post[0].iD_USUARIO;
  const monto = Number(post[0].montO_DIARIO);

  // Check if the user already exists in totales
  const existente = totales.find(t => t.iD_USUARIO === usuarioId);

  if (existente) {
    // If found, increment the monto
    existente.montO_DIARIO += monto;
  } else {
    // If not found, push a new entry
    totales.push({
      iD_USUARIO: usuarioId,
      montO_DIARIO: monto
    });
  }
}
await this.alertasService.loadingDissmiss();
this.cargarDatos();
     }

    }
    roundToTwo(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}
resetearDatos() {
  this.isOpen = false;
  // this.isSmallScreen = false;
  // this.data = [];
  // this.temp = [];
  // this.matriz = [];
  // this.pageSize = 6;
  // this.currentPage = 1;
  // this.filtro = { nombre: "Nombre", filtro: "nombre" };
  // this.filtros = [
  //   { nombre: "Usuario", filtro: "usuario" },
  //   { nombre: "Nombre", filtro: "nombre" },
  //   { nombre: "Apellido", filtro: "apellido" }
  // ];
  // this.departamentos = [];
  // this.proveedores = [];
  // this.tiposDeGastos = [];

  this.limiteTipoGasto = {
   id: null, // Primary Key, Auto-incremented
  iD_USUARIO: null, // Foreign Key to USUARIOS_SUCURSALES (ID)
  cedula:null,
  colaborador:null,
  iD_TIPO_GASTO: null,
  iD_DEPARTAMENTO: null,
  iD_PROVEEDOR: null,
  iD_CATEGORIA: "G", // VARCHAR(50)
  iD_TIPO_LIMITE: "", // VARCHAR(50)
  dia:"T",
 nombrE_LIMITE: "", // VARCHAR(255)
      montO_DIARIO: 0, // DECIMAL(18,2)
           montO_SEMANAL: 0,
 porcentajE_TOLERANCIA: 0, // DECIMAL(18,2)
 estado:'A',
 creadO_POR: this.usuariosService.usuario.usuario, // User who created the record
 editadO_POR: null, // User who edited the record (nullable)
 fechA_CREACION: new Date()
  };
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
  // Load user data

  resetear(): void {
  this.isOpen = false;
  this.data = [];
  this.temp = [];
  this.matriz = [];
  this.pageSize = 6;
  this.currentPage = 1;

  this.filtro = { nombre: 'Limite', filtro: 'nombrE_LIMITE' };

  this.filtros = [
    { nombre: 'Límite', filtro: 'nombrE_LIMITE' },
    { nombre: 'Cédula', filtro: 'cedula' },
    { nombre: 'Colaborador', filtro: 'colaborador' },
  ];

  this.departamentos = [];
  this.proveedores = [];
  this.tiposDeGastos = [];

  this.limiteTipoGasto = {
    id: null,
    iD_USUARIO: null,
    cedula: null,
    colaborador: null,
    iD_TIPO_GASTO: null,
    iD_DEPARTAMENTO: null,
    iD_PROVEEDOR: null,
    iD_CATEGORIA: "G",
    iD_TIPO_LIMITE: "",
    dia: "T",
    nombrE_LIMITE: "",
    montO_DIARIO: 0,
         montO_SEMANAL: 0,
    porcentajE_TOLERANCIA: 0,
    estado: 'A',
    creadO_POR: this.usuariosService.usuario.usuario,
    editadO_POR: null,
    fechA_CREACION: new Date(),
  };

  this.tabConfigs = [
    { title: 'Limites', sheetReference: 'Limites' },
  ];

  this.templateData = {
    Limites: [
      {
        id: null,
        iD_USUARIO: null,
        cedula: null,
        colaborador: null,
        iD_TIPO_GASTO: null,
        iD_DEPARTAMENTO: null,
        iD_PROVEEDOR: null,
        iD_CATEGORIA: "G",
        iD_TIPO_LIMITE: "",
        dia: "T",
        nombrE_LIMITE: "",
        montO_DIARIO: 0,
             montO_SEMANAL: 0,
        porcentajE_TOLERANCIA: 0,
        estado: 'A',
        creadO_POR: this.usuariosService.usuario.usuario,
        editadO_POR: null,
        fechA_CREACION: new Date()
      }
    ],
  };

  this.fileInstructions = [
    'En caso de que desee crear un nuevo registro dejar el campo id vacio.',
    'En caso de querer actualizar un usuario, verificar que exista y en la columna id colocar el id, el cual puedes encontrar en el modulo de usuarios.',
    'El valor para la columna Id_Departamento la puedes obtener desde el modulo de departamentos',
    'No deje celdas vacías en campos requeridos',
    'Verifique que no haya espacios extra al inicio o final',
    'El estado debe ser "A" (Activo) o "I" (Inactivo)',
    'No modifique los campos CREADO_POR y FECHA_CREACION',
  ];

  this.excludeColumns = {
    Limites: [],
  };

  this.excludeTabs = [];

  this.requiredColumns = {
    Limites: [
      'iD_USUARIO',
      'iD_TIPO_GASTO',
      'iD_DEPARTAMENTO',
      'iD_PROVEEDOR',
      'iD_CATEGORIA',
      'iD_TIPO_LIMITE',
       'nombrE_LIMITE',
    'dia',
      'montO_DIARIO',
      'montO_SEMANAL',
      'porcentajE_TOLERANCIA',
      'estado',
      'creadO_POR',
      'fechA_CREACION'
    ],
  };
}

  cargarDatos() {
    this.resetear();
    this.alertasService.presentaLoading('Cargando datos...');
    this.limitesTiposDeGastosService.syncGetLimiteCuentasGastosToPromise().then(
      async (res) => {
        await this.alertasService.loadingDissmiss();
      // Enrich the data before assigning
const enrichedData = res.map(item => {
  const usuario: any = this.usuariosService.usuarios.find(
    u => u.id == item.iD_USUARIO
  ) || {}; // fallback if user not found

  return {
    ...item,
    cedula: usuario.usuario || "",
    colaborador: (usuario.nombre || "") + " " + (usuario.apellido || "")
  };
});

// Now assign the enriched data
this.temp = [...enrichedData];
this.data = enrichedData;
        this.cargarDepartamentos();
        this.cargarProveedores();
      },
      async (error) => {
        await this.alertasService.loadingDissmiss();
        this.alertasService.message(
          'Control de Viáticos',
          'Error cargando usuarios...'
        );
      }
    );
  }

  // Lifecycle hook when the page is about to enter
  ionViewWillEnter() {
    this.cargarDatos();
  }

  // Update filter based on user input
  updateFilter(event, filtro: filtros) {
    const val = event.target.value.toLowerCase();
    const temp = this.temp.filter(function (d) {
      return d[filtro.filtro].toLowerCase().indexOf(val) !== -1 || !val;
    });
    this.data = temp;
  }

  // Export data to Excel
// Export data to Excel
descargarDatos() {
  // Filter data - selected items if any are selected, otherwise all data
  const filteredData =
    this.data.filter((e) => e.seleccionado == true).length > 0
      ? this.data.filter((e) => e.seleccionado == true)
      : this.data;

  if (filteredData.length === 0) {
    this.showToast('No hay datos para exportar', 'warning');
    return;
  }

  // Updated configuration for Limites
  const tabConfigs = [
    { title: 'Limites', sheetReference: 'Limites' },
  ];

const templateData = {
  Limites: filteredData.map((limite) => {
    const usuario :any= this.usuariosService.usuarios.find(
      u => u.id == limite.iD_USUARIO
    ) || {}; // fallback to empty object if not found
               let gasto =  this.tiposGastosService.tiposGastos.find( t => t.id ==limite.iD_TIPO_GASTO);
    return {
      id: limite.id,
      iD_USUARIO: limite.iD_USUARIO,
      cedula: usuario.usuario || "",
      colaborador: (usuario.nombre || "") + " " + (usuario.apellido || ""),
      iD_TIPO_GASTO: limite.iD_TIPO_GASTO,
      nombrE_GASTO:gasto?.nombrE_GASTO || "",
      iD_DEPARTAMENTO: limite.iD_DEPARTAMENTO,
      iD_PROVEEDOR: limite.iD_PROVEEDOR,
      iD_CATEGORIA: limite.iD_CATEGORIA,
      iD_TIPO_LIMITE: limite.iD_TIPO_LIMITE,
      nombrE_LIMITE: limite.nombrE_LIMITE,
      dia: limite.dia,
      montO_DIARIO: limite.montO_DIARIO,
      montO_SEMANAL:limite.montO_SEMANAL,
      porcentajE_TOLERANCIA: limite.porcentajE_TOLERANCIA,
      estado: limite.estado,
      creadO_POR: limite.creadO_POR,
      editadO_POR: limite.editadO_POR,
      fechA_CREACION: limite.fechA_CREACION,
    };
  })
};


  const excludeColumns = {
    Limites: [], // Don't exclude any columns for export
  };

  // Generate the Excel file
  this.generateExcelFile(
    tabConfigs,
    templateData,
    excludeColumns,
    filteredData.length
  );
}

generateExcelFile(
  tabConfigs: any[],
  templateData: any,
  excludeColumns: any,
  recordCount: number
) {
  const workbook = XLSX.utils.book_new();

  // Add instructions sheet with updated Limites-specific instructions
  const fileInstructions = [
   'En caso de que desee crear un nuevo registro dejar el campo id vacio.',
    'En caso de querer actualizar un usuario, verificar que exista y en la columna id colocar el id, el cual puedes encontrar en el modulo de usuarios.',
    'El valor para la columna Id_Departamento la puedes obtener desde el modulo de departamentos',
    'No deje celdas vacías en campos requeridos',
    'Verifique que no haya espacios extra al inicio o final',
     'El estado debe ser "A" (Activo) o "I" (Inactivo)',
    'No modifique los campos CREADO_POR y FECHA_CREACION',
  ];

  const instructionsData = [
    ['INSTRUCCIONES PARA EDITAR EL ARCHIVO'],
    [''],
    ['Este archivo contiene datos existentes que pueden ser modificados:'],
    [''],
    ...fileInstructions.map((instruction, index) => [
      `${index + 1}. ${instruction}`,
    ]),
    [''],
    ['PESTAÑAS INCLUIDAS:'],
    ...tabConfigs.map((tab) => [
      `- ${tab.title} (Hoja: ${tab.sheetReference})`,
    ]),
    [''],
    ['IMPORTANTE:'],
    ['- Modifique únicamente los datos necesarios'],
    ['- No elimine ni agregue columnas'],
    ['- No modifique los nombres de las columnas'],
    ['- Guarde el archivo en formato Excel (.xlsx) para reimportar'],
  ];

  const instructionsSheet = XLSX.utils.aoa_to_sheet(instructionsData);
  instructionsSheet['!cols'] = [{ width: 80 }];
  XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instrucciones');

  // Add data sheets for each tab
  tabConfigs.forEach((tabConfig) => {
    const tabData = templateData[tabConfig.sheetReference] || [];
    if (tabData.length > 0) {
      // Filter out excluded columns
      const excludedCols = excludeColumns[tabConfig.sheetReference] || [];
      const filteredData = tabData.map((row: any) => {
        const filteredRow: any = {};
        Object.keys(row).forEach((key) => {
          if (!excludedCols.includes(key)) {
            filteredRow[key] = row[key];
          }
        });
        return filteredRow;
      });

      const dataSheet = XLSX.utils.json_to_sheet(filteredData);

      // Set column widths
      const colWidths = this.getColumnWidths(
        Object.keys(filteredData[0] || {})
      );
      dataSheet['!cols'] = colWidths;

      XLSX.utils.book_append_sheet(
        workbook,
        dataSheet,
        tabConfig.sheetReference
      );
    }
  });

  // Generate filename
  const timestamp = new Date().toISOString().split('T')[0]; // Just the date part
  const selectedCount = this.data.filter(
    (e) => e.seleccionado == true
  ).length;
  const filename =
    selectedCount > 0
      ? `Limites.xlsx`
      : `Limites.xlsx`;

  // Download file
  XLSX.writeFile(workbook, filename);

  // Show success message
  this.showToast(
    `Archivo exportado exitosamente: ${recordCount} límites`,
    'success'
  );
}

getColumnWidths(headers: string[]): any[] {
  const widthMap: { [key: string]: number } = {
    id: 10,
    iD_USUARIO: 15,
    iD_TIPO_GASTO: 20,
    iD_DEPARTAMENTO: 20,
    iD_PROVEEDOR: 20,
    iD_CATEGORIA: 10,
    iD_TIPO_LIMITE: 15,
    nombrE_LIMITE: 30,
    montO_DIARIO: 15,
    porcentajE_TOLERANCIA: 20,
    estado: 10,
    creadO_POR: 15,
    editadO_POR: 15,
    fechA_CREACION: 20,
  };

  return headers.map((header) => ({
    width: widthMap[header] || 15, // Default width if not specified
  }));
}

  // Get total pages for pagination
  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  // Edit user element
  editarElemento(row) {
    this.resetearDatos();
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.limiteTipoGasto =  {...this.data[i]};
       this.toggleMenu();
    }
  }


  // Delete user element
  borrarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.borrarLimite(this.data[i]);
    }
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

  // Edit user details
  async editarUsuario(usuario: Usuarios) {
    let rolesArray =
      await this.usuarioMatrizAccesoService.syncGetUsuariosMatrizAccesoByIDtoToPromise(
        usuario.id
      );
    let roles = [];
    if (rolesArray.length == 0) {
      this.editaUsuario(usuario, []);
    }
    rolesArray.forEach(async (role, index) => {
      roles.push(role.iD_MATRIZ_ACCESO);
      if (index == rolesArray.length - 1) {
        this.editaUsuario(usuario, roles);
      }
    });
  }

  // Convert model to data type
  async retornarArreglo(array: any[], id: string, valor: string) {
    let data: data[] = [];
    array.forEach((element, index) => {
      let item = {
        id: element[id],
        valor: element[valor],
      };
      data.push(item);

      if (index == array.length - 1) {
        return data;
      }
    });

    return data;
  }
  toggleMenu(){
    this.menuCtrl.toggle('cuentas-gastos-menu');
  }
  abrirMenu(){
    this.resetearDatos();
    this.toggleMenu();
  }
  // Edit user details (continue)
  async editaUsuario(usuario, roles) {
    const matriz =
      await this.matrizAccesoService.syncGetMatrizAccesotoToPromise();
    this.matriz = await this.retornarArreglo(
      matriz,
      'iD_MATRIZ_ACCESO',
      'nombre'
    );
    this.isOpen = true;

    const modal = await this.modalCtrl.create({
      component: EditarUsuarioPage,
      cssClass: 'ui-modal',
      mode: 'ios',
      componentProps: {
        usuario,
        roles,
        matriz: this.matriz,
      },
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data !== undefined) {
        this.cargarDatos();
      }
    }
  }

  // Delete user
  async borrarLimite(limite: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar el centro de costo ${limite.nombrE_LIMITE}?`,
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
            this.alertasService.presentaLoading('Borrando datos..');
            this.limitesTiposDeGastosService.syncDeleteLimiteCuentaGastoToPromise(limite.id).then(
             async  (resp) => {
                await this.alertasService.loadingDissmiss();
                this.cargarDatos();
              },
              async (error) => {
                await this.alertasService.loadingDissmiss();
                this.alertasService.message(
                  'Control de Viáticos',
                  'Lo sentimos algo salio mal...'
                );
              }
            );
          },
        },
      ],
    });
    alert.present();
  }

  // Paginated data

  // Get paginated data for the current page
  get paginatedData(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.data.slice(startIndex, startIndex + this.pageSize);
  }

  // Go to the next page
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  // Go to the previous page
  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  // Select or deselect all items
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



    async guardarLimite() {

      if(this.limiteTipoGasto.id){
        this.putLimite();

      }else {
        this.postLimite();

      }

    }
    async putLimite(){
      try {
        // Show loading indicator
        await this.alertasService.presentaLoading('Guardando cambios...');

        // Perform the API call
       const resp = await this.limitesTiposDeGastosService.syncPutLimiteCuentaGastoToPromise(this.limiteTipoGasto);

        // Hide the loading indicator after the API call
        await this.alertasService.loadingDissmiss();

        // Reset and reload data
        this.resetearDatos();
        this.toggleMenu();
        this.cargarDatos();

      } catch (error) {
        // Hide the loading indicator in case of an error
        await this.alertasService.loadingDissmiss();

        // Show an error message
        this.alertasService.message(environment.appName, 'Lo sentimos, algo salió mal...');
      }
    }

    async postLimite(){
      try {
        // Show loading indicator
        await this.alertasService.presentaLoading('Guardando cambios...');

        // Perform the API call
       const resp = await this.limitesTiposDeGastosService.syncPostLimiteCuentaGastoToPromise(this.limiteTipoGasto);

        // Hide the loading indicator after the API call
        await this.alertasService.loadingDissmiss();

        // Reset and reload data
        this.resetearDatos();
        this.toggleMenu();
        this.cargarDatos();

      } catch (error) {
        // Hide the loading indicator in case of an error
        await this.alertasService.loadingDissmiss();

        // Show an error message
        this.alertasService.message(environment.appName, 'Lo sentimos, algo salió mal...');
      }
    }


}

