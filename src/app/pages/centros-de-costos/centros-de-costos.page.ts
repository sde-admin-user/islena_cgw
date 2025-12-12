import { Component, HostListener } from '@angular/core';
import {
  AlertController,
  MenuController,
  ModalController,
  PopoverController,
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
import { CargaMasivaComponent } from 'src/app/components/carga-masiva/carga-masiva.component';

interface filtros {
  nombre: any;
  filtro: any;
}

interface data {
  id: any;
  valor: any;
}
@Component({
  selector: 'app-centros-de-costos',
  templateUrl: './centros-de-costos.page.html',
  styleUrls: ['./centros-de-costos.page.scss'],
})
export class CentrosDeCostosPage {
 centro: any = {
    id: null,
    iD_USUARIO: null,
    iD_SUCURSAL: null,
    iD_DEPARTAMENTO: null,
    iD_PROVEEDOR: null,
    nombrE_CENTRO_COSTO: null,
    descripcion: null,
    centrO_COSTO: null,
    predetermiando: true,
    estado: 'A',
    creadO_POR: this.usuariosService.usuario.usuario, // User who created the record
    editadO_POR: null, // User who edited the record (nullable)
    fechA_CREACION: new Date(),
  };
  tipo = 'S';
  isSmallScreen: boolean | any;
  isOpen: boolean = false;
  public data: any[] = [];
  temp = [];
  matriz: data[] = [];
  pageSize = 6;
  currentPage = 1;
  filtro: filtros = { nombre: 'Nombre', filtro: 'nombrE_CENTRO_COSTO' };
  filtros: any = [
    { nombre: 'Nombre', filtro: 'nombrE_CENTRO_COSTO' },
    { nombre: 'Centro de Costo', filtro: 'centrO_COSTO' },
  ];
  departamentos: any[] = [];
  proveedores: any[] = [];
    title = 'CentrosDeCostoss';
templateData = {
  CentrosDeCostos:[
    {
    id: null,
    iD_USUARIO: null,
    iD_SUCURSAL: null,
    iD_DEPARTAMENTO: null,
    iD_PROVEEDOR: null,
    nombrE_CENTRO_COSTO: null,
    descripcion: null,
    centrO_COSTO: null,
    estado: 'A',
    creadO_POR: this.usuariosService.usuario.usuario, // User who created the record
    editadO_POR: null, // User who edited the record (nullable)
    fechA_CREACION: new Date(),
    fechA_EDICION: new Date(),
    predeterminado:null
  }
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
requiredColumns = {
   CentrosDeCostos:[
    'iD_SUCURSAL','nombre','apellido',
  'correo','telefono','estado','creadO_POR','fechA_CREACION'
  ]
}

// Optional: Exclude columns that shouldn't be editable by users
excludeColumns = {
  CentrosDeCostos: [],
};
tabConfigs: any[] = [
  { title: 'CentrosDeCostos', sheetReference: 'CentrosDeCostos' },
];


// Optional: If you have tabs to exclude (empty in this case)
excludeTabs: string[] = [];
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
    public departamentosService: DepartamentosService,
    public proveedoresService: ProveedoresService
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

  async cargarProveedores() {
    this.proveedores =
      await this.proveedoresService.syncGetProveedoresToPromise();
  }
  async cargarDepartamentos() {
    this.departamentos =
      await this.departamentosService.syncGetDepartamentoToPromise();
  }

  resetear() {
   this.isOpen = false;
  this.isSmallScreen = false; // Optional: Reset screen state if applicable

  this.data = [];
  this.temp = [];
  this.matriz = [];

  this.pageSize = 6;
  this.currentPage = 1;

  this.filtro = { nombre: 'Nombre', filtro: 'nombrE_CENTRO_COSTO' };
  this.filtros = [
    { nombre: 'Nombre', filtro: 'nombrE_CENTRO_COSTO' },
    { nombre: 'Centro de Costo', filtro: 'centrO_COSTO' }
  ];

  this.centro = {
    id: null,
    iD_USUARIO: null,
    iD_SUCURSAL: null,
    iD_DEPARTAMENTO: null,
    iD_PROVEEDOR: null,
    nombrE_CENTRO_COSTO: null,
    descripcion: null,
    centrO_COSTO: null,
    predetermiando: true,
    estado: 'A',
    creadO_POR: this.usuariosService.usuario.usuario,
    editadO_POR: null,
    fechA_CREACION: new Date()
  };

  this.tipo = 'S';

  this.departamentos = [];
  this.proveedores = [];

  this.title = 'CentrosDeCostoss';

  this.templateData = {
    CentrosDeCostos: [
      {
        id: null,
        iD_USUARIO: null,
        iD_SUCURSAL: null,
        iD_DEPARTAMENTO: null,
        iD_PROVEEDOR: null,
        nombrE_CENTRO_COSTO: null,
        descripcion: null,
        centrO_COSTO: null,
        estado: 'A',
        creadO_POR: this.usuariosService.usuario.usuario,
        editadO_POR: null,
        fechA_CREACION: new Date(),
        fechA_EDICION: new Date(),
        predeterminado: null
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

  this.requiredColumns = {
    CentrosDeCostos: [
      'iD_SUCURSAL',
      'nombre',
      'apellido',
      'correo',
      'telefono',
      'estado',
      'creadO_POR',
      'fechA_CREACION'
    ]
  };

  this.excludeColumns = {
    CentrosDeCostos: []
  };

  this.tabConfigs = [
    { title: 'CentrosDeCostos', sheetReference: 'CentrosDeCostos' }
  ];

  this.excludeTabs = [];
  }
  resetearDatos() {
    this.centro = {
      id: null,
      iD_USUARIO: null,
      iD_SUCURSAL: null,
      iD_DEPARTAMENTO: null,
      iD_PROVEEDOR: null,
      nombrE_CENTRO_COSTO: null,
      descripcion: null,
      centrO_COSTO: null,
      predetermiando: true,
      estado: 'A',
      creadO_POR: this.usuariosService.usuario.usuario, // User who created the record
      editadO_POR: null, // User who edited the record (nullable)
      fechA_CREACION: new Date(),
    };
    this.tipo = 'S';
    this.isOpen = false;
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
  cargarDatos() {
    this.resetear();
    this.alertasService.presentaLoading('Cargando datos...');
    this.centrosDeCostosService.syncGetCentrosDeCostosToPromise().then(
      async (res) => {
        await this.alertasService.loadingDissmiss();
        this.temp = [...res];
        this.data = res;
        this.cargarProveedores();
        this.cargarDepartamentos();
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
    async cargaMasiva() {
      const modal = await this.modalCtrl.create({
        component: CargaMasivaComponent,
        componentProps:{
        tabConfigs: this.tabConfigs,
        templateData: this.templateData,
        fileInstructions: this.fileInstructions,
        excludeColumns: this.excludeColumns,
        excludeTabs: this.excludeTabs,
        requiredColumns: this.requiredColumns,
        }
      });
      modal.present();

      const { data  } = await modal.onWillDismiss();
     if(data){
      console.log('data',data);
      let dataToPost = data.data.CentrosDeCostos;
      console.log('dataToPost',dataToPost);
      await this.alertasService.presentaLoading(
        'Guardando datos...'
      )
      await this.centroCostosService.syncPostUsuariosCentroCostosToPromise(dataToPost);
      await this.alertasService.loadingDissmiss();
        this.cargarDatos();
     }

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


// Step 1: Enrich the data with cedula and colaborador
const enrichedData = this.data.map(item => {
  const usuario: any = this.usuariosService.usuarios.find(
    u => u.id == item.iD_USUARIO
  ) || {};

  return {
    ...item,
    cedula: usuario.usuario || "",
    colaborador: (usuario.nombre || "") + " " + (usuario.apellido || "")
  };
});

// Step 2: Check for selected rows
const selected = enrichedData.filter(e => e.seleccionado);

// Step 3: Export to Excel
this.excelservice.exportToExcel(
  selected.length > 0 ? selected : enrichedData,
  'CentrosDeCostos'
);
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
      this.centro = { ...this.data[i] };
      this.tipo = this.centro.iD_USUARIO
        ? 'U'
        : this.centro.iD_SUCURSAL
        ? 'S'
        : this.centro.iD_DEPARTAMENTO
        ? 'D'
        : 'P';
      this.toggleMenu();
    }
  }

  // Delete user element
  borrarElemento(row) {
    let i = this.data.findIndex((e) => e.id == row.id);
    if (i >= 0) {
      this.borrarCuentaBanco(this.data[i]);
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
  toggleMenu() {
    this.menuCtrl.toggle('cuentas-gastos-menu');
  }
  abrirMenu() {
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
  async borrarCuentaBanco(cuentaBanco: any) {
    const alert = await this.alertCrl.create({
      subHeader: 'Control de Viáticos',
      message: `¿Desea borrar el centro de costo ${cuentaBanco.nombrE_CENTRO_COSTO}?`,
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
            this.centroCostosService
              .syncDeleteUsuarioCentroCostoToPromise(cuentaBanco.id)
              .then(
                async (resp) => {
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

  async guardarCuentaBanco() {
    if (this.centro.id) {
      this.putCuentaBanco();
    } else {
      this.postCuentaBanco();
    }
  }
  async putCuentaBanco() {
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp =
        await this.centroCostosService.syncPutUsuarioCentroCostoToPromise(
          this.centro
        );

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
      this.alertasService.message(
        environment.appName,
        'Lo sentimos, algo salió mal...'
      );
    }
  }

  async postCuentaBanco() {
    try {
      // Show loading indicator
      await this.alertasService.presentaLoading('Guardando cambios...');

      // Perform the API call
      const resp =
        await this.centroCostosService.syncPostUsuarioCentroCostoToPromise(
          this.centro
        );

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
      this.alertasService.message(
        environment.appName,
        'Lo sentimos, algo salió mal...'
      );
    }
  }
}
