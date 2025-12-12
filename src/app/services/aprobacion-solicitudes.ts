import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AprobacionSolicitudesService {
  constructor(public http: HttpClient) {}

  getAPI(api: string) {
    let test = '';
    if (!environment.prdMode) test = environment.TestURL;
    const URL = environment.preURL + test + environment.postURL + api;
    return URL;
  }

  private getAprobacionSolicitudes() {
    const URL = this.getAPI('get/aprobacion/solicitudes');
    return this.http.get<any[]>(URL);
  }
  private getAprobacionSolicitudesBySucursal(idSucursal) {
    const URL =
      this.getAPI('get/aprobacion/solicitudes/sucursal?idSucursal=') +
      idSucursal;
    console.log('URL', URL);
    return this.http.get<any[]>(URL);
  }
  private getAprobacionSolicitudById(id) {
    const URL = this.getAPI('get/aprobacion/solicitud?id=') + id;
    console.log('URL', URL);
    return this.http.get<any[]>(URL);
  }

  private postAprobacionSolicitud(aprobacionSolicitud: any) {
    const URL = this.getAPI('post/aprobacion/solicitud');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    console.log(URL);
    return this.http.post(URL, aprobacionSolicitud, options);
  }

  private putAprobacionSolicitud(aprobacionSolicitud: any) {
    let URL = this.getAPI('put/aprobacion/solicitud?id=');
    URL = URL + aprobacionSolicitud.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    console.log(URL);
    console.log(aprobacionSolicitud);
    return this.http.put(URL, aprobacionSolicitud, options);
  }

  private deleteAprobacionSolicitud(id: number) {
    let URL = this.getAPI('delete/aprobacion/solicitud?id=');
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

  syncGetAprobacionSolicitudesToPromise() {
    return this.getAprobacionSolicitudes().toPromise();
  }

  syncGetAprobacionSolicitudesBySucursalToPromise(idSucursal) {
    return this.getAprobacionSolicitudesBySucursal(idSucursal).toPromise();
  }

  syncGetAprobacionSolicitudByIdToPromise(id) {
    return this.getAprobacionSolicitudById(id).toPromise();
  }

  syncPostAprobacionSolicitudToPromise(aprobacionSolicitud: any) {
    return this.postAprobacionSolicitud(aprobacionSolicitud).toPromise();
  }
  syncPutAprobacionSolicitudToToPromise(aprobacionSolicitud: any) {
    return this.putAprobacionSolicitud(aprobacionSolicitud).toPromise();
  }

  syncDeleteAprobacionSolicitudToPromise(id: number) {
    return this.deleteAprobacionSolicitud(id).toPromise();
  }
}
