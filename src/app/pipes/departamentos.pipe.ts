import { Pipe, PipeTransform } from '@angular/core';
import { DepartamentosService } from '../services/departamentos.service';

@Pipe({
  name: 'departamentosPipe'
})
export class DepartamentosPipe implements PipeTransform {
  constructor(
    public departamentosService: DepartamentosService
  ) {}

  transform(value: any, columna: 'id'): string {
    if (!value || !columna) return '';

    const departamento = this.departamentosService.departamentos.find(tipo => tipo[columna] === value);

    // Only return the name, not the ID
    return departamento ? departamento.nombrE_DEPARTAMENTO : 'Desconocido';
  }
}
