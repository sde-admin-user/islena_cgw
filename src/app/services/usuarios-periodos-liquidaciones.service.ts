import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UsuariosPeriodosLiquidacionesService {
  constructor(public http: HttpClient) {}

  private getAPI(api: string) {
    let test = '';
    if (!environment.prdMode) {
      test = environment.TestURL;
    }

    const URL = environment.preURL + test + environment.postURL + api;

    return URL;
  }

  private getUsuariosPeriodoLiquidacionesByPeriodoLiquidacion(
    idPeriodoLiquidacion: number
  ) {
    const URL = this.getAPI(
      'get/usuarios/periodo/liquidacion?idPeriodoLiquidacion=' +
        idPeriodoLiquidacion
    );
    return this.http.get<any[]>(URL);
  }
  private getUsuarioPeriodoLiquidacionesByUsuario(idUsuario: number) {
    const URL = this.getAPI(
      'get/usuario/periodo/liquidacion?idUsuario=' + idUsuario
    );
    return this.http.get<any[]>(URL);
  }
  private postUsuarioPeriodoLiquidacion(usuarioPeriodoLiquidacion: any) {
    const URL = this.getAPI('post/usuario/periodo/liquidacion');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    return this.http.post(URL, usuarioPeriodoLiquidacion, options);
  }

  private putUsuarioPeriodoLiquidacion(usuarioPeriodoLiquidacion: any) {
    let URL = this.getAPI('put/usuario/periodo/liquidacion?id=');
    URL = URL + usuarioPeriodoLiquidacion.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    console.log(URL);
    console.log(usuarioPeriodoLiquidacion);
    return this.http.put(URL, usuarioPeriodoLiquidacion, options);
  }

  private deleteUsuarioPeriodoLiquidacion(id: number) {
    let URL = this.getAPI('delete/usuario/periodo/liquidacion?id=');
    URL = URL + id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    return this.http.delete(URL, options);
  }

  syncGetUsuariosPeriodoLiquidacionesByPeriodoLiquidacionToPromise(
    idPeriodoLiquidacion: number
  ) {
    return this.getUsuariosPeriodoLiquidacionesByPeriodoLiquidacion(
      idPeriodoLiquidacion
    ).toPromise();
  }

  syncGetUsuarioPeriodoLiquidacionesByUsuarioToPromise(idUsuario: number) {
    return this.getUsuarioPeriodoLiquidacionesByUsuario(idUsuario).toPromise();
  }
  syncPostUsuarioPeriodoLiquidacionToPromise(usuarioPeriodoLiquidacion: any) {
    return this.postUsuarioPeriodoLiquidacion(
      usuarioPeriodoLiquidacion
    ).toPromise();
  }
  syncPutUsuarioPeriodoLiquidacionToPromise(usuarioPeriodoLiquidacion: any) {
    return this.putUsuarioPeriodoLiquidacion(
      usuarioPeriodoLiquidacion
    ).toPromise();
  }

  syncDeleteUsuarioPeriodoLiquidacionToPromise(id: number) {
    return this.deleteUsuarioPeriodoLiquidacion(id).toPromise();
  }
}
