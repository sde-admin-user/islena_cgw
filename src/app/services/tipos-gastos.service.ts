import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { TiposGastos } from '../models/tiposGastos';

@Injectable({
  providedIn: 'root'
})
export class TiposGastosService {
  tiposGastos:TiposGastos[]=[]
  constructor(
public http: HttpClient

  ) { }

  private getAPI( api: string, id: string ){
    let test: string = '';

    if ( !environment.prdMode ) {
      test = environment.TestURL;
    }
    const URL = environment.preURL + test + environment.postURL + api + id;
    console.log(URL);
    return URL;
  }

  getTiposGastos(){
    const URL = this.getAPI( environment.TipGastosURL, `` );
    return this.http.get<TiposGastos[]>( URL );
  }

  getgastosToPromise(){
    return this.getTiposGastos().toPromise();;
  }


  private postGasto(gasto:any){
    let URL = this.getAPI(environment.postTipoGasto,'');
    const options = {
      headers:{
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    }
    console.log(URL)
    console.log(gasto)
    return this.http.post(URL,gasto,options);
  }
  syncPostTipoGastoToPromise(gasto:any){
    return this.postGasto(gasto).toPromise();;
  }


  private putGasto(gasto:any){
    let URL = this.getAPI(environment.putTipoGasto,'');
        URL = URL + gasto.id
    const options = {
      headers:{
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    }
    console.log(URL)
    console.log(gasto)
    return this.http.put(URL,gasto,options);
  }
  syncPutTipoGastoToPromise(gasto:any){
    return this.putGasto(gasto).toPromise();;
  }

  private deleteTipoGasto(id:number){
    let URL = this.getAPI('delete/tipo/gasto?id=','');
        URL = URL + id;
        const options = {
          headers:{
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Access-Control-Allow-Origin': '*'
          }
        }
    return this.http.delete(URL,options);
  }

  syncDeleteTipoGastoToPromise(id:number){
    return this.deleteTipoGasto(id).toPromise();
  }


}
