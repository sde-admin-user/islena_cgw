import { Component, HostListener } from '@angular/core';
import {
  AlertController,
  ModalController,
  PopoverController,
  ToastController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CrearUsuarioPage } from '../crear-usuario/crear-usuario.page';
import { EditarUsuarioPage } from '../editar-usuario/editar-usuario.page';
import { Usuarios } from 'src/app/models/usuarios';
import { UsuariosMatrizAccesoService } from 'src/app/services/usuarios-matriz-acceso.service';
import { MatrizAccesoService } from 'src/app/services/matriz-acceso.service';
import { ExcelService } from 'src/app/services/excel.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { async } from 'rxjs';
import { CargaMasivaComponent } from 'src/app/components/carga-masiva/carga-masiva.component';
import * as XLSX from 'xlsx';
interface filtros {
  nombre: any;
  filtro: any;
}

interface data {
  id: any;
  valor: any;
}

@Component({
  selector: 'app-control-usuarios',
  templateUrl: './control-usuarios.page.html',
  styleUrls: ['./control-usuarios.page.scss'],
})
export class ControlUsuariosPage {
  isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];
  matriz: data[] = [];
  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Nombre', filtro: 'nombre' };
  filtros: any = [
    { nombre: 'Usuario', filtro: 'usuario' },
    { nombre: 'Nombre', filtro: 'nombre' },
    { nombre: 'Apellido', filtro: 'apellido' },
  ];
// Updated structure for multi-tab component
tabConfigs: any[] = [
  { title: 'Usuarios', sheetReference: 'Usuarios' },
  // Add other tabs as needed
];

templateData = {
  Usuarios: [
    {
      id: null,
      iD_SUCURSAL: 1,
      iD_DEPARTAMENTO: null,
      usuario: null,
      web: false,
      nombre: null,
      apellido: null,
      telefono: null,
      clave: null,
      correo: null,
      estado: true,
      fecha: new Date(),
      fechA_CREACION: new Date(),
      fechA_EDICION: null,
      creadO_POR: this.usuariosService.usuario.usuario,
      editadO_POR: null
    },
  ],
  // Add other sheets/tabs data here
};

fileInstructions = [
  'Complete todos los campos obligatorios marcados con *',
  'El email debe tener un formato válido (ejemplo@dominio.com)',
  'El teléfono debe contener solo números',
  'Seleccione un departamento de la lista proporcionada',
  'No deje celdas vacías en campos requeridos',
  'Verifique que no haya espacios extra al inicio o final',
  'El ID_SUCURSAL debe corresponder a una sucursal existente',
  'El estado debe ser "true" (Activo) o "false" (Inactivo)',
  'No modifique los campos CREADO_POR y FECHA_CREACION'
];

// Optional: Exclude columns that shouldn't be editable by users
excludeColumns = {
  Usuarios: [], // Add other non-editable fields if needed
};

// Optional: If you have tabs to exclude (empty in this case)
excludeTabs: string[] = [];

