import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LiquidacionSinAnticipoService {
  constructor(public http: HttpClient) {}

  private getIRPURL(api: string, id: string) {
    let test: string = '';

    if (!environment.prdMode) {
      test = environment.TestURL;
    }
    const URL = environment.preURL + test + environment.postURL + api + id;
    console.log(URL);
    return URL;
  }
   
  private getLiquidacionSinAnticipo(id) {
    let URL = this.getIRPURL(environment.getLiquidacionSinAnticipo, ``);
    URL = URL + id;
    console.log(URL, 'url');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    return this.http.get<any[]>(URL);
  }
  private getLiquidacionSinAnticipos() {
    let URL = this.getIRPURL(environment.getLiquidacionSinAnticipos, ``);
    URL = URL;
    console.log(URL, 'url');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    return this.http.get<any[]>(URL);
  }

  postLiquidacionSinAnticipo(liquidacion: any) {
    let URL = this.getIRPURL(environment.postLiquidacionSinAnticipo, ``);
    URL = URL
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    return this.http.post(URL, JSON.stringify(liquidacion), options);
  }

  putLiquidacionSinAnticipo(liquidacion: any) {
    let URL = this.getIRPURL(environment.putLiquidacionSinAnticipo, ``);
    URL = URL + liquidacion.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    return this.http.put(URL, JSON.stringify(liquidacion), options);
  }

  syncGetLiquidacionSinAnticiposToPromise() {
    return this.getLiquidacionSinAnticipos().toPromise();
  }
  syncGetLiquidacionSinAnticipoToPromise(id: number) {
    return this.getLiquidacionSinAnticipo(id).toPromise();
  }
  syncPostLiquidacionSinAnticipoToPromise(liquidacion: any) {
    return this.postLiquidacionSinAnticipo(liquidacion).toPromise();
  }
  syncPutLiquidacionSinAnticipoToPromise(liquidacion: any) {
    return this.putLiquidacionSinAnticipo(liquidacion).toPromise();
  }
}
