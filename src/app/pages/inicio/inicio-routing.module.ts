import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { InicioPage } from './inicio.page';

const routes: Routes = [
  {
    path: '',
    component: InicioPage,
    children:[
      {
        path: '',
        redirectTo: '/inicio/detalle',
        pathMatch: 'full'
      },
      {
        path: 'detalle',
        loadChildren: () => import('../detalle/detalle.module').then( m => m.DetallePageModule),
      },
      {
        path: 'control-departamentos',
        loadChildren: () => import('../control-departamentos/control-departamentos.module').then( m => m.ControlDepartamentosPageModule)
      },
      {
        path: 'control-usuarios',
        loadChildren: () => import('../control-usuarios/control-usuarios.module').then( m => m.ControlUsuariosPageModule)
      },

      {
        path: 'control-matriz-acceso',
        loadChildren: () => import('../control-matriz-acceso/control-matriz-acceso.module').then( m => m.ControlMatrizAccesoPageModule)
      },
      {
        path: 'solicitudes',
        loadChildren: () => import('../solicitudes/solicitudes.module').then( m => m.SolicitudesPageModule)
      },
      {
        path: 'control-anticipos',
        loadChildren: () => import('../control-anticipos/control-anticipos.module').then( m => m.ControlAnticiposPageModule)
      },
      {
        path: 'registro-anticipos',
        loadChildren: () => import('../registro-anticipos/registro-anticipos.module').then( m => m.RegistroAnticiposPageModule)
      },
      {
        path: 'control-estados-cuenta',
        loadChildren: () => import('../control-estados-cuenta/control-estados-cuenta.module').then( m => m.ControlEstadosCuentaPageModule)
      },
      {
        path: 'detalle-anticipo/:id',
        loadChildren: () => import('../detalle-anticipo/detalle-anticipo.module').then( m => m.DetalleAnticipoPageModule)
      },
      {
        path: 'gastos-sin-anticipo',
        loadChildren: () => import('../gastos-sin-anticipo/gastos-sin-anticipo.module').then( m => m.GastosSinAnticipoPageModule)
      },
      {
        path: 'liquidacion-anticipo',
        loadChildren: () => import('../liquidacion-anticipo/liquidacion-anticipo.module').then( m => m.LiquidacionAnticipoPageModule)
      },
      {
        path: 'liquidacion-sin-anticipo/:id',
        loadChildren: () => import('../liquidacion-sin-anticipo/liquidacion-sin-anticipo.module').then( m => m.LiquidacionSinAnticipoPageModule)
      },
      {
        path: 'tipos-gastos',
        loadChildren: () => import('../tipos-gastos/tipos-gastos.module').then( m => m.TiposGastosPageModule)
      },
      {
        path: 'sucursales',
        loadChildren: () => import('../sucursales/sucursales.module').then( m => m.SucursalesPageModule)
      },
      {
        path: 'cuentas-gastos',
        loadChildren: () => import('../cuentas-gastos/cuentas-gastos.module').then( m => m.CuentasGastosPageModule)
      },
      {
        path: 'bancos',
        loadChildren: () => import('../bancos/bancos.module').then( m => m.BancosPageModule)
      },
      {
        path: 'cuentas-bancos',
        loadChildren: () => import('../cuentas-bancos/cuentas-bancos.module').then( m => m.CuentasBancosPageModule)
      },
      {
        path: 'tarjetas',
        loadChildren: () => import('../tarjetas/tarjetas.module').then( m => m.TarjetasPageModule)
      },
      {
        path: 'nueva-tarjeta',
        loadChildren: () => import('../nueva-tarjeta/nueva-tarjeta.module').then( m => m.NuevaTarjetaPageModule)
      },


      {
        path: 'editar-tarjeta/:id',
        loadChildren: () => import('../editar-tarjeta/editar-tarjeta.module').then( m => m.EditarTarjetaPageModule)
      },





      {
        path: 'flujo-aprobaciones',
        loadChildren: () => import('../flujo-aprobaciones/flujo-aprobaciones.module').then( m => m.FlujoAprobacionesPageModule)
      },
      {
        path: 'centros-de-costos',
        loadChildren: () => import('../centros-de-costos/centros-de-costos.module').then( m => m.CentrosDeCostosPageModule)
      },
      {
        path: 'periodo-liquidacion-gastos-sin-anticipo',
        loadChildren: () => import('../periodo-liquidacion-gastos-sin-anticipo/periodo-liquidacion-gastos-sin-anticipo.module').then( m => m.PeriodoLiquidacionGastosSinAnticipoPageModule)
      },
      {
        path: 'editar-periodo-liquidacion-gastos-sin-anticipo/:id',
        loadChildren: () => import('../editar-periodo-liquidacion-gastos-sin-anticipo/editar-periodo-liquidacion-gastos-sin-anticipo.module').then( m => m.EditarPeriodoLiquidacionGastosSinAnticipoPageModule)
      },
      {
        path: 'departamentos',
        loadChildren: () => import('../departamentos/departamentos.module').then( m => m.DepartamentosPageModule)
      },
      {
        path: 'proveedores',
        loadChildren: () => import('../proveedores/proveedores.module').then( m => m.ProveedoresPageModule)
      },
      {
        path: 'limites',
        loadChildren: () => import('../limites/limites.module').then( m => m.LimitesPageModule)
      },

    ]
  },


];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InicioPageRoutingModule {}
