import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LimiteCuentasGastosService {
  constructor(public http: HttpClient) {}

  private getAPI(api: string) {
    let test = '';
    if (!environment.prdMode) {
      test = environment.TestURL;
    }

    const URL = environment.preURL + test + environment.postURL + api;

    return URL;
  }
  private getLimiteCuentasGastos() {
    const URL = this.getAPI('get/limite/cuentas/gastos');
    return this.http.get<any[]>(URL);
  }
  private getLimiteCuentasGastoByIdGasto(idCuentaGasto: number) {
    const URL = this.getAPI('get/limite/cuentas/gastos?idCuentaGasto=' + idCuentaGasto);
    return this.http.get<any[]>(URL);
  }

  private postLimiteCuentaGasto(limite: any) {
    const URL = this.getAPI('post/limite/cuenta/gasto');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    return this.http.post(URL, limite, options);
  }

    private postLimitesCuentaGastos(limites: any) {
    const URL = this.getAPI('post/limites/cuenta/gastos');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    console.log('URL',URL)
    return this.http.post(URL, limites, options);
  }


  private putLimiteCuentaGasto(limite: any) {
    let URL = this.getAPI('put/limite/cuenta/gasto?id=');
    URL = URL + limite.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    console.log(URL);
    console.log(limite);
    return this.http.put(URL, limite, options);
  }

  private deleteLimiteCuentaGasto(id: number) {
    let URL = this.getAPI('delete/limite/cuenta/gasto?id=');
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
  syncGetLimiteCuentasGastosToPromise() {
    return this.getLimiteCuentasGastos().toPromise();
  }
  syncGetLimiteCuentasGastosByIdGastoToPromise(idGasto: number) {
    return this.getLimiteCuentasGastoByIdGasto(idGasto).toPromise();
  }

  syncPostLimiteCuentaGastoToPromise(limite: any) {
    return this.postLimiteCuentaGasto(limite).toPromise();
  }

    syncPostLimitesCuentaGastosToPromise(limites: any) {
    return this.postLimitesCuentaGastos(limites).toPromise();
  }
  syncPutLimiteCuentaGastoToPromise(limite: any) {
    return this.putLimiteCuentaGasto(limite).toPromise();
  }

  syncDeleteLimiteCuentaGastoToPromise(id: number) {
    return this.deleteLimiteCuentaGasto(id).toPromise();
  }
}
