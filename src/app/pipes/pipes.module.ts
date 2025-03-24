import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FiltroPipe } from './filtro.pipe';
import { ColonesPipe } from './colones.pipe';
import { ValidacionFormularioPipe } from './validacion-formulario.pipe';
import { UsuariosPipe } from './usuarios.pipe';
import { SucursalesPipe } from './sucursales.pipe';
import { TiposDeGastosPipe } from './tipo-de-gastos.pipe';
import { DepartamentosPipe } from './departamentos.pipe';
import { ProveedoresPipe } from './proveedores.pipe';

@NgModule({
  declarations: [
    FiltroPipe,
    ColonesPipe,
    ValidacionFormularioPipe,
    UsuariosPipe,
    SucursalesPipe,
    TiposDeGastosPipe,
    DepartamentosPipe,
    ProveedoresPipe,
  ],
  exports: [
    FiltroPipe,
    DatePipe,
    ColonesPipe,
    ValidacionFormularioPipe,
    UsuariosPipe,
    SucursalesPipe,
    TiposDeGastosPipe,
    DepartamentosPipe,
    ProveedoresPipe,
  ],
  imports: [CommonModule],
})
export class PipesModule {}
