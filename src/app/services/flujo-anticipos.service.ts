import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { cuentasGastos } from '../models/cuentsaGastos';

@Injectable({
  providedIn: 'root'
})
export class FlujoAnticiposService {

  constructor(
    public http:HttpClient
  ) { }

getAPI(api:string){

  let test = "";
  if(!environment.prdMode) test = environment.TestURL;
  const URL = environment.preURL + test + environment.postURL + api;
  return URL;
}



private getFlujoAnticipos(){
  const URL = this.getAPI('get/flujo/aprobaciones');
      return this.http.get<any[]>(URL);
}
private getFlujoAprobacionesSucursalesProceso(sucursal:number,proceso: string){
  const URL = this.getAPI(`get/flujo/aprobaciones?sucursal=${sucursal}&proceso=`+proceso);
  console.log('URL',URL);
      return this.http.get<any[]>(URL);
}


private postFlujoAnticipo(flujoAnticipo: any){
  const URL = this.getAPI('post/flujo/aprobacion');
  const options = {
    headers: {
      'Content-Type':'application/json',
      'Accept':'application/json',
      'Access-Control':'*'
    }
  }
  console.log(URL)
  return this.http.post(URL, flujoAnticipo, options);

}


private putFlujoAnticipo(flujoAnticipo:any){
  let URL = this.getAPI('put/flujo/aprobacion?id=');
      URL = URL + flujoAnticipo.id
  const options = {
    headers:{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  }
  console.log(URL)
  console.log(flujoAnticipo)
  return this.http.put(URL,flujoAnticipo,options);
}

private delteFlujoanticipo(id:number){
  let URL = this.getAPI('delete/flujo/aprobacion?id=');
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




syncGetFlujoAnticiposToPromise(){
  return this.getFlujoAnticipos().toPromise();
}
syncGetFlujoAprobacionesSucursalesProcesoToPromise(sucursal,proceso:any){
  return this.getFlujoAprobacionesSucursalesProceso(sucursal,proceso).toPromise();
}



syncPostFlujoAnticipoToPromise(flujoAnticipo:any){
  return this.postFlujoAnticipo(flujoAnticipo).toPromise();
}
syncPutFlujoAnticipoToPromise(flujoAnticipo:any){
  return this.putFlujoAnticipo(flujoAnticipo).toPromise();
}


syncDeleteFlujoAnticipoToPromise(id:number){
  return this.delteFlujoanticipo(id).toPromise();
}

}
