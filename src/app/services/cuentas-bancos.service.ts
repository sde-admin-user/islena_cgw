import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { cuentasGastos } from '../models/cuentsaGastos';

@Injectable({
  providedIn: 'root'
})
export class CuentasBancosService {

  constructor(
    public http:HttpClient
  ) { }

getAPI(api:string){

  let test = "";
  if(!environment.prdMode) test = environment.TestURL;
  const URL = environment.preURL + test + environment.postURL + api;
  return URL;
}



private getCuentasBancos(){
  const URL = this.getAPI('get/cuentas/bancos');
      return this.http.get<any[]>(URL);
}


private postCuentaBanco(cuentaBanco: any){
  const URL = this.getAPI('post/cuenta/banco');
  const options = {
    headers: {
      'Content-Type':'application/json',
      'Accept':'application/json',
      'Access-Control':'*'
    }
  }
  console.log(URL)
  return this.http.post(URL, cuentaBanco, options);

}


private putCuentaBanco(cuentaBanco:any){
  let URL = this.getAPI('put/cuenta/banco?id=');
      URL = URL + cuentaBanco.id
  const options = {
    headers:{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  }
  console.log(URL)
  console.log(cuentaBanco)
  return this.http.put(URL,cuentaBanco,options);
}

private deleteCuentaBanco(id:number){
  let URL = this.getAPI('delete/cuenta/banco?id=');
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




syncGetCuentasBancosToPromise(){
  return this.getCuentasBancos().toPromise();
}



syncPostCuentaBancoToPromise(cuentaBanco:any){
  return this.postCuentaBanco(cuentaBanco).toPromise();
}
syncPutCuentaBancoToPromise(cuentaBanco:any){
  return this.putCuentaBanco(cuentaBanco).toPromise();
}


syncDeleteCuentaBancoToPromise(id:number){
  return this.deleteCuentaBanco(id).toPromise();
}

}
