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


  // dataUriToBase64(dataUri: string): string {
  //   const base64String = dataUri.split(',')[1];
  //   return base64String;
  // }

  // In your pdf-lib.service.ts, add this method:

async modifyPdfWithAttachment(base64Pdf: string, attachmentUrl: string, attachmentType: 'pdf' | 'image'): Promise<string | false> {
  try {
    // Load the existing PDF
    const pdfDoc = await PDFDocument.load(this.dataUriToBase64(base64Pdf));

    // Fetch the attachment
    const response = await fetch(attachmentUrl);
    if (!response.ok) {
      console.error('Failed to fetch attachment:', response.status);
      return false;
    }

    const attachmentArrayBuffer = await response.arrayBuffer();

    if (attachmentType === 'pdf') {
      // For PDF attachments, embed as another PDF
      const attachmentPdf = await PDFDocument.load(attachmentArrayBuffer);
      const attachmentPages = await pdfDoc.copyPages(attachmentPdf, attachmentPdf.getPageIndices());

      // Add each page from the attachment PDF
      for (const page of attachmentPages) {
        pdfDoc.addPage(page);
      }
    } else if (attachmentType === 'image') {
      // For image attachments, embed as images on new pages
      let image;
      const uint8Array = new Uint8Array(attachmentArrayBuffer);

      // Detect image type and embed accordingly
      if (attachmentUrl.toLowerCase().endsWith('.png')) {
        image = await pdfDoc.embedPng(uint8Array);
      } else if (attachmentUrl.toLowerCase().endsWith('.jpg') || attachmentUrl.toLowerCase().endsWith('.jpeg')) {
        image = await pdfDoc.embedJpg(uint8Array);
      } else {
        // Try to embed as PNG for other image types
        image = await pdfDoc.embedPng(uint8Array);
      }

      // Create a new page for the image
      const page = pdfDoc.addPage();
      const { width, height } = page.getSize();

      // Scale image to fit page while maintaining aspect ratio
      const imageDims = image.scaleToFit(width - 100, height - 100);

      // Center the image on the page
      page.drawImage(image, {
        x: (width - imageDims.width) / 2,
        y: (height - imageDims.height) / 2,
        width: imageDims.width,
        height: imageDims.height,
      });

      // Add a label for the image
      page.drawText(`Adjunto: ${attachmentUrl.split('/').pop()}`, {
        x: 50,
        y: height - 50,
        size: 12,
      });
    }

    // Save the modified PDF
    const pdfBytes = await pdfDoc.save();
    const pdfBase64 = this.arrayBufferToBase64(pdfBytes);

    return `data:application/pdf;base64,${pdfBase64}`;
  } catch (error) {
    console.error('Error modifying PDF with attachment:', error);
    return false;
  }
}

// Helper methods for base64 conversion
private dataUriToBase64(dataUri: string): string {
  return dataUri.split(',')[1];
}

private arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

}
