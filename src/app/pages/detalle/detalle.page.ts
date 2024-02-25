import { Component } from '@angular/core';

@Component({
  selector: 'app-detalle',
  templateUrl: './detalle.page.html',
  styleUrls: ['./detalle.page.scss'],
})
export class DetallePage {
  image = '../assets/imgs/devCodingLogo.svg';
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
  
  constructor() { }
}
