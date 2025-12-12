import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PeriodosLiquidacionesService {
  clonar:any = null;
  constructor(public http: HttpClient) {}

  private getAPI(api: string) {
    let test = '';
    if (!environment.prdMode) {
      test = environment.TestURL;
    }

    const URL = environment.preURL + test + environment.postURL + api;

    return URL;
  }

  private getPeriodoLiquidacionesBySucursal(idSucursal: number) {
    const URL = this.getAPI(
      'get/periodo/liquidaciones/sucursal?idSucursal=' + idSucursal
    );
    return this.http.get<any[]>(URL);
  }
  private getPeriodoLiquidaciones() {
    const URL = this.getAPI(
      'get/periodo/liquidaciones'
    );
    return this.http.get<any[]>(URL);
  }
  private getPeriodoLiquidacionesById(id: number) {
    const URL = this.getAPI(
      'get/periodo/liquidacion?id=' + id
    );
    return this.http.get<any[]>(URL);
  }
  private postPeriodoLiquidacion(periodoLiquidacion: any) {
    const URL = this.getAPI('post/periodo/liquidacion');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    return this.http.post(URL, periodoLiquidacion, options);
  }

  private putPeriodoLiquidacion(periodoLiquidacion: any) {
    let URL = this.getAPI('put/periodo/liquidacion?id=');
    URL = URL + periodoLiquidacion.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    console.log(URL);
    console.log(periodoLiquidacion);
    return this.http.put(URL, periodoLiquidacion, options);
  }

  private deletePeriodoLiquidacion(id: number) {
    let URL = this.getAPI('delete/periodo/liquidacion?id=');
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

  syncGetPeriodoLiquidacionesBySucursalToPromise(idSucursal: number) {
    return this.getPeriodoLiquidacionesBySucursal(idSucursal).toPromise();
  }
  syncGetPeriodoLiquidacionesToPromise( ) {
    return this.getPeriodoLiquidaciones().toPromise();
  }
  syncGetPeriodoLiquidacionesByIdToPromise(id: number) {
    return this.getPeriodoLiquidacionesById(id).toPromise();
  }
  syncPostPeriodoLiquidacionToPromise(periodoLiquidacion: any) {
    return this.postPeriodoLiquidacion(periodoLiquidacion).toPromise();
  }
  syncPutPeriodoLiquidacionToPromise(periodoLiquidacion: any) {
    return this.putPeriodoLiquidacion(periodoLiquidacion).toPromise();
  }

  syncDeletePeriodoLiquidacionToPromise(id: number) {
    return this.deletePeriodoLiquidacion(id).toPromise();
  }
}
