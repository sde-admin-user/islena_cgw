import { Pipe, PipeTransform } from '@angular/core';
import { TiposGastosService } from '../services/tipos-gastos.service';

@Pipe({
  name: 'tiposDeGastoPipe'
})
export class TiposDeGastosPipe implements PipeTransform {
  constructor(
    public tiposGastosService: TiposGastosService
  ) {}

  transform(value: any, columna: 'id'): string {
    if (!value || !columna) return '';

    const tiposGasto = this.tiposGastosService.tiposGastos.find(tipo => tipo[columna] === value);

    // Only return the name, not the ID
    return tiposGasto ? tiposGasto.nombrE_GASTO : 'Desconocido';
  }
}
