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
//import * as pdfFonts from 'pdfmake/build/vfs_fonts';

@Injectable({
  providedIn: 'root',
})
export class PdfService {
  constructor(
    public http: HttpClient,
    public fileOpener: FileOpener,
    public platform: Platform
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

  async rellenarpdf(image, linea: EstadosCuenta, gastos: any[]) {
    const pdf = new PdfMakeWrapper();
    pdf.pageMargins(20);

    pdf.info({
      title: 'Estdo de cuenta',
      author: 'autor',
      subject: 'Estado Cuenta',
    });

    let data = [];

    let header = {
      layout: 'noBorders', // optional
      table: {
        headerRows: 1,
        widths: ['*', 'auto', 100, '*'],
        body: [
          [
            { image: image, width: 100 },
            [
              { text: 'Empresa xxxxx' },
              { text: 'Reporte Estado De  Cuenta' },
              { text: '' },
            ],
            '',
            this.getFormattedDate(new Date()),
          ],
          [{ text: '', margin: [10, 10, 10, 10] }, '', '', ''],
          [
            { text: 'Fecha Inicio Corte:', bold: true },
            this.getFormattedDate(new Date()),
            '',
            '',
          ],
          [
            { text: 'Fecha Fin Corte:', bold: true },
            this.getFormattedDate(new Date()),
            '',
            '',
          ],
          [{ text: 'Usuario:', bold: true }, linea.iD_USUARIO, '', ''],
          [{ text: 'Moneda', bold: true }, '' + '', '', ''],
          [
            { text: 'Monto:', bold: true },
            ColonesPipe.prototype.transform(linea.monto, 2, '.', ',', ''),
            '',
            '',
          ],
          [
            { text: 'Consumido:', bold: true },
            ColonesPipe.prototype.transform(linea.utilizado, 2, '.', ',', ''),
            '',
            '',
          ],
          [
            { text: 'Restante:', bold: true },
            ColonesPipe.prototype.transform(linea.restante, 2, '.', ',', ''),
            '',
            '',
          ],

          [
            {
              text: 'Desgloce Gastos',
              alignment: 'left',
              margin: [0, 10, 0, 10],
              bold: true,
            },
            '',
            '',
            '',
          ],
        ],
      },
    };

    let body = {
      layout: 'lightHorizontalLines', // optional
      table: {
        headerRows: 1,
        widths: ['*', 'auto', '*', '*', '*'],
        body: [['Factura', 'Fecha', 'Proveedor', 'Descripción', 'Monto']],
      },
    };
    let montos = {
      layout: 'noBorders', // optional
      table: {
        headerRows: 1,
        widths: ['*', 'auto', '*', '*', '*'],
        body: [
          ['', '', '', '', ''],
          [{ text: 'Total Gastos: ', bold: true }, '', '', '', ''],
          [
            {
              text: ColonesPipe.prototype.transform(
                linea.utilizado,
                2,
                '.',
                ',',
                ''
              ),
            },
            '',
            '',
            '',
            '',
          ],
          [{ text: 'Sobrantes: ', bold: true }, '', '', '', ''],
          [
            {
              text: ColonesPipe.prototype.transform(
                linea.restante,
                2,
                '.',
                ',',
                ''
              ),
            },
            '',
            '',
            '',
            '',
          ],
        ],
      },
    };

    for (let a = 0; a < gastos.length; a++) {
      body.table.body.push([
        gastos[a].referencia,
        this.getFormattedDate(new Date(gastos[a].fecha)),
        gastos[a].proveedor,
        gastos[a].descripcion,
        ColonesPipe.prototype.transform(gastos[a].monto, 2, '.', ',', ''),
      ]);
      if (a == gastos.length - 1) {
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
        //  pdf.create().download('estado cuenta');
      }
    }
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
}
