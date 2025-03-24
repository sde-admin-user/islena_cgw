import { Pipe, PipeTransform } from '@angular/core';
import { SucursalesService } from '../services/sucursales.service';

@Pipe({
  name: 'sucursales'
})
export class SucursalesPipe implements PipeTransform {
  constructor(private sucursalesService: SucursalesService) {}

  transform(value: any, columna: 'id'): string {
    if (!value || !columna) return '';

    // Search in usuariosService.usuarios for the user
    const sucursal = this.sucursalesService.sucursales.find(user => user[columna] === value);
    // Return the NOMBRE_USUARIO or an empty string if not found
    return sucursal ? sucursal.nombrE_SUCURSAL : 'Desconocido';
  }
}
