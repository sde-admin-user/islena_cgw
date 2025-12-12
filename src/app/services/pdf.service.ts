import { Injectable } from '@angular/core';
import { Img, PdfMakeWrapper, Table } from 'pdfmake-wrapper';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { HttpClient } from '@angular/common/http';
import { ColonesPipe } from '../pipes/colones.pipe';
import { FileOpener } from '@ionic-native/file-opener/ngx';
import { Platform } from '@ionic/angular';
import { EstadosCuenta } from '../models/estadosCuenta';
import { environment } from 'src/environments/environment';
import { PdfLibService } from './pdf-lib.service';
import { AlertasService } from './alertas.service';

@Injectable({
  providedIn: 'root',
})
export class PdfService {
  constructor(
    public http: HttpClient,
    public fileOpener: FileOpener,
    public platform: Platform,
    public pdfLibService: PdfLibService,
    public alertasService: AlertasService
  ) {}

  getFormattedDate(date) {
    let year = date.getFullYear();
    let month = (1 + date.getMonth()).toString().padStart(2, '0');
    let day = date.getDate().toString().padStart(2, '0');
    return day + '/' + month + '/' + year;
  }

  generatePDF(linea: EstadosCuenta, gastos: any[]) {
    this.http
      .get('assets/islena.png', { responseType: 'blob' })
      .subscribe((res) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          var base64data = reader.result;
          this.rellenarpdf(base64data, linea, gastos);
        };
        reader.readAsDataURL(res);
      });
  }

  async rellenarpdf(image, linea: any, gastos: any[]) {
    const pdf = new PdfMakeWrapper();
    pdf.pageSize('A4');
    pdf.pageMargins([30, 40, 30, 40]);

    pdf.info({
      title: 'Estado de cuenta',
      author: 'autor',
      subject: 'Estado Cuenta',
    });

    let header = {
      layout: 'noBorders',
      table: {
        headerRows: 1,
        widths: [100, '*', 80],
        body: [
          [
            { image: image, width: 80 },
            [
              { text: environment.company, fontSize: 12, bold: true },
              { text: 'Reporte Estado De Cuenta', fontSize: 10 },
              { text: '' },
            ],
            { text: this.getFormattedDate(new Date()), fontSize: 10 },
          ],
          [{ text: '', margin: [0, 10, 0, 0] }, '', ''],
          [
            { text: 'Fecha Inicio Corte:', bold: true },
            this.getFormattedDate(new Date()),
            '',
          ],
          [
            { text: 'Fecha Fin Corte:', bold: true },
            this.getFormattedDate(new Date()),
            '',
          ],
          [{ text: 'Usuario:', bold: true }, linea.iD_USUARIO, ''],
          [{ text: 'Moneda:', bold: true }, 'Colones', ''],
          [
            { text: 'Monto:', bold: true },
            ColonesPipe.prototype.transform(linea.monto, 2, '.', ',', ''),
            '',
          ],
          [
            { text: 'Consumido:', bold: true },
            ColonesPipe.prototype.transform(linea.utilizado, 2, '.', ',', ''),
            '',
          ],
          [
            { text: 'Restante:', bold: true },
            ColonesPipe.prototype.transform(linea.restante, 2, '.', ',', ''),
            '',
          ],
          [
            {
              text: 'Desgloce Gastos',
              alignment: 'left',
              margin: [0, 15, 0, 10],
              bold: true,
            },
            '',
            '',
          ],
        ],
      },
    };

    let body = {
      layout: 'lightHorizontalLines',
      table: {
        headerRows: 1,
        widths: [90, 60, 80, 100, 70],
        body: [
          ['Factura', 'Fecha', 'Proveedor', 'Descripción', 'Monto'],
        ],
      },
    };

    let montos = {
      layout: 'noBorders',
      table: {
        headerRows: 1,
        widths: [90, 60, 80, 100, 70],
        body: [
          ['', '', '', '', ''],
          [
            '',
            '',
            '',
            'Total Gastos:',
            ColonesPipe.prototype.transform(linea.utilizado, 2, '.', ',', ''),
          ],
          [
            '',
            '',
            '',
            'Sobrantes:',
            ColonesPipe.prototype.transform(linea.restante, 2, '.', ',', ''),
          ],
        ],
      },
    };

    for (let a = 0; a < gastos.length; a++) {
      body.table.body.push([
        gastos[a].referencia || '',
        this.getFormattedDate(new Date(gastos[a].fecha)),
        gastos[a].proveedor || '',
        gastos[a].descripcion || '',
        ColonesPipe.prototype.transform(gastos[a].total, 2, '.', ',', ''),
      ]);
    }

    pdf.add([header, body, montos]);

    // Use the new mobile-compatible download method
    const base64data = await new Promise<string>((resolve) => {
      pdf.create().getDataUrl((base64URL) => {
        resolve(base64URL);
      });
    });

    this.downloadPdfMobileCompatible(base64data, 'estado_cuenta.pdf');
  }

  generatePDFIslena(funcionario: any, gastos: any[], adjuntos: any[]) {
    this.http
      .get('assets/islena.png', { responseType: 'blob' })
      .subscribe((res) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          var base64data = reader.result;
          this.rellenarPdfIslena(base64data, funcionario, gastos, adjuntos);
        };
        reader.readAsDataURL(res);
      });
  }

  async rellenarPdfIslena(image, funcionario: any, gastos: any[], adjuntos: any[]) {
    await this.alertasService.presentaLoading('Generando PDF...');

    const pdf = new PdfMakeWrapper();
    pdf.pageSize('A4');
    pdf.pageMargins([30, 40, 30, 40]);

    pdf.info({
      title: 'Distribuidora Isleña de Alimentos',
      author: 'Isleña',
      subject: 'Reporte de Gastos',
    });

    let headerSection = {
      layout: 'noBorders',
      table: {
        headerRows: 1,
        widths: [120, '*', 120],
        body: [
          [
            { image: image, width: 100, alignment: 'center' },
            {
              stack: [
                { text: 'DISTRIBUIDORA ISLEÑA DE ALIMENTOS S.A.', fontSize: 12, bold: true, alignment: 'center' },
                { text: 'TELS: 2293-0609 • FAX: 2293-3231', fontSize: 10, alignment: 'center' },
                { text: '500 NORTE DE FLORIDA BEBIDAS', fontSize: 10, alignment: 'center' },
                { text: 'BARREAL DE HEREDIA', fontSize: 10, alignment: 'center' },
              ],
              margin: [0, 10, 0, 0]
            },
            {
              stack: [
                {
                  text: `Fecha Presentación: ${this.getFormattedDate(new Date())}`,
                  fontSize: 9,
                  alignment: 'center',
                  margin: [5, 5, 5, 5]
                }
              ],
              fillColor: '#CCCCCC',
              margin: [0, 15, 0, 0]
            }
          ]
        ]
      }
    };

    let infoSection = {
      layout: 'noBorders',
      table: {
        headerRows: 1,
        widths: ['25%', '25%', '25%', '25%'],
        body: [
          [
            { text: 'Funcionario', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
            { text: funcionario.nombre, margin: [5, 3, 5, 3] },
            { text: 'Motivo', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
            { text: 'VIATICOS', margin: [5, 3, 5, 3] }
          ],
          [
            { text: 'N. Identificación', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
            { text: funcionario.identificacion, margin: [5, 3, 5, 3] },
            { text: 'Fecha Salida', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
            { text: funcionario.fechaSalida , margin: [5, 3, 5, 3] }
          ],
          [
            { text: '', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
            { text: '', margin: [5, 3, 5, 3] },
            { text: 'Fecha Llegada', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
            { text: funcionario.fechaLlegada, margin: [5, 3, 5, 3] }
          ]
        ]
      }
    };

    let gastosTable = {
      layout: {
        hLineWidth: function (i, node) {
          return (i === 0 || i === node.table.body.length) ? 1 : 0.5;
        },
        vLineWidth: function (i, node) {
          return 0.5;
        },
        hLineColor: function (i, node) {
          return '#CCCCCC';
        },
        vLineColor: function (i, node) {
          return '#CCCCCC';
        }
      },
      table: {
        headerRows: 1,
        widths: [80, 80, '*', 120, 80],
        body: [
          [
            { text: 'Fecha Consumo', bold: true, fillColor: '#999999', color: 'white', fontSize: 10, alignment: 'center', margin: [5, 8, 5, 8] },
            { text: 'Número Autorizado', bold: true, fillColor: '#999999', color: 'white', fontSize: 10, alignment: 'center', margin: [5, 8, 5, 8] },
            { text: 'Descripción', bold: true, fillColor: '#999999', color: 'white', fontSize: 10, alignment: 'center', margin: [5, 8, 5, 8] },
            { text: 'Proveedor', bold: true, fillColor: '#999999', color: 'white', fontSize: 10, alignment: 'center', margin: [5, 8, 5, 8] },
            { text: 'Total', bold: true, fillColor: '#999999', color: 'white', fontSize: 10, alignment: 'center', margin: [5, 8, 5, 8] }
          ]
        ]
      }
    };

    let totalGeneral = 0;
    for (let i = 0; i < gastos.length; i++) {
      const gasto = gastos[i];
      const fillColor = i % 2 === 0 ? '#F5F5F5' : '#FFFFFF';
      totalGeneral += gasto.total;

      gastosTable.table.body.push([
        {
          text: this.getFormattedDate(new Date(gasto.fecha)),
          fillColor: fillColor,
          fontSize: 9,
          alignment: 'center',
          margin: [5, 5, 5, 5]
        } as any,
        {
          text: gasto.comprobantE_PAGO || '',
          fillColor: fillColor,
          fontSize: 9,
          alignment: 'center',
          margin: [5, 5, 5, 5]
        } as any,
        {
          text: gasto.descripcion || '',
          fillColor: fillColor,
          fontSize: 9,
          alignment: 'left',
          margin: [5, 5, 5, 5]
        } as any,
        {
          text: gasto.proveedor || '',
          fillColor: fillColor,
          fontSize: 9,
          alignment: 'left',
          margin: [5, 5, 5, 5]
        } as any,
        {
          text: ColonesPipe.prototype.transform(gasto.total, 2, '.', ',', ''),
          fillColor: '#CCFF99',
          fontSize: 9,
          alignment: 'right',
          margin: [5, 5, 5, 5]
        } as any
      ]);
    }

    gastosTable.table.body.push([
      {
        text: 'Total General',
        bold: true,
        fillColor: '#666666',
        color: 'white',
        fontSize: 11,
        alignment: 'center',
        margin: [5, 8, 5, 8],
        colSpan: 4
      } as any,
      {},
      {},
      {},
      {
        text: ColonesPipe.prototype.transform(totalGeneral, 2, '.', ',', ''),
        bold: true,
        fillColor: '#666666',
        color: 'white',
        fontSize: 11,
        alignment: 'right',
        margin: [5, 8, 5, 8]
      } as any
    ]);

    let footerSection = {
      layout: 'noBorders',
      table: {
        headerRows: 1,
        widths: ['*'],
        body: [
          [{ text: 'Valor en letras: _________', fontSize: 10, margin: [0, 20, 0, 10] }],
          [
            {
              table: {
                headerRows: 1,
                widths: ['*', '*'],
                body: [
                  [
                    {
                      stack: [
                        { text: 'Declaro bajo juramento que lo arriba expuesto es una relación correcta', fontSize: 9, margin: [5, 5, 5, 2] },
                        { text: 'de los gastos incurridos en asuntos oficiales', fontSize: 9, margin: [5, 2, 5, 5] }
                      ],
                      border: [true, true, true, true]
                    },
                    {
                      stack: [
                        { text: 'Revisada y Autorizada por:', fontSize: 9, alignment: 'center', margin: [5, 5, 5, 2] },
                        { text: 'Supervisor', fontSize: 9, alignment: 'center', margin: [5, 2, 5, 5] }
                      ],
                      border: [true, true, true, true]
                    }
                  ]
                ]
              },
              layout: {
                hLineWidth: function (i, node) {
                  return 1;
                },
                vLineWidth: function (i, node) {
                  return 1;
                }
              }
            }
          ],
          [{ text: '', margin: [0, 30, 0, 0] }],
          [
            {
              table: {
                headerRows: 1,
                widths: ['*', '*'],
                body: [
                  [
                    {
                      stack: [
                        { text: funcionario.nombre, fontSize: 10, alignment: 'center', margin: [5, 30, 5, 5] },
                        { text: 'Firma del Funcionario', fontSize: 9, alignment: 'center', margin: [5, 5, 5, 5] }
                      ]
                    },
                    {
                      stack: [
                        { text: '', fontSize: 10, alignment: 'center', margin: [5, 30, 5, 5] },
                        { text: 'VºBº Departamento Financiero', fontSize: 9, alignment: 'center', margin: [5, 5, 5, 5] }
                      ]
                    }
                  ]
                ]
              },
              layout: 'noBorders'
            }
          ]
        ]
      }
    };

    pdf.add([
      headerSection,
      { text: '', margin: [0, 15, 0, 0] },
      infoSection,
      { text: '', margin: [0, 15, 0, 0] },
      gastosTable,
      footerSection
    ]);

    try {
      const base64data = await new Promise<string>((resolve) => {
        pdf.create().getDataUrl((base64URL) => {
          resolve(base64URL);
        });
      });

      console.log('base64URL generated');
      let finalPdfData = base64data;

      if (adjuntos && adjuntos.length > 0) {
        for (let a = 0; a < adjuntos.length; a++) {
          try {
            let rawUrl = environment.companyDomainApi + '/ver/archivo/' + 'CGW/Adjuntos/' + adjuntos[a].etiqueta;
            console.log('Processing attachment:', rawUrl);

            const isImage = this.isImageFile(adjuntos[a].etiqueta);
            const isPdf = this.isPdfFile(adjuntos[a].etiqueta);

            if (isImage || isPdf) {
              console.log(`Attachment is ${isImage ? 'image' : 'PDF'}, processing...`);

              const modifiedPdfResult = await this.pdfLibService.modifyPdfWithAttachment(
                finalPdfData,
                rawUrl,
                isImage ? 'image' : 'pdf'
              );

              if (modifiedPdfResult === false) {
                console.warn('Failed to modify PDF with attachment, continuing without it');
                continue;
              }

              finalPdfData = modifiedPdfResult as string;
              console.log('Attachment processed successfully');
            } else {
              console.warn('Attachment is not a supported format (only PDF and images supported):', adjuntos[a].etiqueta);
            }
          } catch (attachmentError) {
            console.warn('Error processing attachment, continuing without it:', attachmentError);
            continue;
          }
        }
      }

      this.downloadPdfMobileCompatible(finalPdfData, 'reporte_gastos_islena.pdf');

    } catch (error) {
      console.error('Error generating PDF:', error);
      this.alertasService.message(environment.appName, 'Error al generar el PDF con adjuntos');

      try {
        const fallbackPdf = await this.generateBasicPdf(pdf);
        this.downloadPdfMobileCompatible(fallbackPdf, 'reporte_gastos_islena.pdf');
      } catch (fallbackError) {
        console.error('Error generating fallback PDF:', fallbackError);
        this.alertasService.message(environment.appName, 'Error al generar el PDF básico');
      }
    } finally {
      this.alertasService.loadingDissmiss();
    }
  }

  // File type detection methods
  private isImageFile(filename: string): boolean {
    if (!filename) return false;
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.tiff'];
    const lowerFilename = filename.toLowerCase();
    return imageExtensions.some(ext => lowerFilename.endsWith(ext));
  }

  private isPdfFile(filename: string): boolean {
    if (!filename) return false;
    const lowerFilename = filename.toLowerCase();
    return lowerFilename.endsWith('.pdf');
  }

  // Universal download method that works on both mobile and web
  private downloadPdfMobileCompatible(base64Data: string, fileName: string): void {
    try {
      // For mobile devices (Cordova/Capacitor)
      if (this.platform.is('cordova') || this.platform.is('capacitor')) {
        this.saveMobilePdf(base64Data, fileName);
      } else {
        // For web browsers (including mobile web)
        this.downloadPdfWeb(base64Data, fileName);
      }
    } catch (error) {
      console.error('Error in download method:', error);
      // Fallback to basic download
      this.downloadPdfWeb(base64Data, fileName);
    }
  }

  // Download for web browsers (works on mobile web too)
  private downloadPdfWeb(base64Data: string, fileName: string): void {
    try {
      const byteString = atob(this.dataUriToBase64(base64Data));
      const arrayBuffer = new ArrayBuffer(byteString.length);
      const uint8Array = new Uint8Array(arrayBuffer);

      for (let i = 0; i < byteString.length; i++) {
        uint8Array[i] = byteString.charCodeAt(i);
      }

      const blob = new Blob([uint8Array], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.style.display = 'none';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up URL after download
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

    } catch (error) {
      console.error('Error in web download:', error);
      // Last resort - open in new tab
      window.open(base64Data, '_blank');
    }
  }

  // Save for native mobile apps
  private async saveMobilePdf(base64Data: string, fileName: string): Promise<void> {
    try {
      const base64Content = this.dataUriToBase64(base64Data);
      const path = `documents/${fileName}`;

      const result = await Filesystem.writeFile({
        path: path,
        data: base64Content,
        directory: Directory.Documents,
        recursive: true
      });

      // Open the file with the device's default PDF viewer
      await this.fileOpener.open(result.uri, 'application/pdf');

    } catch (error) {
      console.error('Error saving mobile PDF:', error);
      // Fallback to web method
      this.downloadPdfWeb(base64Data, fileName);
    }
  }

  // Helper method to extract base64 from data URI
  private dataUriToBase64(dataUri: string): string {
    return dataUri.split(',')[1];
  }

  // Helper method for generating basic PDF without attachments
  private async generateBasicPdf(pdf: PdfMakeWrapper): Promise<string> {
    return new Promise((resolve, reject) => {
      pdf.create().getDataUrl((base64URL) => {
        if (base64URL) {
          resolve(base64URL);
        } else {
          reject('Failed to generate basic PDF');
        }
      });
    });
  }

  // Legacy save method (kept for compatibility)
  async save(base64URL) {
    let path = `pdf/reporte_${Date.now()}.pdf`;
    const saveFile = await Filesystem.writeFile({
      path,
      data: this.dataUriToBase64(base64URL),
      directory: Directory.Documents,
      recursive: true,
    });

    this.fileOpener.open(saveFile.uri, 'application/pdf');
  }

      async generateGeneralExpenseReport(logoUrl: string, expenseData: any) {
      const pdf = new PdfMakeWrapper();

      pdf.pageMargins([20, 20, 20, 20]);
      pdf.defaultStyle({
        fontSize: 10,
      });

      // Header
      const header = await new Table([
        [
          await new Img(logoUrl).width(50).build(),
          {
            text: 'GRUPO CORIS\nLIQUIDACION DE ANTICIPOS',
            alignment: 'center',
            bold: true,
          },
          {
            text: "Costa Rica's Craft Brewing CO.",
            alignment: 'right',
          },
        ],
      ])
        .widths(['25%', '50%', '25%'])
        .layout('noBorders').end;

      // Info section
      const info = new Table([
        [
          'ANTICIPO:',
          expenseData.anticipo,
          'COMPANIA:',
          `${expenseData.compania}`,
        ],
        [
          'NÚMERO DE PERSONAS:',
          expenseData.numeroPersonas,
          'FECHAS',
          `DEL: ${expenseData.fechaInicio} / ${expenseData.fechaFin}`,
        ],
        ['', '', '', ``],
        ['', '', '', ``],
        ['', '', '', ``],
        ['', '', '', ``],
      ])
        .widths(['25%', '25%', '25%', '25%'])
        .layout('noBorders').end;

      // Expense table
      const expenseTable = new Table([
        [
          'C. COSTO',
          'CUENTA CONTABLE',
          'DESCRIPCION',
          'ANTES DEL IVA',
          'IVA',
          'MONTO TOTAL ¢',
        ],
        ...expenseData.gastos.map((gasto) => [
          gasto.cCosto,
          gasto.cuentaContable,
          gasto.descripcion,
          { text: '¢ ' + gasto.montoSinIva.toFixed(2), alignment: 'right' },
          { text: '¢ ' + gasto.iva.toFixed(2), alignment: 'right' },
          { text: '¢ ' + gasto.montoTotal.toFixed(2), alignment: 'right' },
        ]),
        [
          { text: 'TOTAL A LIQUIDAR', colSpan: 5, alignment: 'right' },
          '',
          '',
          '',
          '',
          {
            text: '¢ ' + expenseData.totalLiquidar.toFixed(2),
            alignment: 'right',
          },
        ],
      ]).widths(['10%', '15%', '25%', '15%', '15%', '20%']).end;

      // Summary
      const summary = new Table([
        [''],
        [''],
        [''],
        [''],
        ['RESUMEN DE LIQUIDACIÓN'],
        [`TOTAL A LIQUIDAR ¢ ${expenseData.totalLiquidar.toFixed(2)}`],
        [`MONTO DEL ANTICIPO: ¢ ${expenseData.montoAnticipo.toFixed(2)}`],
        [
          `${
            expenseData.saldoFavor ? 'Monto A Depositar' : 'Monto A Depositar '
          }: ¢ ${Math.abs(expenseData.saldoFavor).toFixed(2)}`,
        ],
      ]).layout('noBorders').end;

      // Signatures
      const signatures = new Table([
        ['ELABORADO POR:', 'REVISADO POR:', 'AUTORIZADO POR:'],
        [
          expenseData.elaboradoPor,
          expenseData.revisadoPor,
          expenseData.autorizadoPor,
        ],
      ])
        .widths(['33%', '33%', '33%'])
        .layout('noBorders').end;

      pdf.add([header, info, expenseTable, summary, signatures]);

      return pdf;
    }

      async generateExpenseReport(logoUrl: string, expenseData: any) {
    const pdf = new PdfMakeWrapper();

    pdf.pageMargins([20, 20, 20, 20]);
    pdf.defaultStyle({
      fontSize: 10,
    });

    // Header
    const header = await new Table([
      [
        await new Img(logoUrl).width(50).build(),
        {
          text: 'GRUPO CORIS\nLIQUIDACION DE ANTICIPO DE GASTOS DE VIAJE',
          alignment: 'center',
          bold: true,
        },
        {
          text: "Costa Rica's Craft Brewing CO.",
          alignment: 'right',
        },
      ],
    ])
      .widths(['25%', '50%', '25%'])
      .layout('noBorders').end;

    // Info section
    const info = new Table([
      [
        'ANTICIPO:',
        expenseData.anticipo,
        'COMPANIA:',
        `${expenseData.compania}`,
      ],
      [
        'ZONAS VISITADAS:',
        expenseData.zonasVisitadas,
        'FECHAS',
        `DEL: ${expenseData.fechaInicio}`,
      ],
      [
        'NOMBRE COMPLETO\nDEL AGENTE:',
        expenseData.nombreAgente,
        '',
        `AL: ${expenseData.fechaFin}`,
      ],
      ['', '', '', ``],
      ['', '', '', ``],
      ['', '', '', ``],
      ['', '', '', ``],
    ])
      .widths(['25%', '25%', '25%', '25%'])
      .layout('noBorders').end;

    // Expense table
    const expenseTable = new Table([
      [
        'C. COSTO',
        'CUENTA CONTABLE',
        'DESCRIPCION',
        'ANTES DEL IVA',
        'IVA',
        'MONTO TOTAL ¢',
      ],
      ...expenseData.gastos.map((gasto) => [
        gasto.cCosto,
        gasto.cuentaContable,
        gasto.descripcion,
        { text: '¢ ' + gasto.montoSinIva.toFixed(2), alignment: 'right' },
        { text: '¢ ' + gasto.iva.toFixed(2), alignment: 'right' },
        { text: '¢ ' + gasto.montoTotal.toFixed(2), alignment: 'right' },
      ]),
      [
        { text: 'TOTAL A LIQUIDAR', colSpan: 5, alignment: 'right' },
        '',
        '',
        '',
        '',
        {
          text: '¢ ' + expenseData.totalLiquidar.toFixed(2),
          alignment: 'right',
        },
      ],
    ]).widths(['10%', '15%', '25%', '15%', '15%', '20%']).end;

    // Summary
    const summary = new Table([
      [''],
      [''],
      [''],
      [''],
      ['RESUMEN DE LIQUIDACIÓN'],
      [`TOTAL A LIQUIDAR ¢ ${expenseData.totalLiquidar.toFixed(2)}`],
      [`MONTO DEL ANTICIPO: ¢ ${expenseData.montoAnticipo.toFixed(2)}`],
      [
        `${
          expenseData.saldoFavor
            ? 'A Usted se le debe Reintegrar'
            : 'Usted debe Depositar '
        }: ¢ ${Math.abs(expenseData.saldoFavor).toFixed(2)}`,
      ],
    ]).layout('noBorders').end;

    // Signatures
    const signatures = new Table([
      ['ELABORADO POR:', 'REVISADO POR:', 'AUTORIZADO POR:'],
      [
        expenseData.elaboradoPor,
        expenseData.revisadoPor,
        expenseData.autorizadoPor,
      ],
    ])
      .widths(['33%', '33%', '33%'])
      .layout('noBorders').end;

    pdf.add([header, info, expenseTable, summary, signatures]);

    return pdf;
  }
}
