import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProveedoresService {
  proveedores: any[]=[];
  constructor(public http: HttpClient) {}

  private getAPI(api: string) {
    let test = '';
    if (!environment.prdMode) {
      test = environment.TestURL;
    }

    const URL = environment.preURL + test + environment.postURL + api;

    return URL;
  }

  private getProveedoresByIdGasto(idGasto: number) {
    const URL = this.getAPI('get/proveedores?idGasto=' + idGasto);
    return this.http.get<any[]>(URL);
  }
  private getProveedores() {
    const URL = this.getAPI('get/proveedores');
    return this.http.get<any[]>(URL);
  }
  private getProveedoresSoftland() {
    const URL = this.getAPI('get/proveedores/softland');
    return this.http.get<any[]>(URL);
  }
  private getProveedoresSoftlandContribuyente(contribuyente: string) {
    let URL = this.getAPI('get/proveedores/softland?contribuyente=');
        URL = URL + contribuyente;
    return this.http.get<any[]>(URL);
  }

  private postProveedor(proveedor: any) {
    const URL = this.getAPI('post/proveedor');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    return this.http.post(URL, proveedor, options);
  }

  private putProveedor(proveedor: any) {
    let URL = this.getAPI('put/proveedor?id=');
    URL = URL + proveedor.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    console.log(URL);
    console.log(proveedor);
    return this.http.put(URL, proveedor, options);
  }

  private deleteProveedorl(id: number) {
    let URL = this.getAPI('delete/proveedor?id=');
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

  syncGetProveedoresByIdGastoToPromise(idGasto: number) {
    return this.getProveedoresByIdGasto(idGasto).toPromise();
  }
  syncGetProveedoresSoflandContribuyenteToPromise(contribuyente: string) {
    return this.getProveedoresSoftlandContribuyente(contribuyente).toPromise();
  }

  syncGetProveedoresToPromise() {
    return this.getProveedores().toPromise();
  }
  syncGetProveedoresSoftlandToPromise() {
    return this.getProveedoresSoftland().toPromise();
  }


  syncPostProveedorToPromise(proveedor: any) {
    return this.postProveedor(proveedor).toPromise();
  }
  syncPutProveedorToPromise(proveedor: any) {
    return this.putProveedor(proveedor).toPromise();
  }

  syncDeleteProveedorToPromise(id: number) {
    return this.deleteProveedorl(id).toPromise();
  }
}
