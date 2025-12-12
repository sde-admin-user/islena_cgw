import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TarjetasService {
  tarjetas: any[] = [];
  constructor(public http: HttpClient) {}

  private getAPI(api: string) {
    let test = '';
    if (!environment.prdMode) {
      test = environment.TestURL;
    }

    const URL = environment.preURL + test + environment.postURL + api;

    return URL;
  }

  private getTarjetas() {
    const URL = this.getAPI('get/tarjetas');
    return this.http.get<any[]>(URL);
  }
  private getTarjetaById(id) {
    const URL = this.getAPI('get/tarjeta?id='+id);
    return this.http.get<any[]>(URL);
  }
  private postTarjeta(tarjeta: any) {
    const URL = this.getAPI('post/tarjeta');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    return this.http.post(URL, tarjeta, options);
  }

  private putTarjeta(tarjeta: any) {
    let URL = this.getAPI('put/tarjeta?id=');
    URL = URL + tarjeta.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    console.log(URL);
    console.log(tarjeta);
    return this.http.put(URL, tarjeta, options);
  }

  private deleteTarjeta(id: number) {
    let URL = this.getAPI('delete/tarjeta?id=');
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

      private postTarjetas(tarjetas:any){
    const URL = this.getAPI('post/tarjetas');
    const options = {
      headers: {
        'Content-Type':'application/json',
        'Accept':'application/json',
        'Access-Control':'*'
      }
    }
    return this.http.post(URL, tarjetas, options);

  }
    syncPostTarjetasToPromise(departamentos:any){
    return this.postTarjetas(departamentos).toPromise();
  }


  syncGetTarjetasToPromise() {
    return this.getTarjetas().toPromise();
  }
  syncGetTarjetaByIdToPromise(id) {
    return this.getTarjetaById(id).toPromise();
  }

  syncPostTarjetaToPromise(tarjeta: any) {
    return this.postTarjeta(tarjeta).toPromise();
  }
  syncPutTarjetaToPromise(tarjeta: any) {
    return this.putTarjeta(tarjeta).toPromise();
  }

  syncDeleteTarjetaToPromise(id: number) {
    return this.deleteTarjeta(id).toPromise();
  }
}
