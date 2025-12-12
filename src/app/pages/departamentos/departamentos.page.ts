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
import { UsuariosMatrizAccesoService } from 'src/app/services/usuarios-matriz-acceso.service';
import { MatrizAccesoService } from 'src/app/services/matriz-acceso.service';
import { ExcelService } from 'src/app/services/excel.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { TableOptionsComponent } from 'src/app/components/table-options/table-options.component';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { environment } from 'src/environments/environment';
import { DepartamentosService } from 'src/app/services/departamentos.service';
import { CargaMasivaComponent } from 'src/app/components/carga-masiva/carga-masiva.component';
import * as XLSX from 'xlsx';
interface filtros {
  nombre: any;
  filtro: any;
}

@Component({
  selector: 'app-departamentos',
  templateUrl: './departamentos.page.html',
  styleUrls: ['./departamentos.page.scss'],
})
export class DepartamentosPage {
  isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];

  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Nombre', filtro: 'nombrE_DEPARTAMENTO' };
  filtros: any = [{ nombre: 'Nombre', filtro: 'nombrE_DEPARTAMENTO' },
        { nombre: 'Código', filtro: 'codigO_DEPARTAMENTO' },
  ];

  departamento: any = {
    id: null,
    estado: 'A',
    iD_SUCURSAL: null,
    codigO_DEPARTAMENTO: null,
    nombrE_DEPARTAMENTO: null,
    descripcion: null,
    creadO_POR: this.usuariosService.usuario.usuario, // User who created the record
    editadO_POR: null, // User who edited the record (nullable)
    fechA_CREACION: new Date(),
  };
  gestionarDepartamento = false;
  departamentos: any[] = [];
  indexDepartamento = null;
  sucursales: any[] = [];
tabConfigs: any[] = [
  { title: 'Limites', sheetReference: 'Limites' },
];

templateData = {
  Limites: [
    {
      id: null, // Primary Key, Auto-incremented
      iD_USUARIO: null, // Foreign Key to USUARIOS_SUCURSALES (ID)
      iD_TIPO_GASTO: null,
      iD_DEPARTAMENTO: null,
      iD_PROVEEDOR: null,
      iD_CATEGORIA: "G",
      iD_TIPO_LIMITE: "", // VARCHAR(50)
      nombrE_LIMITE: "", // VARCHAR(255)
      montO_LIMITE: 0, // DECIMAL(18,2)
      porcentajE_TOLERANCIA: 0, // DECIMAL(18,2)
      estado: 'A',
      creadO_POR: this.usuariosService.usuario.usuario, // User who created the record
      editadO_POR: null, // User who edited the record (nullable)
      fechA_CREACION: new Date()
    },
  ],
};

