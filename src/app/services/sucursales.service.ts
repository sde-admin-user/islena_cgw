import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class SucursalesService {
  sucursales:any[]=[];
  constructor(
public http: HttpClient

  ) { }


private getAPI(api: string){
  let test  = '';
  if(!environment.prdMode)   {test = environment.TestURL;}

  const URL = environment.preURL+test+environment.postURL+api;

  return URL;

}


private getSucursales(){
  const URL = this.getAPI('get/sucursales');
      return this.http.get<any[]>(URL);
}


private postSucursal(sucursal: any){
  const URL = this.getAPI('post/sucursal');
  const options = {
    headers: {
      'Content-Type':'application/json',
      'Accept':'application/json',
      'Access-Control':'*'
    }
  }
  return this.http.post(URL, sucursal, options);

}


private putSucursal(sucursal:any){
  let URL = this.getAPI('put/sucursal?id=');
      URL = URL + sucursal.id
  const options = {
    headers:{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  }
  console.log(URL)
  console.log(sucursal)
  return this.http.put(URL,sucursal,options);
}

private deleteSucursal(id:number){
  let URL = this.getAPI('delete/sucursal?id=');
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




syncGetSucursalesToPromise(){

  return this.getSucursales().toPromise();
}



syncPostSucursalToPromise(sucursal:any){
  return this.postSucursal(sucursal).toPromise();
}
syncPutSucursalToPromise(sucursal:any){
  return this.putSucursal(sucursal).toPromise();
}


syncDeleteSucursalToPromise(id:number){
  return this.deleteSucursal(id).toPromise();
}

}
