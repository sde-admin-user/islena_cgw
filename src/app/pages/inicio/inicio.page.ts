import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController, Platform, ModalController } from '@ionic/angular';
import { ConfiguracionesService } from '../../services/configuraciones';
import { PerfilPage } from '../perfil/perfil.page';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { environment } from 'src/environments/environment';
import { SettingsService } from 'src/app/services/settings-service.service';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
})
export class InicioPage implements OnInit {
  appPages: any[] = [
    {
      title: 'Inicio',
      url: '/inicio/detalle',
      icon: 'home_24dp_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Página principal de la aplicación.',
    },
    {
      title: 'Administración',
      url: '/inicio/admin',
      icon: 'shield_locked_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Página administrador de la aplicación.',
      subPages: [
        {
          title: 'Acceso',
          url: '/inicio/control-matriz-acceso',
          icon: 'admin_panel_settings_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
          description: 'Gestiona permisos y accesos.',
        },
        {
          title: 'Sucursales',
          url: '/inicio/sucursales',
          icon: 'distance_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
          description: 'Administra sucursales de la empresa.',
        },
        {
          title: 'Departamentos',
          url: '/inicio/departamentos',
          icon: 'linked_services_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
          description: 'Gestión de departamentos.',
        },
        {
          title: 'Usuarios',
          url: '/inicio/control-usuarios',
          icon: 'account_circle_24dp_FILL0_wght400_GRAD0_opsz24.svg',
          description: 'Gestiona perfiles de colaboradores.',
        },
      ],
    },
    {
      title: 'Gestion de Gastos',
      url: '/inicio/tipos-gastos',
      icon: 'local_atm_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Controla tipos de gastos.',
      subPages: [
        {
          title: 'Tipos Gastos',
          url: '/inicio/tipos-gastos',
          icon: 'local_atm_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
          description: 'Controla tipos de gastos.',
        },
        {
          title: 'Cuentas Gastos',
          url: '/inicio/cuentas-gastos',
          icon: 'account_balance_wallet_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
          description: 'Gestiona las cuentas de gastos.',
        },
        {
          title: 'Proveedores',
          url: '/inicio/proveedores',
          icon: 'productivity_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
          description: 'Gestiona los proveedores',
        },
      ],
    },
    {
      title: 'Centros de Costo',
      url: '/inicio/centros-de-costos',
      icon: 'star_rate_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Gestiona las centros de costos.',
    },
    {
      title: 'Gestion de Limites',
      url: '/inicio/limites',
      icon: 'decimal_increase_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Gestiona las centros de costos.',
    },
    {
      title: 'Gestion de Bancos',
      url: '/inicio/bancos',
      icon: 'assured_workload_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Administra la información de los bancos.',
      subPages: [
        {
          title: 'Bancos',
          url: '/inicio/bancos',
          icon: 'assured_workload_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
          description: 'Administra la información de los bancos.',
        },
        {
          title: 'Cuentas Bancos',
          url: '/inicio/cuentas-bancos',
          icon: 'account_balance_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
          description: 'Gestiona las cuentas bancarias.',
        },
      ],
    },
    {
      title: 'Gestión Tarjetas',
      url: '/inicio/tarjetas',
      icon: 'credit_card_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Gestiona las tarjetas de tus colaboradores.',
    },
    {
      title: 'Flujo Aprobaciones',
      url: '/inicio/flujo-aprobaciones',
      icon: 'checklist_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Flujo aprobaciones y tareas.',
    },
    {
      title: 'Solicitudes',
      url: '/inicio/solicitudes',
      icon: 'pending_actions_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Administra solicitudes de gastos.',
    },
    {
      title: 'Gestión Anticipos',
      url: '/inicio/control-anticipos',
      icon: 'payments_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Controla anticipos de fondos.',
    },
    {
      title: 'Gastos Sin Anticipos',
      url: '/inicio/gastos-sin-anticipo',
      icon: 'receipt_long_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Gestiona gastos no anticipados.',
    },
    {
      title: 'Estados Cuenta',
      url: '/inicio/control-estados-cuenta',
      icon: 'monitoring_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Revisa los estados de cuenta.',
    },
    {
      title: 'Cerrar Sesión',
      url: 'salir',
      icon: 'logout_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Finaliza la sesión.',
    },
  ];

  appName = environment.appName;
  titulo = '';
  class: boolean = false;
  width: number;
  url = null;
  showMenu = false;
  large: boolean;
  small: boolean;
  image = '../assets/coris.logo.png';
  isOpen = false;
  company = environment.company;
  currentDropDown = null;

  constructor(
    public router: Router,
    public menuCtrl: MenuController,
    public plt: Platform,
    public configuracionesService: ConfiguracionesService,
    public modalCtrl: ModalController,
    public usuariosService: UsuariosService,
    public settingsService: SettingsService
  ) {}

  ngOnInit() {
    this.url = localStorage.getItem('currentUrl');
    this.width = this.plt.width();
  }

  // Check if user has access to any subpage
  hasAccessToAnySubPage(subPages: any[]): boolean {
    if (!subPages || subPages.length === 0) {
      return false;
    }
    return subPages.some(subPage => this.revisarAcceso(subPage.url));
  }