fileInstructions = [
  'Complete todos los campos obligatorios marcados con *',
  'El email debe tener un formato válido (ejemplo@dominio.com)',
  'El teléfono debe contener solo números',
  'Seleccione un departamento de la lista proporcionada',
  'No deje celdas vacías en campos requeridos',
  'Verifique que no haya espacios extra al inicio o final'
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
    'montO_LIMITE',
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
    public centrosDeCostoServie: UsuarioCentrosCostosService,
    public departamentosService: DepartamentosService,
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
  resetearDatos() {
    this.indexDepartamento = null;
    this.departamentos = [];

    this.departamento = {
      id: null,
      iD_SUCURSAL: null,
      estado: 'A',
      codigO_DEPARTAMENTO: null,
      nombrE_DEPARTAMENTO: null,
      descripcion: null,
      creadO_POR: this.usuariosService.usuario.usuario, // User who created the record
      editadO_POR: null, // User who edited the record (nullable)
      fechA_CREACION: new Date(),
    };
  }

  resetear(){

 this.isOpen = false;

  this.data = [];
  this.temp = [];

  this.pageSize = 6;
  this.currentPage = 1;

  this.filtro = { nombre: 'Nombre', filtro: 'nombrE_DEPARTAMENTO' };
  this.filtros = [
    { nombre: 'Nombre', filtro: 'nombrE_DEPARTAMENTO' },
    { nombre: 'Código', filtro: 'codigO_DEPARTAMENTO' }
  ];

  this.departamento = {
    id: null,
    estado: 'A',
    iD_SUCURSAL: null,
    codigO_DEPARTAMENTO: null,
    nombrE_DEPARTAMENTO: null,
    descripcion: null,
    creadO_POR: this.usuariosService.usuario.usuario,
    editadO_POR: null,
    fechA_CREACION: new Date()
  };

  this.gestionarDepartamento = false;
  this.departamentos = [];
  this.indexDepartamento = null;
  this.sucursales = [];

  this.tabConfigs = [
    { title: 'Limites', sheetReference: 'Limites' }
  ];

  this.templateData = {
    Limites: [
      {
        id: null,
        iD_USUARIO: null,
        iD_TIPO_GASTO: null,
        iD_DEPARTAMENTO: null,
        iD_PROVEEDOR: null,
        iD_CATEGORIA: "G",
        iD_TIPO_LIMITE: "",
        nombrE_LIMITE: "",
        montO_LIMITE: 0,
        porcentajE_TOLERANCIA: 0,
        estado: 'A',
        creadO_POR: this.usuariosService.usuario.usuario,
        editadO_POR: null,
        fechA_CREACION: new Date()
      }
    ]
  };

  this.fileInstructions = [
    'Complete todos los campos obligatorios marcados con *',
    'El email debe tener un formato válido (ejemplo@dominio.com)',
    'El teléfono debe contener solo números',
    'Seleccione un departamento de la lista proporcionada',
    'No deje celdas vacías en campos requeridos',
    'Verifique que no haya espacios extra al inicio o final'
  ];

  this.excludeColumns = {
    Limites: []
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
      'montO_LIMITE',
      'porcentajE_TOLERANCIA',
      'estado',
      'creadO_POR',
      'fechA_CREACION'
    ]
  };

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
      let dataToPost = data.data.Departamentos;
      console.log('dataToPost', dataToPost);
      await this.alertasService.presentaLoading('Guardando datos...');
      await this.departamentosService.syncPostDepartamentosToPromise(
        dataToPost
      );
      await this.alertasService.loadingDissmiss();
      this.cargarDatos();
    }
  }

  async cargarSucursales() {
    let sucursales = await this.sucursalesService.syncGetSucursalesToPromise();
    this.sucursales = sucursales.map((item) => ({
      value: item.id,
      label: item.nombrE_SUCURSAL,
    }));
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
  toggleMenu() {
    this.menuCtrl.toggle('sucursales-menu');
  }
  abrirMenu() {
    this.resetearDatos();
    this.toggleMenu();
  }
  // Load user data
  cargarDatos() {
  this.resetear();
    this.alertasService.presentaLoading('Cargando datos...');
    this.departamentosService.syncGetDepartamentoToPromise().then(
      async (res) => {
        await this.alertasService.loadingDissmiss();
        this.temp = [...res];
        this.data = res;
        this.cargarSucursales();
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
      { title: 'Departamentos', sheetReference: 'Departamentos' },
    ];

    const templateData = {
      Departamentos: filteredData.map((dept) => ({
        id: dept.id,
        estado: dept.estado,
        iD_SUCURSAL: dept.iD_SUCURSAL,
        codigO_DEPARTAMENTO: dept.codigO_DEPARTAMENTO,
        nombrE_DEPARTAMENTO: dept.nombrE_DEPARTAMENTO,
        descripcion: dept.descripcion,
        creadO_POR: dept.creadO_POR,
        editadO_POR: dept.editadO_POR,
        fechA_CREACION: dept.fechA_CREACION,
      })),
    };

    const excludeColumns = {
      Departamentos: [], // Don't exclude any columns for export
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
    const workbook = XLSX.utils.book_new();

    // Add instructions sheet
    const fileInstructions = [
      'Complete todos los campos obligatorios marcados con *',
      'El ID_SUCURSAL debe corresponder a una sucursal existente',
      'El CODIGO_DEPARTAMENTO debe ser único para cada sucursal',
      'El NOMBRE_DEPARTAMENTO no puede estar vacío',
      'El estado debe ser "A" (Activo) o "I" (Inactivo)',
      'La descripción es opcional pero recomendada',
      'No modifique los campos CREADO_POR y FECHA_CREACION si están presentes',
      'Verifique que no haya espacios extra al inicio o final',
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
      const tabData = templateData[tabConfig.title] || [];
      if (tabData.length > 0) {
        // Filter out excluded columns
        const excludedCols = excludeColumns[tabConfig.title] || [];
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
    const timestamp = new Date().toISOString();
    const selectedCount = this.data.filter(
      (e) => e.seleccionado == true
    ).length;
    const filename =
      selectedCount > 0
        ? `Departamentos.xlsx`
        : `Departamentos.xlsx`;

    // Download file
    XLSX.writeFile(workbook, filename);

    // Show success message
    this.showToast(
      `Archivo exportado exitosamente: ${recordCount} departamentos`,
      'success'
    );
  }


  getColumnWidths(headers: string[]): any[] {
    const widthMap: { [key: string]: number } = {
      id: 10,
      estado: 10,
      iD_SUCURSAL: 15,
      codigO_DEPARTAMENTO: 20,
      nombrE_DEPARTAMENTO: 30,
      descripcion: 40,
      creadO_POR: 15,
      editadO_POR: 15,
      fechA_CREACION: 20,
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
  async editarElemento(row) {
    this.resetearDatos();
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.departamento = { ...this.data[i] };
      this.toggleMenu();
    }
  }

  // Delete user element
  borrarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.borrarSucursal(this.data[i]);
    }
  }

  // Delete user
  async borrarSucursal(departamento: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar el departamento ${departamento.nombrE_DEPARTAMENTO}?`,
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
            this.departamentosService
              .syncDeleteDepartamentoToPromise(departamento.id)
              .then(
                async (resp) => {
                  await this.alertasService.loadingDissmiss();
                  this.cargarDatos();
                },
                async (error) => {
                  await this.alertasService.loadingDissmiss();
                  this.alertasService.message(
                    environment.appName,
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

  agregarDepartamento() {
    this.gestionarDepartamento = !this.gestionarDepartamento;
  }
  guardarDepartamento() {
    if (this.departamento.id) {
      this.putDepartamento();
    } else {
      this.postDepartamento();
    }
    this.toggleMenu();
  }

  async postDepartamento() {
    await this.alertasService.presentaLoading('Guardando cambios...');
    console.log(
      'postDepartamento',
      this.departamento,
      this.departamento,
      'sucu'
    );
    this.departamentosService
      .syncPostDepartamentoToPromise(this.departamento)
      .then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();
          this.cargarDatos();
        },
        async (error) => {
          console.log('errror', error);
          await this.alertasService.loadingDissmiss();
        }
      );
  }
  async putDepartamento() {
    await this.alertasService.presentaLoading('Guardando cambios...');
    this.departamentosService
      .syncPutDepartamentoToPromise(this.departamento)
      .then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();
          this.cargarDatos();
        },
        async (error) => {
          await this.alertasService.loadingDissmiss();
        }
      );
  }

  editarDepartamento(item, index) {
    this.gestionarDepartamento = true;
    this.departamento = { ...item };
    this.indexDepartamento = index;
  }

  async eliminarDepartamento(item, index) {
    if (this.departamento.id) {
      await this.departamentosService.syncDeleteDepartamentoToPromise(item.id);
      this.cargarDatos();
    } else {
      this.departamentos.splice(index, 1);
    }
  }
  actualizarSucursal($event) {
    console.log($event);
    this.departamento.iD_SUCURSAL = $event.value;
  }
}
