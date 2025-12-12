import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { DomSanitizer } from '@angular/platform-browser';
import Swal from 'sweetalert2';



import * as JSZip from 'jszip';
import { saveAs } from 'file-saver';


@Injectable({
  providedIn: 'root',
})
export class AdjuntosProcesosService {
  proveedores: any[]=[];

  // files

  isModalOpen = false;
  fileUrl: any | null = null;
fileType: string | null = null;
fileContent: string | null = null;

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

  //


    downloadFile(fileName: string): void {
      let url =
        environment.companyDomainApi +
        '/ver/archivo/' +
        'CGW/Adjuntos/' +
        fileName;
      // Use the fetch API to get the file from the URL
      fetch(url)
        .then((response) => {
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          return response.blob(); // Convert the response to a Blob
        })
        .then((blob) => {
          // Create an anchor element to trigger the download
          const link = document.createElement('a');
          const objectURL = URL.createObjectURL(blob); // Create a URL for the Blob
          link.href = objectURL;
          link.download = fileName; // Set the filename for the download
          link.click(); // Programmatically click the link to trigger the download
          URL.revokeObjectURL(objectURL); // Clean up the object URL
        })
        .catch((error) => {
          console.error('There was an error downloading the file:', error);
        });
    }



    async downloadAllFiles(adjuntos): Promise<void> {
      console.log('adjuntos',adjuntos)
      if (!adjuntos || adjuntos.length === 0) {
        console.warn('No hay adjuntos para descargar.');
        return;
      }

      const zip = new JSZip();
      const folder = zip.folder('Adjuntos');

      for (const adjunto of adjuntos) {
        const fileName = adjunto.etiqueta;
        const fileUrl =
          environment.companyDomainApi + '/ver/archivo/' + 'CGW/Adjuntos/' + fileName;

        console.log(`⬇️ Fetching file: ${fileName} from ${fileUrl}`);

        try {
          const response = await fetch(fileUrl);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status} - ${response.statusText}`);
          }

          const blob = await response.blob();
          const arrayBuffer = await blob.arrayBuffer(); // Ensures proper encoding

          folder.file(fileName, arrayBuffer);
          console.log(`✅ Successfully added: ${fileName}`);

        } catch (error) {
          console.error(`❌ Failed to download ${fileName}:`, error);
        }
      }

      try {
        console.log('📦 Generating ZIP file...');
        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(content, 'Adjuntos.zip');
        console.log('✅ ZIP file successfully downloaded.');
      } catch (zipError) {
        console.error('❌ Error generating ZIP:', zipError);
      }
    }


      viewFile(fileName: string,documentName ): void {
        const rawUrl = environment.companyDomainApi + '/ver/archivo/' + 'CGW/Adjuntos/' + fileName;
        console.log("File URL:", rawUrl);

        const fileExtension = fileName.split('.').pop()?.toLowerCase();
        if (!fileExtension) {
          this.fileType = 'unsupported';
          this.showUnsupportedModal();
          return;
        }

        const imageFormats = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
        const pdfFormats = ['pdf'];
        const textFormats = ['txt', 'xml', 'json', 'csv'];

        if (imageFormats.includes(fileExtension)) {
          this.fileType = 'image';
          this.fileUrl = rawUrl;
          this.showImageModal(documentName);
        } else if (pdfFormats.includes(fileExtension)) {
          this.fileType = 'pdf';
          this.fileUrl = rawUrl;
          this.showPdfModal(documentName);
        } else if (textFormats.includes(fileExtension)) {
          this.fileType = 'text';
          this.fetchTextFile(rawUrl,documentName);
        } else {
          this.fileType = 'unsupported';
          this.showUnsupportedModal();
        }
      }

      fetchTextFile(url: string,documentName): void {
        fetch(url)
          .then(response => response.text())
          .then(text => {
            this.fileContent = text.replace(/</g, '&lt;').replace(/>/g, '&gt;'); // Escape XML characters for safe rendering
            this.showTextModal(documentName);
          })
          .catch(error => {
            console.error('Error loading text file:', error);
            this.showUnsupportedModal();
          });
      }

      showImageModal(documentName): void {
        Swal.fire({
          title: documentName,
          html: `
            <div style="display: flex;flex-direction:column; justify-content: center;align-items:center;height:100%;">
              <img src="${this.fileUrl}"   style="height:80%;width:80%;object-fit:contain;"></img>
            </div>
          `,
          showCloseButton: true,
          showConfirmButton: false,
          backdrop: false,
          customClass: {
            popup: 'swal2-show-file',
          },
        });
      }


      showPdfModal(documentName): void {
        Swal.fire({
          title: documentName,
          html: `
            <iframe src="${this.fileUrl}" width="100%" height="600px" frameborder="0"></iframe>
          `,
          showCloseButton: true,
          showConfirmButton: false, // Hide the OK button
          backdrop: false,
          customClass: {
            popup: 'swal2-show-file',
          },
        });
      }


      showTextModal(documentName): void {
        Swal.fire({
          title: documentName,
          html: `
            <pre style="white-space: pre-wrap; word-wrap: break-word; height: 100%; overflow-y: auto; margin: 0;">${this.fileContent}</pre>
          `,
          showCloseButton: true,
          showConfirmButton: false, // Hide the OK button
          backdrop: false,
          customClass: {
            popup: 'swal2-show-file',
          },
        });
      }


      showUnsupportedModal(): void {
        Swal.fire({
          title: 'Unsupported File Type',
          text: 'This file type is not supported.',
          icon: 'error',
          showConfirmButton: false, // Hide the OK button
          showCloseButton: true,
          backdrop:false
        });
      }


}
