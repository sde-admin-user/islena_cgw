import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ComentariosProcesosService {
  proveedores: any[] = [];
  constructor(public http: HttpClient) {}

  private getAPI(api: string) {
    let test = '';
    if (!environment.prdMode) {
      test = environment.TestURL;
    }

    const URL = environment.preURL + test + environment.postURL + api;

    return URL;
  }

  private getComentariosProcesoById(id: number,proceso:string) {
    const URL = this.getAPI('get/comentarios/proceso?id=' + id + `&proceso=${proceso}`);
    return this.http.get<any[]>(URL);
  }

  private postComentarioProceso(comentario: any) {
    const URL = this.getAPI('post/comentario/proceso');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    return this.http.post(URL, comentario, options);
  }

  private deleteComentarioProceso(id: number) {
    let URL = this.getAPI('delete/comentario/proceso?id=');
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

  syncGetComentariosProcesoByIdToPromise(id: number,proceso: string) {
    return this.getComentariosProcesoById(id,proceso).toPromise();
  }

  syncPostComentarioProcesoToPromise(proveedor: any) {
    return this.postComentarioProceso(proveedor).toPromise();
  }

  syncDeleteComentarioProcesoToPromise(id: number) {
    return this.deleteComentarioProceso(id).toPromise();
  }
}
