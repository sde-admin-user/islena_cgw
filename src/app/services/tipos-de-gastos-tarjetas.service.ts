import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TiposDeGastosTarjetasService {
  horarioTarjetas: any[] = [];
  constructor(public http: HttpClient) {}

  private getAPI(api: string) {
    let test = '';
    if (!environment.prdMode) {
      test = environment.TestURL;
    }

    const URL = environment.preURL + test + environment.postURL + api;

    return URL;
  }

  private getTiposDeGastosTarjeta(id) {
    let URL = this.getAPI('get/tipos/de/gastos/tarjeta?id=');
    URL = URL + id;
    return this.http.get<any[]>(URL);
  }

  private postTipoDeGastoTarjeta(tipoDeGasto: any) {
    const URL = this.getAPI('post/tipo/de/gasto/tarjeta');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    return this.http.post(URL, tipoDeGasto, options);
  }
        private postTipoDeGastoTarjetas(tipoDeGastos:any){
    const URL = this.getAPI('post/tipos/de/gasto/tarjetas');
    const options = {
      headers: {
        'Content-Type':'application/json',
        'Accept':'application/json',
        'Access-Control':'*'
      }
    }
    return this.http.post(URL, tipoDeGastos, options);

  }
    syncPostTipoDeGastoTarjetasToPromise(tipoDeGastos:any){
    return this.postTipoDeGastoTarjetas(tipoDeGastos).toPromise();
  }



  private putTipoDeGastoTarjeta(tipoDeGasto: any) {
    let URL = this.getAPI('put/tipo/de/gasto/tarjeta?id=');
    URL = URL + tipoDeGasto.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    console.log(URL);
    console.log(tipoDeGasto);
    return this.http.put(URL, tipoDeGasto, options);
  }

  private deleteTipoDeGastoTarjeta(id: number) {
    let URL = this.getAPI('delete/tipo/de/gasto/tarjeta?id=');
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

  syncGetTiposDeGastosTarjetaToPromise(id) {
    return this.getTiposDeGastosTarjeta(id).toPromise();
  }

  syncPostTipoDeGastoTarjetaToPromise(tipoDeGasto: any) {
    return this.postTipoDeGastoTarjeta(tipoDeGasto).toPromise();
  }
  syncPutTipoDeGastoTarjetaToPromise(tipoDeGasto: any) {
    return this.putTipoDeGastoTarjeta(tipoDeGasto).toPromise();
  }

  syncDeleteTipoDeGastoTarjetaToPromise(id: number) {
    return this.deleteTipoDeGastoTarjeta(id).toPromise();
  }
}
