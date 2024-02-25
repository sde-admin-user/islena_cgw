import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController, Platform, ModalController } from '@ionic/angular';
import { ConfiguracionesService } from '../../services/configuraciones';
import { PerfilPage } from '../perfil/perfil.page';
import { UsuariosService } from 'src/app/services/usuarios.service';
 
@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
})
export class InicioPage implements OnInit {
  public appPages = [
    { title: 'Inicio', url: '/inicio/detalle', icon: 'home' },
    { title: 'Acceso', url: '/inicio/control-matriz-acceso', icon: 'key' }, // 'shield' fue cambiado a 'key' que sugiere acceso/seguridad
    { title: 'Departamentos', url: '/inicio/control-departamentos', icon: 'business' },
    { title: 'Usuarios', url: '/inicio/control-usuarios', icon: 'person-circle' }, // 'people' fue cambiado a 'person-circle' para un enfoque en el individuo
    { title: 'Aprobadores', url: '/inicio/aprobadores', icon: 'thumbs-up' }, // 'prism' fue cambiado a 'thumbs-up' que sugiere aprobación
    { title: 'Solicitudes', url: '/inicio/solicitudes', icon: 'clipboard' }, // 'file-tray-full' fue cambiado a 'clipboard' que es comúnmente asociado con formularios/solicitudes
    { title: 'Gestión Anticipos', url: '/inicio/control-anticipos', icon: 'cash' }, // 'document-text' fue cambiado a 'cash' que sugiere dinero/finanzas
    //{ title: 'Viáticos', url: '/inicio/control-viaticos', icon: 'car' }, // Suponiendo que 'viáticos' se refiere a gastos de viaje
    { title: 'Gastos Sin Anticipos', url: '/inicio/gastos-sin-anticipo', icon: 'receipt' }, // 'wallet' fue cambiado a 'receipt' que sugiere gastos/comprobantes
    { title: 'Estados Cuenta', url: '/inicio/control-estados-cuenta', icon: 'bar-chart' }, // 'card' fue cambiado a 'bar-chart' que sugiere reportes financieros
    { title: 'Cerrar Sesión', url: 'salir', icon: 'log-out' } // 'exit' fue cambiado a 'log-out' que es más representativo de la acción
  ];
  
  titulo = '';
  class: boolean = false;
  width: number;
  url = null;
  showMenu = false;
  large: boolean;
  small: boolean;
  image = '../assets/islena.png';
  isOpen = false;
  constructor(
    public router: Router,
    public menuCtrl: MenuController,
    public plt: Platform,
    public configuracionesService: ConfiguracionesService,
    public modalCtrl: ModalController,
    public usuariosService:UsuariosService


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
      cssClass: 'medium-modal'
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
