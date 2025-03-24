import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProveedoresTiposDeGastosService {
  constructor(public http: HttpClient) {}

  private getAPI(api: string) {
    let test = '';
    if (!environment.prdMode) {
      test = environment.TestURL;
    }

    const URL = environment.preURL + test + environment.postURL + api;

    return URL;
  }
  private getProveedoresTiposDeGastos() {
    const URL = this.getAPI('get/proveedores/tipos/de/gastos');
    return this.http.get<any[]>(URL);
  }
  private getProveedoresByIdProveedor(idProveedor: number) {
    const URL = this.getAPI(
      'get/proveedor/tipos/de/gastos?idProveedor=' + idProveedor
    );
    console.log('URL',URL)
    return this.http.get<any[]>(URL);
  }
  private getTiposDeGastosProveedoresByTipoDeGasto(idTipoDeGasto: number) {
    const URL = this.getAPI(
      'get/tipos/de/gastos/proveedores?idTipoDeGasto=' + idTipoDeGasto
    );
    return this.http.get<any[]>(URL);
  }

  private postProveedorTipoDeGasto(proveedorTipoDeGasto: any) {
    const URL = this.getAPI('post/proveedor/tipo/de/gasto');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    return this.http.post(URL, proveedorTipoDeGasto, options);
  }

  private putProveedorTipoDeGasto(proveedorTipoDeGasto: any) {
    let URL = this.getAPI('put/proveedor/tipo/de/gasto');
    URL = URL + proveedorTipoDeGasto.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    console.log(URL);
    console.log(proveedorTipoDeGasto);
    return this.http.put(URL, proveedorTipoDeGasto, options);
  }

  private deleteProveedorTipoDeGasto(id: number) {
    let URL = this.getAPI('delete/proveedor/tipo/de/gasto?id=');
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
  syncGetProveedoresTiposDeGastosToPromise() {
    return this.getProveedoresTiposDeGastos().toPromise();
  }

  syncGetProveedoresByIdProveedorPromise(idProveedor: number) {
    return this.getProveedoresByIdProveedor(idProveedor).toPromise();
  }

  syncGetTiposDeGastosProveedoresByTipoDeGastoToPromise(idTipoDeGasto: number) {
    return this.getTiposDeGastosProveedoresByTipoDeGasto(
      idTipoDeGasto
    ).toPromise();
  }

  syncPostProveedorTipoDeGastoToPromise(proveedorTipoDeGasto: any) {
    return this.postProveedorTipoDeGasto(proveedorTipoDeGasto).toPromise();
  }
  syncPutProveedorTipoDeGastoToPromise(proveedorTipoDeGasto: any) {
    return this.putProveedorTipoDeGasto(proveedorTipoDeGasto).toPromise();
  }

  syncDeleteProveedorTipoDeGastoToPromise(id: number) {
    return this.deleteProveedorTipoDeGasto(id).toPromise();
  }
}
