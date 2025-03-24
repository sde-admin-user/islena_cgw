import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AdjuntosProcesosService {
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

  private getAdjuntosByIdProceso(id: number, proceso : string) {
    const URL = this.getAPI('get/adjuntos/proceso?id=' + id + `&proceso=${proceso}`);
    return this.http.get<any[]>(URL);
  }

  private postAdjuntoProceso(adjunto: any) {
    const URL = this.getAPI('post/adjunto/proceso');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    return this.http.post(URL, adjunto, options);
  }



  private deleteAdjuntoProceso(id: number) {
    let URL = this.getAPI('delete/adjunto/proceso?id=');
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

  syncGetAdjuntosByIdProcesoToPromise(id: number,proceso: string) {
    return this.getAdjuntosByIdProceso(id,proceso).toPromise();
  }

  syncPostAdjuntoProcesoToPromise(proveedor: any) {
    return this.postAdjuntoProceso(proveedor).toPromise();
  }

  syncDeleteAdjuntoProcesoToPromise(id: number) {
    return this.deleteAdjuntoProceso(id).toPromise();
  }
}
