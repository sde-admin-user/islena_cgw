import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  NavigationEnd,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { UsuariosService } from '../services/usuarios.service';
import { AlertasService } from '../services/alertas.service';
import { filter } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { SucursalesService } from '../services/sucursales.service';
import { TiposGastosService } from '../services/tipos-gastos.service';

@Injectable({
  providedIn: 'root',
})
export class MatrizAccesoGuard {
  private previousUrl: string = undefined;
  private currentUrl: string = undefined;
  constructor(
    private usuariosService: UsuariosService,
    public router: Router,
    public alertasService: AlertasService,
    public sucursalesService:SucursalesService,
       public tiposGastosService: TiposGastosService
  ) {
    router.events.subscribe(async (event) => {
      if (event instanceof NavigationEnd) {
        this.previousUrl = this.currentUrl;
        this.currentUrl = event.url;
        let sucursales = await this.sucursalesService.syncGetSucursalesToPromise();
        this.sucursalesService.sucursales = sucursales;

      }
    });
  }
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ):
    | Observable<boolean | UrlTree>
    | Promise<boolean | UrlTree>
    | boolean
    | UrlTree
    | any {
    this.currentUrl = this.router.url;
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(async (event: any) => {
        let url = event.urlAfterRedirects;
        localStorage.setItem('currentUrl', url);
        let usuarios = await this.usuariosService.syncGetUsuariosToPromise();

        console.log('this.usuarios',usuarios)
        this.usuariosService.usuarios = usuarios;
        if (!this.usuariosService.usuario) return false;
        this.usuariosService
          .syncGetUsuarioMatrizAccesosToPromise(this.usuariosService.usuario.id)
          .then(
            (accesos) => {
              this.usuariosService.accesoModulos = [];
              this.usuariosService.accesoModulos = accesos;
              if (
                this.currentUrl == '/inicio-sesion' ||
                this.currentUrl == '/inicio/detalle' ||

                this.currentUrl == '/inicio/liquidacion-anticipo' ||

                  this.currentUrl.includes('/inicio/editar-periodo-liquidacion-gastos-sin-anticipo/')
              )
                return true;



                let indexDepartamentos = accesos.findIndex(
                  (e) => e.ruta == '/inicio/departamentos'
                );
                if (
                  (indexDepartamentos  >= 0 &&
                    this.currentUrl == '/inicio/departamentos')
                ) {
                  this.usuariosService.moduloAcceso = null;
                  this.usuariosService.moduloAcceso =
                    accesos[indexDepartamentos];
                  return true;
                }
                let indexProveedores = accesos.findIndex(
                  (e) => e.ruta == '/inicio/proveedores'
                );
                if (
                  (indexProveedores  >= 0 &&
                    this.currentUrl == '/inicio/proveedores')
                ) {
                  this.usuariosService.moduloAcceso = null;
                  this.usuariosService.moduloAcceso =
                    accesos[indexProveedores];
                  return true;
                }

                let indexLimites = accesos.findIndex(
                  (e) => e.ruta == '/inicio/limites'
                );
                if (
                  (indexLimites  >= 0 &&
                    this.currentUrl == '/inicio/limites')
                ) {
                  this.usuariosService.moduloAcceso = null;
                  this.usuariosService.moduloAcceso =
                    accesos[indexLimites];
                  return true;
                }


                let indexSolicitudes = accesos.findIndex(
                  (e) => e.ruta == '/inicio/solicitudes'
                );
                if (
                  (indexLimites  >= 0 &&
                    this.currentUrl == '/inicio/aprobacion-solicitudes')
                    ||
                    (indexLimites >= 0 &&
                      this.currentUrl.includes('/inicio/editar-aprobacion-solicitudes/'))
                ) {
                  this.usuariosService.moduloAcceso = null;
                  this.usuariosService.moduloAcceso =
                    accesos[indexLimites];
                  return true;
                }



                let indexLiquidacionGastosSinAnticipo = accesos.findIndex(
                  (e) => e.ruta == '/inicio/gastos-sin-anticipo'
                );
                if (
                  (indexLiquidacionGastosSinAnticipo >= 0 &&
                    this.currentUrl == '/inicio/periodo-liquidacion-gastos-sin-anticipo') ||
                  (indexLiquidacionGastosSinAnticipo >= 0 &&
                    this.currentUrl.includes('/inicio/liquidacion-sin-anticipo/'))
                ) {
                  console.log(' accesos[indexTarjeta]', accesos[indexLiquidacionGastosSinAnticipo])
                  this.usuariosService.moduloAcceso = null;
                  this.usuariosService.moduloAcceso =
                    accesos[indexLiquidacionGastosSinAnticipo];
                  return true;
                }



                let indexTarjeta = accesos.findIndex(
                  (e) => e.ruta == '/inicio/tarjetas'
                );
  console.log('indexTarjeta',indexTarjeta,'this.currentUrl',this.currentUrl)
                if (
                  (indexTarjeta >= 0 &&
                    this.currentUrl == '/inicio/nueva-tarjeta') ||
                  (indexTarjeta >= 0 &&
                    this.currentUrl.includes('/inicio/editar-tarjeta/'))
                ) {
                  console.log(' accesos[indexTarjeta]', accesos[indexTarjeta])
                  this.usuariosService.moduloAcceso = null;
                  this.usuariosService.moduloAcceso =
                    accesos[indexTarjeta];
                  return true;
                }


              let indexControlAnticipos = accesos.findIndex(
                (e) => e.ruta == '/inicio/control-anticipos'
              );


              if (
                (indexControlAnticipos >= 0 &&
                  this.currentUrl == '/inicio/registro-anticipos') ||
                (indexControlAnticipos >= 0 &&
                  this.currentUrl.includes('/inicio/detalle-anticipo/'))
              ) {
                this.usuariosService.moduloAcceso = null;
                this.usuariosService.moduloAcceso =
                  accesos[indexControlAnticipos];
                return true;
              }
              let index = accesos.findIndex((e) => e.ruta == this.currentUrl);
              if (index >= 0) {
                this.usuariosService.moduloAcceso = null;
                this.usuariosService.moduloAcceso = accesos[index];
                return true;
              } else {
                this.alertasService.message(
                  'Control de Viáticos',
                  `Acceso denegado - contacte al administrador para el  acceso al modulo.`
                );
                this.router.navigateByUrl(this.previousUrl);
              }
            },
            (error) => {
              this.alertasService.message(
                'Control de Viáticos',
                'Error cargando permisos'
              );
            }
          );
        return true;
      });

    return true;
  }
}