// Required columns for validation (now per tab)
requiredColumns = {
  Usuarios: [
    'id',
    'iD_SUCURSAL',
    'nombre',
    'apellido',
    'correo',
    'telefono',
    'estado',
    'creadO_POR',
    'fechA_CREACION',
    'creadO_POR'
  ],
  // Add requirements for other tabs here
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
    public toastController: ToastController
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
  resetearDatos() {
  this.isOpen = false;

  this.data = [];
  this.temp = [];
  this.matriz = [];

  this.pageSize = 6;
  this.currentPage = 1;

  this.filtro = { nombre: 'Nombre', filtro: 'nombre' };
  this.filtros = [
    { nombre: 'Usuario', filtro: 'usuario' },
    { nombre: 'Nombre', filtro: 'nombre' },
    { nombre: 'Apellido', filtro: 'apellido' }
  ];

  this.tabConfigs = [
    { title: 'Usuarios', sheetReference: 'Usuarios' },
    // Add other tabs if needed
  ];

  this.templateData = {
    Usuarios: [
      {
        id: null,
        iD_SUCURSAL: 1,
        iD_DEPARTAMENTO: null,
        usuario: null,
        web: false,
        nombre: null,
        apellido: null,
        telefono: null,
        clave: null,
        correo: null,
        estado: true,
        fecha: new Date(),
        fechA_CREACION: new Date(),
        fechA_EDICION: null,
        creadO_POR: this.usuariosService.usuario.usuario,
        editadO_POR: null
      }
    ],
    // Add other sheets/tabs data here if applicable
  };

  this.fileInstructions = [
    'Complete todos los campos obligatorios marcados con *',
    'El email debe tener un formato válido (ejemplo@dominio.com)',
    'El teléfono debe contener solo números',
    'Seleccione un departamento de la lista proporcionada',
    'No deje celdas vacías en campos requeridos',
    'Verifique que no haya espacios extra al inicio o final',
    'El ID_SUCURSAL debe corresponder a una sucursal existente',
    'El estado debe ser "true" (Activo) o "false" (Inactivo)',
    'No modifique los campos CREADO_POR y FECHA_CREACION'
  ];

  this.excludeColumns = {
    Usuarios: []
    // Add other sheets if needed
  };

  this.excludeTabs = [];

  this.requiredColumns = {
    Usuarios: [
      'id',
      'iD_SUCURSAL',
      'nombre',
      'apellido',
      'correo',
      'telefono',
      'estado',
      'creadO_POR',
      'fechA_CREACION',
      'creadO_POR'
    ]
    // Add other tab requirements if needed
  };
}

  // Load user data
  cargarDatos() {
    this.resetearDatos();
    this.alertasService.presentaLoading('Cargando datos...');
    this.usuariosService.syncGetUsuariosToPromise().then(
      async (res) => {
        await this.alertasService.loadingDissmiss();
        this.temp = [...res];
        this.data = res;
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

    const { data  } = await modal.onWillDismiss();
   if(data){
    console.log('data',data);
    let dataToPost = data.data.Usuarios;
    console.log('dataToPost',dataToPost);
    await this.alertasService.presentaLoading(
      'Guardando datos...'
    )
    await this.usuariosService.syncPostUsuariosToPromise(dataToPost);
    await this.alertasService.loadingDissmiss();
      this.cargarDatos();
   }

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

  // Use the same configuration as the upload component
  const tabConfigs = [
    { title: 'Usuarios', sheetReference: 'Usuarios' },
  ];
console.log('filteredData',filteredData);
  const templateData = {
    Usuarios: filteredData.map((user) => ({
      id: user.id,
      iD_SUCURSAL: user.iD_SUCURSAL,
      iD_DEPARTAMENTO: user.iD_DEPARTAMENTO,
      usuario: user.usuario,
      web: user.web,
      nombre: user.nombre,
      apellido: user.apellido,
      telefono: user.telefono,
      clave: user.clave,
      correo: user.correo,
      estado: user.estado,
      fecha: user.fecha,
      fechA_CREACION: user.fechA_CREACION,
      fechA_EDICION: user.fechA_EDICION,
      creadO_POR: user.creadO_POR,
      editadO_POR: user.editadO_POR,
    })),
  };

  const excludeColumns = {
    Usuarios: this.excludeColumns, // Exclude these columns from export
  };

  // Generate the Excel file using the same logic as the upload component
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
  // Validate inputs
  if (!Array.isArray(tabConfigs)) {
    throw new Error('tabConfigs must be an array');
  }
  if (typeof templateData !== 'object' || templateData === null) {
    throw new Error('templateData must be an object');
  }
  if (typeof excludeColumns !== 'object' || excludeColumns === null) {
    throw new Error('excludeColumns must be an object');
  }
  if (typeof recordCount !== 'number' || recordCount < 0) {
    throw new Error('recordCount must be a non-negative number');
  }

  const workbook = XLSX.utils.book_new();

  // Add instructions sheet
  const fileInstructions = [
    'En caso de que desee crear un nuevo registro dejar el campo id vacio.',
    'En caso de querer actualizar un usuario, verificar que exista y en la columna id colocar el id, el cual puedes encontrar en el modulo de usuarios.',
    'El teléfono debe contener solo números',
    'El valor para la columna Id_Departamento la puedes obtener desde el modulo de departamentos',
    'No deje celdas vacías en campos requeridos',
    'Verifique que no haya espacios extra al inicio o final',
    'El ID_SUCURSAL debe corresponder a una sucursal existente, el cual lo podras obtener desde el modulo de sucursales.',
    'El estado debe ser "TRUE" (Activo) o "FALSE" (Inactivo)',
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
    if (tabData.length === 0) return;

    // Get excluded columns for this sheet (default to empty array if not provided)
    const excludedCols = Array.isArray(excludeColumns[tabConfig.sheetReference])
      ? excludeColumns[tabConfig.sheetReference]
      : [];

    // Filter out excluded columns and validate data
    const filteredData = tabData.map((row: any) => {
      if (typeof row !== 'object' || row === null) {
        throw new Error(`Invalid row data in sheet ${tabConfig.sheetReference}`);
      }

      const filteredRow: any = {};
      Object.keys(row).forEach((key) => {
        if (!excludedCols.includes(key)) {
          filteredRow[key] = row[key];
        }
      });
      return filteredRow;
    });

    // Validate we have data after filtering
    if (filteredData.length === 0 || Object.keys(filteredData[0]).length === 0) {
      throw new Error(`No data available after column filtering for sheet ${tabConfig.sheetReference}`);
    }

    const dataSheet = XLSX.utils.json_to_sheet(filteredData);

    // Set column widths
    const colWidths = this.getColumnWidths(Object.keys(filteredData[0]));
    dataSheet['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(
      workbook,
      dataSheet,
      tabConfig.sheetReference
    );
  });

  // Generate filename
  const timestamp = new Date().toISOString();
  const selectedCount = this.data?.filter((e: any) => e.seleccionado === true)?.length || 0;
  const filename =
    selectedCount > 0
      ? `Usuarios.xlsx`
      : `Usuarios.xlsx`;

  // Download file
  XLSX.writeFile(workbook, filename);

  // Show success message
  this.showToast(
    `Archivo exportado exitosamente: ${recordCount} usuarios`,
    'success'
  );
}

getColumnWidths(headers: string[]): any[] {
  const widthMap: { [key: string]: number } = {
    id: 10,
    iD_SUCURSAL: 15,
    iD_DEPARTAMENTO: 20,
    usuario: 20,
    web: 10,
    nombre: 20,
    apellido: 20,
    telefono: 15,
    clave: 15,
    correo: 25,
    estado: 10,
    fecha: 20,
    fechA_CREACION: 20,
    fechA_EDICION: 20,
    creadO_POR: 20,
    editadO_POR: 20,
  };

  return headers.map((header) => ({
    width: widthMap[header] || 15,
  }));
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


  // Get total pages for pagination
  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  // Edit user element
  editarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.editarUsuario(this.data[i]);
    }
  }

  // Delete user element
  borrarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.borrarUsuario(this.data[i]);
    }
  }

  // Create a new user
  async crearUsuario() {
    this.isOpen = true;

    const modal = await this.modalCtrl.create({
      component: CrearUsuarioPage,
      cssClass: 'ui-modal',
      mode: 'ios',
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data != undefined) {
        this.cargarDatos();
      }
    }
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
  async borrarUsuario(usuario: Usuarios) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar el usuario ${usuario.nombre}?`,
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

this.borrarUsu(usuario);
          },
        },
      ],
    });
    alert.present();
  }
  async borrarUsu(usuario: any) {
    try {
      this.alertasService.presentaLoading('Borrando datos..');

      // 1. Borrar centros de costos del usuario
      await this.centroCostosService.syncDeleteUsuarioCentroCostoToPromise(usuario.id);

      // 2. Borrar el usuario
      await this.usuariosService.syncDeleteUsuarioToPromise(usuario.id);

      // 3. Cerrar el loading y recargar datos
      await this.alertasService.loadingDissmiss();
      this.cargarDatos();

    } catch (error) {
      console.log('Error al borrar usuario:', error);
      await this.alertasService.loadingDissmiss();
      this.alertasService.message(
        'Control de Viáticos',
        'Lo sentimos, algo salió mal...'
      );
    }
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
}
