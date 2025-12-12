import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { cuentasGastos } from '../models/cuentsaGastos';

@Injectable({
  providedIn: 'root'
})
export class CuentasGastosService {
  cuentasGastos:any[] = [];
  constructor(
    public http:HttpClient
  ) { }

getAPI(api:string){

  let test = "";
  if(!environment.prdMode) test = environment.TestURL;
  const URL = environment.preURL + test + environment.postURL + api;
  return URL;
}
private getCompaniaCuentaGastos(){
  const URL = this.getAPI(environment.getCompamiaCuentaGastos);
  console.log('URL',URL)
  return this.http.get<cuentasGastos[]>(URL);
  }
  private getSubtiposDocumentosCp(){
    const URL = this.getAPI('get/compania/subtipo/documentos/cp');
    console.log('URL',URL)
    return this.http.get<any[]>(URL);
    }
private getCompaniaCuentaGastosId(id){
  const URL = this.getAPI(environment.getCompamiaCuentaGastos)+id;
  console.log('URL',URL)
  return this.http.get<cuentasGastos[]>(URL);
  }

  syncGetCompaniaCuentaGastosByIdToPromise(id){
    return this.getCompaniaCuentaGastosId(id).toPromise();
  }
  syncGetCompaniaCuentaGastosByoPromise(){
    return this.getCompaniaCuentaGastos().toPromise();
  }




private getCuentasGastos(){
  const URL = this.getAPI('get/cuentas/gastos');
      return this.http.get<any[]>(URL);
}


private postCuentaGasto(cuentaGasto: any){
  const URL = this.getAPI('post/cuenta/gasto');
  const options = {
    headers: {
      'Content-Type':'application/json',
      'Accept':'application/json',
      'Access-Control':'*'
    }
  }
  console.log(URL)
  return this.http.post(URL, cuentaGasto, options);

}


private putCuentaGasto(cuentaGasto:any){
  let URL = this.getAPI('put/cuenta/gasto?id=');
      URL = URL + cuentaGasto.id
  const options = {
    headers:{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  }
  console.log(URL)
  console.log(cuentaGasto)
  return this.http.put(URL,cuentaGasto,options);
}

private deleteCuentaGasto(id:number){
  let URL = this.getAPI('delete/cuenta/gasto?id=');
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




syncGetCuentasGastosToPromise(){
  return this.getCompaniaCuentaGastos().toPromise();
}

syncGetSubtiposDocumentosCpToPromise(){
  return this.getSubtiposDocumentosCp().toPromise();
}
 

syncPostCuentaGastoToPromise(cuentaGasto:any){
  return this.postCuentaGasto(cuentaGasto).toPromise();
}
syncPutCuentaGastoToPromise(cuentaGasto:any){
  return this.putCuentaGasto(cuentaGasto).toPromise();
}


syncDeleteCuentaGastoToPromise(id:number){
  return this.deleteCuentaGasto(id).toPromise();
}

}
