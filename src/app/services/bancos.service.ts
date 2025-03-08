import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BancosService {

  constructor(
    public http:HttpClient
  ) { }

getAPI(api:string){

  let test = "";
  if(!environment.prdMode) test = environment.TestURL;
  const URL = environment.preURL + test + environment.postURL + api;
  return URL;
}

private getCompaniaBancosId(id){
  const URL = this.getAPI('get/compania/bancos?id=')+id;
  console.log('URL',URL)
  return this.http.get<any[]>(URL);
  }

  syncGetCompaniaBancosByIdToPromise(id){
    return this.getCompaniaBancosId(id).toPromise();
  }


private postCompaniaBanco(banco: any){
  const URL = this.getAPI('post/compania/banco');
  const options = {
    headers: {
      'Content-Type':'application/json',
      'Accept':'application/json',
      'Access-Control':'*'
    }
  }
  console.log(URL)
  return this.http.post(URL, banco, options);

}


private putCompaniaBanco(banco:any){
  let URL = this.getAPI('put/compania/banco?id=');
      URL = URL + banco.id
  const options = {
    headers:{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  }
  console.log(URL)
  console.log(banco)
  return this.http.put(URL,banco,options);
}

private deleteCompaniaBanco(id:number){
  let URL = this.getAPI('delete/compania/banco?id=');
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






syncPostCompaniaBancoToPromise(banco:any){
  return this.postCompaniaBanco(banco).toPromise();
}
syncPutCompaniaBancotoToPromise(banco:any){
  return this.putCompaniaBanco(banco).toPromise();
}


syncDeleteCompaniaBancoToPromise(id:number){
  return this.deleteCompaniaBanco(id).toPromise();
}

}
