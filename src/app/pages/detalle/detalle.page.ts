import { Component } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-detalle',
  templateUrl: './detalle.page.html',
  styleUrls: ['./detalle.page.scss'],
})
export class DetallePage {
  image = '../assets/imgs/devCodingLogo.svg';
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
    title: 'Sucursales',
    url: '/inicio/sucursales',
    icon: 'distance_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
    description: 'Administra sucursales de la empresa.'
},
{
  title: 'Departamentos',
  url: null,
  icon: 'linked_services_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
  description: 'Gestión de departamentos.'
},


  {
      title: 'Usuarios',
      url: '/inicio/control-usuarios',
      icon: 'account_circle_24dp_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Gestiona perfiles de colaboradores.'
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
    title: 'Proveedores',
    url: null,
    icon: 'productivity_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
    description: 'Gestiona los proveedores'
},
  {
    title: 'Centros de Costo',
    url: '/inicio/centros-de-costos',
    icon: 'star_rate_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
    description: 'Gestiona las centros de costos.'
},
{
  title: 'Gestion de Limites',
  url: '/inicio/centros-de-costos',
  icon: 'decimal_increase_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
  description: 'Gestiona los limites de los gastos.'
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
  {
    title: 'Gestión Tarjetas',
    url: '/inicio/tarjetas',
    icon: 'credit_card_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
    description: 'Gestiona las tarjetas de tus colaboradores.'
},
  {
    title: 'Flujo Aprobaciones',
    url: '/inicio/flujos-aprobaciones',
    icon: 'checklist_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
    description: 'Flujo aprobaciones y tareas.'
},
  {
      title: 'Solicitudes',
      url: '/inicio/solicitudes',
      icon: 'pending_actions_24dp_5F6368_FILL0_wght400_GRAD0_opsz24.svg',
      description: 'Administra solicitudes de gastos.'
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
  }
];
company = environment.company;


  constructor() { }
}
