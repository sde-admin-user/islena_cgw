import { Pipe, PipeTransform } from '@angular/core';
import { ProveedoresService } from '../services/proveedores.service';

@Pipe({
  name: 'proveedoresPipe'
})
export class ProveedoresPipe implements PipeTransform {
  constructor(
    public proveedoresService: ProveedoresService
  ) {}

  transform(value: any, columna: 'id'): string {
    if (!value || !columna) return '';

    const proveedor = this.proveedoresService.proveedores.find(tipo => tipo[columna] === value);

    // Only return the name, not the ID
    return proveedor ? proveedor.nombrE_PROVEEDOR : 'Desconocido';
  }
}
