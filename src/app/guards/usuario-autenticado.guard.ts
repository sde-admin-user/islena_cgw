import { Injectable } from '@angular/core';
import { Route, Router, UrlSegment, UrlTree } from '@angular/router';
import { UsuariosService } from '../services/usuarios.service';
import { AlertasService } from '../services/alertas.service';
import { TiposGastosService } from '../services/tipos-gastos.service';
import { DepartamentosService } from '../services/departamentos.service';
import { ProveedoresService } from '../services/proveedores.service';

@Injectable({
  providedIn: 'root',
})
export class UsuarioAutenticadoGuard {
  constructor(
    private usuariosService: UsuariosService,
    public router: Router,
    public alertasService: AlertasService,
    public tiposGastosService: TiposGastosService,
    public departamentosService: DepartamentosService,
    public proveedoresService: ProveedoresService
  ) {}
  canLoad(route: Route, segments: UrlSegment[]): boolean | UrlTree {
    this.cargarGastos();
    this.cargarDepartamentos();
    this.cargarProveedores();
    if (localStorage.getItem('usuario')) {
      if (!this.usuariosService.usuario) {
        this.usuariosService.usuario = JSON.parse(
          localStorage.getItem('usuario')
        );
        return this.router.createUrlTree([localStorage.getItem('currentUrl')]);
      }

      return true;
    } else {
      this.alertasService.message(
        'Control de Viáticos',
        'Inicia sesión para continuar'
      );
      return this.router.createUrlTree(['/inicio-sesion']);
    }
  }
  async cargarGastos() {
    let tiposDeGastos = await this.tiposGastosService.getgastosToPromise();
    this.tiposGastosService.tiposGastos = tiposDeGastos;
  }
  async cargarDepartamentos() {
    let departamentos =
      await this.departamentosService.syncGetDepartamentoToPromise();
    this.departamentosService.departamentos = departamentos;
  }
  async cargarProveedores() {
    let proveedores =
      await this.proveedoresService.syncGetProveedoresToPromise();
    this.proveedoresService.proveedores = proveedores;
  }
}