  // FIXED: Check if the menu item should be displayed
  shouldShowMenuItem(page: any): boolean {
    // Always show special pages (these don't require permission checks)
    if (page.url === '/inicio/detalle'  || page.url === 'perfil' || page.url === 'salir') {
      return true;
    }

    // For pages without subpages, check direct access
    if (!page.subPages || page.subPages.length === 0) {
      return this.revisarAcceso(page.url);
    }

    // CRITICAL FIX: For pages with subpages, ONLY show if user has access to at least one subpage
    // This prevents showing empty expandable menu items
    return this.hasAccessToAnySubPage(page.subPages);
  }

  // Get filtered subpages that user has access to
  getAccessibleSubPages(subPages: any[]): any[] {
    if (!subPages || subPages.length === 0) {
      return [];
    }
    return subPages.filter(subPage => this.revisarAcceso(subPage.url));
  }

  // Handle menu clicks (unified method)
  handleMenuClick(url: string, titulo: string, index: number, hasSubPages: boolean): void {
    if (hasSubPages) {
      // If item has subpages, toggle dropdown
      this.toggleDropdown(index);
    } else {
      // If no subpages, navigate directly and close menu if needed
      this.menuAction(url, titulo);
      // FIXED: Close menu if it's open (for mobile)
      this.closeMenuIfNeeded();
    }
  }

  // Handle submenu clicks
  handleSubMenuClick(url: string, titulo: string): void {
    this.menuAction(url, titulo);
    // Close dropdown after navigation
    this.currentDropDown = null;
    // FIXED: Close menu if it's open (for mobile)
    this.closeMenuIfNeeded();
  }

  // FIXED: New method to close menu when needed
  closeMenuIfNeeded(): void {
    // Close sidebar if it's expanded and we're on mobile
    if (this.settingsService.isSidebarExpanded ) { // && this.width <= 768
      this.settingsService.toggleSidebar();
    }

    // Close ionic menu if it's open
    if (this.configuracionesService.menu) {
      this.configuracionesService.menu = false;
      this.menuCtrl.close();
    }
  }

  // Check if any subpage is currently active
  isAnySubPageActive(subPages: any[]): boolean {
    if (!subPages || subPages.length === 0) {
      return false;
    }
    return subPages.some(subPage =>
      this.revisarAcceso(subPage.url) && this.router.url === subPage.url
    );
  }

  toggleDropdown(index: number): void {
    // If sidebar is collapsed, expand it first
    if (!this.settingsService.isSidebarExpanded) {
      this.settingsService.toggleSidebar();
    }

    // Toggle dropdown
    this.currentDropDown = this.currentDropDown === index ? null : index;
  }

  menuAction(url: string, titulo: string): void {
    this.class = false;
    this.configuracionesService.menu = false;

    if (url === 'perfil') {
      this.perfil();
    } else if (url === 'salir') {
      this.cerrarSesion();
    } else {
      this.url = url;
      this.router.navigateByUrl(url, { replaceUrl: true });
    }

    if (url !== '/inicio/detalle' && url !== 'perfil' && url !== 'salir') {
      this.titulo = titulo;
    } else {
      this.titulo = '';
    }
  }

  // FIXED: Access verification method
  revisarAcceso(ruta: string): boolean {
    // Handle null or undefined cases
    if (!this.usuariosService.accesoModulos || !ruta) {
      return false;
    }

    const index = this.usuariosService.accesoModulos.findIndex((e) => e.ruta === ruta);
    return index >= 0;
  }

  dkmrg() {
    this.menuCtrl.swipeGesture(true);
  }

  openMenu() {
    if (!this.configuracionesService.menu) {
      this.class = true;
      this.menuCtrl.open();
      this.configuracionesService.menu = true;
    }
  }

  closeMenu() {
    if (this.configuracionesService.menu) {
      this.class = false;
      this.menuCtrl.close();
      this.configuracionesService.menu = false;
    }
  }

  toggleMenu() {
    if (this.width > 768) {
      this.large = true;
      this.small = false;
      this.class = true;
      this.menuCtrl.toggle('myMenu');
      this.small = false;
    } else {
      this.class = false;
      this.large = false;
      this.small = true;
      this.menuCtrl.toggle('myMenu');
    }
  }

  toggle() {
    this.configuracionesService.menu = !this.configuracionesService.menu;
    this.menuCtrl.toggle('myMenu');
  }

  @HostListener('window:resize', ['$event'])
  private onResize(event) {
    this.width = event.target.innerWidth;
    this.toggleMenu();
  }

  async perfil() {
    this.isOpen = true;

    const modal = await this.modalCtrl.create({
      component: PerfilPage,
      cssClass: 'ui-modal',
    });

    if (this.isOpen) {
      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data !== undefined) {
        // Handle modal data if needed
      }
    }
  }

  setTitle(titulo: string) {
    this.configuracionesService.title = titulo;
    this.configuracionesService.menu = false;
  }

  cerrarSesion() {
    this.router.navigate(['/inicio-sesion']);
    localStorage.removeItem('usuario');
    this.usuariosService.usuario = null;
  }

  descargarManual() {
    window.open(
      'https://drive.google.com/file/d/1wHNdaaLySt-wRia_5p17eMLFX1iIr8Om/view?usp=sharing',
      '_blank'
    );
  }
}
