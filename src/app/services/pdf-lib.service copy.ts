import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { degrees, PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { AlertasService } from './alertas.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PdfLibService {
  newURL = null;
  constructor(
public http:HttpClient,
public alertasService:AlertasService

  ) {}

  async createPdf() {
    const pdfDoc = await PDFDocument.create();
    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);

    const page = pdfDoc.addPage();
    const { width, height } = page.getSize();
    const fontSize = 30;
    page.drawText('Creating PDFs in JavaScript is awesome!', {
      x: 50,
      y: height - 4 * fontSize,
      size: fontSize,
      font: timesRomanFont,
      color: rgb(0, 0.53, 0.71),
    });

    const pdfBytes = await pdfDoc.saveAsBase64();
    return pdfBytes;
  }
async modifyPdf(url, existinUrl) {
    console.log(existinUrl,'existinUrl');

  try {
    const newPdfBytes = await fetch(url).then((res) => res.arrayBuffer());
    const existingPdfBytes = await fetch(existinUrl).then((res) =>
    res.arrayBuffer()
  );

  const pdfDoc = await PDFDocument.load(newPdfBytes);
  const pdfDoc2 = await PDFDocument.load(existingPdfBytes);
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const pages = pdfDoc2.getPages();

  pages.forEach(async (page, index) => {
    let page1 = await pdfDoc.copyPages(pdfDoc2, [index]);
    pdfDoc.addPage(page1[0]);
  });
  const pdf = await pdfDoc.saveAsBase64({ dataUri: true });
  return pdf;

  } catch (error) {
    console.log(error);
 return false;

  }

  }
  async modifyPdf222(url, existinUrl) {
    console.log(existinUrl,'existinUrl');

  try {
    const newPdfBytes = await fetch(url).then((res) => res.arrayBuffer());
    const existingPdfBytes = await fetch(existinUrl).then((res) =>
    res.arrayBuffer()
  );

  const pdfDoc = await PDFDocument.load(newPdfBytes);
  const pdfDoc2 = await PDFDocument.load(existingPdfBytes);
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const pages = pdfDoc2.getPages();

  pages.forEach(async (page, index) => {
    let page1 = await pdfDoc.copyPages(pdfDoc2, [index]);
    pdfDoc.addPage(page1[0]);
  });
  const pdf = await pdfDoc.saveAsBase64({ dataUri: true });
  return pdf;

  } catch (error) {
    console.log(error);
 return false;

  }

  }
  async   modifySinglePdf(url: string) {
    try {
      console.log(url, 'URL being used');

      // Fetch the new PDF file using the provided URL
      const newPdfBytes = await fetch(url).then((res) => res.arrayBuffer());

      // Load both PDFs into PDFDocument instances
      const pdfDoc = await PDFDocument.load(newPdfBytes);

      // Embed font to use for modifications
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

      // Save the modified PDF as a base64 encoded data URI
      const pdf = await pdfDoc.saveAsBase64({ dataUri: true });
      return pdf;

    } catch (error) {
      console.error('Error modifying PDF:', error);
      return false;
    }
  }

  private postGetFactura (url){
    const URL =  url;
    const options = {
      headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Access-Control-Allow-Origin': '*'
      }
    };
   console.log('URL post lineas: ', URL);

    return this.http.post( URL, options );
  }

  syncostGetFacturaoPromise(url){

  return this.postGetFactura(url).toPromise();

  }


  cargar(pages, next, pdfDoc, pdfDoc2) {
    let pdf = null;
    pages.forEach(async (page, index) => {
      let page1 = await pdfDoc.copyPages(pdfDoc2, [index]);
      next++;
      pdfDoc.addPage(page1[0]);
      if (index == pages.length - 1) {
        const fontSize = 30;
        this.newURL = await pdfDoc.saveAsBase64();
      }
    });
  }

  async downloadBase64(base64String: string, fileName: string) {
    const binaryString = atob(base64String);
    const binaryLen = binaryString.length;
    const bytes = new Uint8Array(binaryLen);
    for (let i = 0; i < binaryLen; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  }


  async downloadBlob(url: string) {
    // Fetch the binary data from the URL
    const response = await fetch(url);
    const blob = await response.blob();

    // Create a URL for the blob data
    const blobUrl = URL.createObjectURL(blob);

    // Create a link element with the URL and click it to download the file
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = 'file.pdf';
    document.body.appendChild(link);
    link.click();

    // Clean up the URL object
    URL.revokeObjectURL(blobUrl);
  }


  async impresion(factura: any) {
    await this.alertasService.presentaLoading('Generando PDF...');

    let api = `https://islena.cr/${environment.prdMode ? 'produccion':'pruebas'}/apis/irp/api/get/factura/sofland?nombre=${factura.CLAVE_DE}&tipo=pdf`;
    let testApiContingencia = `https://islena.cr/${environment.prdMode ? 'produccion':'pruebas'}/apis/irp/api/generar/reporte/contingencia?factura=${factura.FACTURA}`;
    let newURL = null;

    try {
      // Try fetching the original factura PDF
      let uri = await this.modifySinglePdf(api);
      if (!uri) {
        throw new Error('');
      }

      newURL = uri;
    } catch (error) {
      try {
        // If original API fails, try fetching the contingency report
        let contingencyUri = await this.modifySinglePdf(testApiContingencia);
        if (!contingencyUri) {
          throw new Error('');
        }

        newURL = contingencyUri;
        this.alertasService.message(environment.appName, 'Factura no encontrada, se generó un informe de contingencia');
      } catch (contingencyError) {
        this.alertasService.message(environment.appName, 'Error al generar el informe de contingencia');

      }
    } finally {
      // Always dismiss loading spinner and proceed with download if available
      this.alertasService.loadingDissmiss();

      if (newURL) {
        return this.downloadBase64(
          this.dataUriToBase64(newURL),
          `${factura.FACTURA}.pdf`
        );
      }
    }
  }


  dataUriToBase64(dataUri: string): string {
    const base64String = dataUri.split(',')[1];
    return base64String;
  }

}
