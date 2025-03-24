import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FileSystemService {
  constructor(public http: HttpClient) {}

  private deleteImage(path: string) {
    let URL = environment.companyDomainApi + '/eliminar/archivo/' + path;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    return this.http.delete(URL, options);
  }

  syncDeleteImageToPromise(source: string) {
    return this.deleteImage(source).toPromise();
  }
}
