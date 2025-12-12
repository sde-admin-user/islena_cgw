import { Injectable } from '@angular/core';
import { PdfMakeWrapper } from 'pdfmake-wrapper';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { HttpClient } from '@angular/common/http';
import { ColonesPipe } from '../pipes/colones.pipe';
import { FileOpener } from '@ionic-native/file-opener/ngx';
import { Platform } from '@ionic/angular';
import { EstadosCuenta } from '../models/estadosCuenta';
// npm i pdfmake-wrapper --save --dev
// npm i pdfmake --save --dev
// npm i @ionic-native/file-opener --save --dev
// npm i cordova-plugin-file-opener2 --save --dev
// npm install @awesome-cordova-plugins/file-opener --save --dev
interface productsToAdd {
  id: number;
  total: number;
  units: number;
  subTotal: number;
  tax: number;
  taxPercentage: number;
  product: any;
}
import { Txt, Table, Img } from 'pdfmake-wrapper';
import { environment } from 'src/environments/environment';
import { AlertasService } from './alertas.service';
import { PdfLibService } from './pdf-lib.service';
//import * as pdfFonts from 'pdfmake/build/vfs_fonts';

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
          console.log(base64data);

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
          ['Factura', 'Fecha', 'Proveedor', 'Descripción', 'Monto'], // Simple string headers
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

    // Add expense rows - keeping it simple with strings
    for (let a = 0; a < gastos.length; a++) {
      body.table.body.push([
        gastos[a].referencia || '',
        this.getFormattedDate(new Date(gastos[a].fecha)),
        gastos[a].proveedor || '',
        gastos[a].descripcion || '',
        ColonesPipe.prototype.transform(gastos[a].total, 2, '.', ',', ''),
      ]);
    }

    // Add all content and generate PDF
    pdf.add([header, body, montos]);

    if (!this.platform.is('mobileweb')) {
      pdf.create().download('estado cuenta');
      pdf.create().getBase64((base64URL) => {
        console.log('base64URL', base64URL);
        return this.save(base64URL);
      });
    } else {
      pdf.create().download('estado cuenta');
    }
  }
  generatePDFIslena(funcionario: any, gastos: any[], adjuntos: any[]) {
    this.http
      .get('assets/islena.png', { responseType: 'blob' })
      .subscribe((res) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          var base64data = reader.result;
          console.log(base64data);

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

  // Header con logo y información de empresa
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

  // Información del funcionario en dos columnas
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

  // Tabla de gastos actualizada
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
      widths: [80, '*', 120, 80],
      body: [
        [
          { text: 'Fecha Consumo', bold: true, fillColor: '#999999', color: 'white', fontSize: 10, alignment: 'center', margin: [5, 8, 5, 8] },
          { text: 'Descripción', bold: true, fillColor: '#999999', color: 'white', fontSize: 10, alignment: 'center', margin: [5, 8, 5, 8] },
          { text: 'Proveedor', bold: true, fillColor: '#999999', color: 'white', fontSize: 10, alignment: 'center', margin: [5, 8, 5, 8] },
          { text: 'Total', bold: true, fillColor: '#999999', color: 'white', fontSize: 10, alignment: 'center', margin: [5, 8, 5, 8] }
        ]
      ]
    }
  };

  // Agregar filas de gastos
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
        text: "Comprobante" + gasto.comprobantE_PAGO + "-"+ gasto.descripcion    || '',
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

  // Fila de total general
  gastosTable.table.body.push([
    {
      text: 'Total General',
      bold: true,
      fillColor: '#666666',
      color: 'white',
      fontSize: 11,
      alignment: 'center',
      margin: [5, 8, 5, 8],
      colSpan: 3
    } as any,
    {},  // Celda vacía por colSpan
    {},  // Celda vacía por colSpan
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

  // Sección de declaración y firmas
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

  // Agregar todas las secciones al PDF
  pdf.add([
    headerSection,
    { text: '', margin: [0, 15, 0, 0] },
    infoSection,
    { text: '', margin: [0, 15, 0, 0] },
    gastosTable,
    footerSection
  ]);

  try {
    // Generate base64 PDF first
    const base64data = await new Promise<string>((resolve) => {
      pdf.create().getDataUrl((base64URL) => {
        resolve(base64URL);
      });
    });

    console.log('base64URL generated');

    let finalPdfData = base64data;

    // Process each attachment and modify PDF if there are attachments
    if (adjuntos && adjuntos.length > 0) {
      for (let a = 0; a < adjuntos.length; a++) {
        let rawUrl = environment.companyDomainApi + '/ver/archivo/' + 'CGW/Adjuntos/' + adjuntos[a].etiqueta;
        console.log('Processing attachment:', rawUrl);

        const modifiedPdfResult = await this.pdfLibService.modifyPdf(finalPdfData, rawUrl);

        // Check if modifyPdf returned false (error case)
        if (modifiedPdfResult === false) {
          console.warn('Failed to modify PDF with attachment, continuing without it');
          continue;
        }

        // If it returned a string, use it
        finalPdfData = modifiedPdfResult as string;
      }
    }

    // Download the final PDF
    this.pdfLibService.downloadBase64(
      this.dataUriToBase64(finalPdfData),
      `${'reporte_gastos_islena'}.pdf`
    );

  } catch (error) {
    console.error('Error generating PDF:', error);
    this.alertasService.message(environment.appName, 'Error al generar el PDF con adjuntos');

    // Fallback: generate basic PDF without attachments
    try {
      const fallbackPdf = await this.generateBasicPdf(pdf);
      this.pdfLibService.downloadBase64(
        this.dataUriToBase64(fallbackPdf),
        `${'reporte_gastos_islena'}.pdf`
      );
    } catch (fallbackError) {
      console.error('Error generating fallback PDF:', fallbackError);
      this.alertasService.message(environment.appName, 'Error al generar el PDF básico');
    }
  } finally {
    // Always dismiss loading spinner
    this.alertasService.loadingDissmiss();
  }
}

// Helper function to extract base64 from data URI
dataUriToBase64(dataUri: string): string {
  return dataUri.split(',')[1];
}



// Helper method for generating basic PDF without attachments
private async generateBasicPdf(pdf: PdfMakeWrapper): Promise<string> {
  return new Promise((resolve, reject) => {
    pdf.create().getBase64((base64URL) => {
      if (base64URL) {
        resolve(base64URL);
      } else {
        reject('Failed to generate basic PDF');
      }
    });
  });
}
  async save(base64URL) {
    let path = `pdf/reporte_${Date.now()}.pdf`;
    const saveFile = await Filesystem.writeFile({
      path,
      data: base64URL,
      directory: Directory.Documents,
      recursive: true,
    });

    this.fileOpener.open(saveFile.uri, 'application/pdf');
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

  async generateExpenseReport2(logoUrl: string, expenseData: any) {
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
