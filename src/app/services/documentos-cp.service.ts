import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { UsuariosService } from './usuarios.service';
import { v4 as uuidv4 } from 'uuid';
@Injectable({
  providedIn: 'root',
})
export class DocumentosCpService {

  constructor(
    private http: HttpClient,
    public usuariosService: UsuariosService
  ) {}

  calculaImpuestoTarifa(impuesto: number) {
    impuesto = impuesto / 100;
    if (impuesto == 0) {
      return "0101";
    } else if (impuesto == 0.01) {
      return "0102";
    } else if (impuesto == 0.02) {
      return "0103";
    } else if (impuesto == 0.04) {
      return "0104";
    } else if (impuesto == 0.13) {
      return "0108";
    }
  }
    impuestoTarifa(codigo: string) {

    if (codigo == '0101') {
      return 0;
    } else if (codigo ==  "0102") {
      return 1;
    } else if (codigo == "0103") {
      return 2;
    } else if (codigo == "0104") {
      return 4;
    } else if (codigo ==  "0108") {
      return 13;
    }
  }
  crearDocumentoCP(gasto, proveedor, tipoCambioCompra,subtipo) {
    console.log('gasto', gasto);
    console.log('proveedor', proveedor);
    console.log('tipoCambioCompra', tipoCambioCompra);
    const codigoImpuesto = (proveedor.tipO_IMPUESTO+proveedor.tipO_TARIFA);
    const porcentajeImpuesto = this.impuestoTarifa(codigoImpuesto);
    return {
        CreatedBy: this.usuariosService.usuario.usuario,
        UpdatedBy: this.usuariosService.usuario.usuario,
        DEPENDIENTE_GP: 'N',
        PARTICIPA_IETU: 'N',
        GENERA_DOC_FE: 'N',
        GENE_DOC_DETRAC: 'N',
        PROCESO_SEMT: 'N',
        PROVEEDOR: proveedor.codigO_PROVEEDOR, // Ensure correct key
        DOCUMENTO: gasto.referencia, // Factura reference
        TIPO: 'FAC', // Type of document
        EMBARQUE_APROBADO: 'N',
        TIPO_CAMB_LIQ_LOC: null,
        TIPO_CAMB_LIQ_DOL: null,
        FECHA_DOCUMENTO: new Date(gasto.fecha).toISOString(), // Fecha factura
        FECHA:  new Date(gasto.fecha).toISOString(),
        TIPO_PRORRATEO: null,
        ETIQUETA: null,
        TIPO_EMBARQUE: 'N',
        CLASE_DOCUMENTO: 'A', // Max length 1, validated
        APLICACION: `Factura de ${gasto.descripcion}`,
        MONTO: Number(gasto.total) || 0,
        SALDO: Number(gasto.total) || 0,
        MONTO_LOCAL: Number(gasto.total) || 0,
        SALDO_LOCAL: Number(gasto.total) || 0,
        MONTO_DOLAR: Number(gasto.total / tipoCambioCompra),
        SALDO_DOLAR: Number(gasto.total / tipoCambioCompra),
        TIPO_CAMBIO_MONEDA: 1,
        TIPO_CAMBIO_DOLAR:tipoCambioCompra,
        FECHA_ULT_CREDITO:  new Date(gasto.fecha).toISOString(),
        CHEQUE_IMPRESO: 'N',
        APROBADO: 'N',
        SELECCIONADO: 'N',
        CONGELADO: 'N',
        MONTO_PROV: Number(gasto.total) || 0,
        SALDO_PROV: Number(proveedor.saldO_LOCAL) || 0, // Ensure correct property
        TIPO_CAMBIO_PROV: tipoCambioCompra,
        SUBTOTAL: Number(gasto.monto) || 0,
        DESCUENTO: 0.0,
        IMPUESTO1: Number(gasto.montoiva) || 0, // Ensure it's a number
        IMPUESTO2: 0.0,
        RUBRO1: 0.0,
        RUBRO2: 0.0,
        FECHA_ULT_MOD: new Date(gasto.fecha).toISOString(),
        MONTO_RETENCION: 0.0,
        SALDO_RETENCION: 0.0,
        DEPENDIENTE: 'N',
        ASIENTO: null,
        ASIENTO_PENDIENTE: 'S',
        NOTAS: `Factura de ${gasto.descripcion}`,
        TIPO_CAMB_ACT_LOC: 1,
        TIPO_CAMB_ACT_DOL: tipoCambioCompra,
        TIPO_CAMB_ACT_PROV:tipoCambioCompra,
        DOCUMENTO_EMBARQUE: 'N',
        FECHA_REVISION: null,
        LIQUIDAC_COMPRA: null,
        USUARIO_ULT_MOD: this.usuariosService.usuario.usuario,
        CONDICION_PAGO: 0,
        MONEDA: gasto.moneda === 'D' ? 'USD' : 'CRC',
        CHEQUE_CUENTA: null,
        CONTRARECIBO: null,
        SUBTIPO: subtipo,
        FECHA_VENCE: gasto.fecha,
        FECHA_ANUL: null,
        AUD_USUARIO_ANUL: null,
        AUD_FECHA_ANUL: null,
        USUARIO_APROBACION: this.usuariosService.usuario.usuario,
        FECHA_APROBACION:  new Date(gasto.fecha).toISOString(),
        MONTO_PAGO: null,
        USUARIO: this.usuariosService.usuario.usuario,
        CUENTA_BANCO: null,
        TIPO_CAMBIO: null,
        ANULADO: 'N',
        CODIGO_IMPUESTO: codigoImpuesto|| null,
        PAIS: 'CRI',
        DIVISION_GEOGRAFICA1: proveedor.divisioN_GEOGRAFICA1 || null,
        DIVISION_GEOGRAFICA2: proveedor.divisioN_GEOGRAFICA2 || null,
        BASE_IMPUESTO1: Number(gasto.impuesto) || 0,
        BASE_IMPUESTO2: null,
        FECHA_PROYECTADA:  new Date(gasto.fecha).toISOString(),
        TIPO_ASIENTO: 'CP',
        PAQUETE: 'CP',
        DOCUMENTO_FISCAL: gasto.referencia,
        ESTADO_ENVIO: null,
        CONCEPTO_ME: null,
        CONTRATO: null,
        TASA_IMPOSITIVA: null,
        TASA_IMPOSITIVA_PORC: null,
        DOCUMENTO_GLOBAL: null,
        FECHA_CAI: null,
        CAI: null,
        TIPO_IMPUESTO2: null,
        TIPO_TARIFA2: null,
        TIPO_PAGO: null,
        METODO_PAGO: null,
        ESTADO: 'N',
        rowPointer: uuidv4(),
        ACTIVIDAD_COMERCIAL:'512211',
        PORCENTAJE_IMP1: porcentajeImpuesto || 0, // Ensure it's a number,
        TIPO_IMPUESTO1: proveedor.tipO_IMPUESTO, // Ensure it's a number,
        TIPO_TARIFA1: proveedor.tipO_TARIFA,
    };
}

