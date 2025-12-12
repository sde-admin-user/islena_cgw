import { Pipe, PipeTransform } from '@angular/core';
import { UsuariosService } from '../services/usuarios.service';

@Pipe({
  name: 'usuarios'
})
export class UsuariosPipe implements PipeTransform {
  constructor(private usuariosService: UsuariosService) {}

  transform(value: any, columna: 'id' | 'usuario'): string {
    if (!value || !columna) return '';

    // Search in usuariosService.usuarios for the user
    const usuario = this.usuariosService.usuarios.find(user => user[columna] === value);
console.log('this.usuariosService.usuarios',this.usuariosService.usuarios);
    // Return the NOMBRE_USUARIO or an empty string if not found
    return usuario ? usuario.nombre + ' ' + usuario.apellido : 'Desconocido';
  }
}
