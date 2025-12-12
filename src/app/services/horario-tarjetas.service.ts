import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class HorarioTarjetasService {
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

  private getHorarioTarjeta(id) {
    let URL = this.getAPI('get/horario/tarjeta?id=');
        URL = URL + id;
    return this.http.get<any[]>(URL);
  }

  private postHorarioTarjeta(horario: any) {
    const URL = this.getAPI('post/horario/tarjeta');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    return this.http.post(URL, horario, options);
  }
        private postHorarioTarjetas(horarios:any){
    const URL = this.getAPI('post/horario/tarjetas');
    const options = {
      headers: {
        'Content-Type':'application/json',
        'Accept':'application/json',
        'Access-Control':'*'
      }
    }
    return this.http.post(URL, horarios, options);

  }
    syncPostHorarioTarjetasToPromise(horarios:any){
    return this.postHorarioTarjetas(horarios).toPromise();
  }
  private putHorarioTarjeta(horario: any) {
    let URL = this.getAPI('put/horario/tarjeta?id=');
    URL = URL + horario.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    console.log(URL);
    console.log(horario);
    return this.http.put(URL, horario, options);
  }

  private deleteHorarioTarjeta(id: number) {
    let URL = this.getAPI('delete/horario/tarjeta?id=');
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

  syncGetHorarioTarjetaToPromise(id) {
    return this.getHorarioTarjeta(id).toPromise();
  }

  syncPostHorarioTarjetaToPromise(horario: any) {
    return this.postHorarioTarjeta(horario).toPromise();
  }
  syncPutHorarioTarjetaToPromise(horario: any) {
    return this.putHorarioTarjeta(horario).toPromise();
  }

  syncDeleteHorarioTarjetaToPromise(id: number) {
    return this.deleteHorarioTarjeta(id).toPromise();
  }
}