  getAPI(api) {
    let test = '';
    if (!environment.prdMode) test = environment.TestURL;
    const URL = environment.preURL + test + environment.postURL + api;
    return URL;
  }

  private getDocumentosCP() {
    let URL = this.getAPI('get/documentos/cp');
    console.log('URL', URL);
    return this.http.get<any[]>(URL);
  }

  private postDocumentoCP(documentoCP: any) {
    const URL = this.getAPI('post/documento/cp');
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control': '*',
      },
    };
    return this.http.post(URL, documentoCP, options);
  }

  private putDocumentoCP(documentoCP: any) {
    let URL = this.getAPI('put/documento/cp');
    URL = URL + documentoCP.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    };
    console.log(URL);
    console.log(documentoCP);
    return this.http.put(URL, documentoCP, options);
  }

  private deleteDocumentoCP(id: number) {
    let URL = this.getAPI('delete/documento/cp?id=');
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

  syncGetDocumentosCPToPromise() {
    return this.getDocumentosCP().toPromise();
  }

  syncPostDocumentoCPToPromise(documentoCP: any) {
    return this.postDocumentoCP(documentoCP).toPromise();
  }
  syncPutDocumentoCPToPromise(documentoCP: any) {
    return this.putDocumentoCP(documentoCP).toPromise();
  }

  syncDeleteDocumentoCPtoToPromise(id: number) {
    return this.deleteDocumentoCP(id).toPromise();
  }
}
