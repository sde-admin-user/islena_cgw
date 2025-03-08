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
  public appPages: any[] = [
    {
        title: 'Inicio',
        url: '/inicio/detalle',
        icon: 'home_24dp_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Página principal de la aplicación.'
    },
    {
        title: 'Acceso',
        url: '/inicio/control-matriz-acceso',
        icon: 'admin_panel_settings_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Gestiona permisos y accesos.'
    },
    {
        title: 'Usuarios',
        url: '/inicio/control-usuarios',
        icon: 'account_circle_24dp_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Gestiona perfiles de colaboradores.'
    },
    {
        title: 'Sucursales',
        url: '/inicio/sucursales',
        icon: 'distance_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Administra sucursales de la empresa.'
    },
    {
        title: 'Tipos Gastos',
        url: '/inicio/tipos-gastos',
        icon: 'local_atm_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Controla tipos de gastos.'
    },
    {
        title: 'Cuentas Gastos',
        url: '/inicio/cuentas-gastos',
        icon: 'account_balance_wallet_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Gestiona las cuentas de gastos.'
    },
    {
        title: 'Bancos',
        url: '/inicio/bancos',
        icon: 'assured_workload_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Administra la información de los bancos.'
    },
    {
        title: 'Cuentas Bancos',
        url: '/inicio/cuentas-bancos',
        icon: 'account_balance_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Gestiona las cuentas bancarias.'
    },
    // {
    //     title: 'Aprobadores',
    //     url: '/inicio/aprobadores',
    //     icon: 'thumb_up_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
    //     description: 'Gestiona quienes aprueban solicitudes.'
    // },
    {
        title: 'Solicitudes',
        url: '/inicio/solicitudes',
        icon: 'pending_actions_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Administra solicitudes de gastos.'
    },
    {
      title: 'Flujo Aprobaciones',
      url: '/inicio/flujos-aprobaciones',
      icon: 'checklist_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Flujo aprobaciones y tareas.'
  },
    {
        title: 'Gestión Anticipos',
        url: '/inicio/control-anticipos',
        icon: 'payments_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Controla anticipos de fondos.'
    },
    {
        title: 'Gastos Sin Anticipos',
        url: '/inicio/gastos-sin-anticipo',
        icon: 'receipt_long_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Gestiona gastos no anticipados.'
    },
    {
        title: 'Estados Cuenta',
        url: '/inicio/control-estados-cuenta',
        icon: 'monitoring_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Revisa los estados de cuenta.'
    },
    {
        title: 'Cerrar Sesión',
        url: 'salir',
        icon: 'logout_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
        description: 'Finaliza la sesión.'
    }
];


  appName = environment.appName;
  titulo = '';
  class: boolean = false;
  width: number;
  url = null;
  showMenu = false;
  large: boolean;
  small: boolean;
  image = '../assets/islena.png';
  isOpen = false;
  company = environment.company;
  constructor(
    public router: Router,
    public menuCtrl: MenuController,
    public plt: Platform,
    public configuracionesService: ConfiguracionesService,
    public modalCtrl: ModalController,
    public usuariosService:UsuariosService,
    public settingsService: SettingsService


  ) { }

  dkmrg() {
    this.menuCtrl.swipeGesture(true)
  }
  ngOnInit() {
this.url =  localStorage.getItem('currentUrl');
    this.width = this.plt.width();
  }


  revisarAcceso(ruta:string){
   let i =  this.usuariosService.accesoModulos.findIndex( e => e.ruta == ruta);
   if (i >=0){
    return true;
   }

   return false;
  }

  // REMVOE MENU ON BIGGER SCREENS
  menuAction(url, titulo) {
    this.class = false;
    this.configuracionesService.menu = false;

    if (url == 'perfil') {
      this.perfil();
    } else if (url == 'salir') {
      this.cerrarSesion();
    } else {


      this.url = url;
      this.router.navigateByUrl(url, { replaceUrl: true })
    }
 if (url != '/inicio/detalle'  &&    url != 'perfil' && url != 'salir' ){
  this.titulo = titulo;
 }else {
  this.titulo = '';
 }
    if( this.configuracionesService.menu){

      this.configuracionesService.menu = false;
      this.menuCtrl.toggle('myMenu');
    }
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

  toggle(){
    this.configuracionesService.menu = !this.configuracionesService.menu ;
    this.menuCtrl.toggle('myMenu');
    console.log('true')


     }
  // CHECKS SCREEN RESIZE LIVE

  @HostListener('window:resize', ['$event'])

  private onResize(event) {

    this.width = event.target.innerWidth;

    this.toggleMenu();

  }
  async perfil() {
    this.isOpen = true;


    const modal = await this.modalCtrl.create({
      component: PerfilPage,
      cssClass: 'ui-modal'
    });

    if (this.isOpen) {

      modal.present();
      const { data } = await modal.onWillDismiss();
      this.isOpen = false;
      if (data != undefined) {


      }
    }



  }
  setTitle(titulo) {
    this.configuracionesService.title = titulo;
    this.configuracionesService.menu = false;

  }
  cerrarSesion() {

    this.router.navigate(['/inicio-sesion']);
    localStorage.removeItem('usuario')
    this.usuariosService.usuario = null;
  }

  descargarManual(){
    window.open('https://drive.google.com/file/d/1wHNdaaLySt-wRia_5p17eMLFX1iIr8Om/view?usp=sharing','_blank')
  }
}
