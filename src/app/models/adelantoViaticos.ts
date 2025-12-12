export class adelantoViaticos {
  constructor(
    public id: number,
    public cREADO_POR: number,
    public mODIFICADO_POR: number,
    public estado: string,
    public iD_SUCURSAL: number,
    public tipO_LIQUIDACION: string,
    public iD_CUENTA_CREDITO: number,
    public iD_CUENTA_DEBITO: number,
    public iD_FLUJO_APROBACION: number,
    public fecha: Date,
    public fechA_INICIAL: Date,
    public fechA_FINAL: Date,
    public detalle: string,
    public fechA_TRANSACCION: Date,
    public numerO_TRANSACCION: string,
    public moneda: string,
    public monto: number,
    public utilizado: number,
    public restante: number,
    public excedente: number,
    public observaciones: string,
    public lineas: number,
    public asientO_APERTURA: string,
    public asientO_CIERRE: string,
    public ultimA_FECHA_MODIFICACION: Date
  ) {}
}

export class anticipo {
  constructor(
    public adelantoViatico: adelantoViaticos,
    public lineasAnticipo: LineaAnticipo[]
  ) {}
}

export class LineaAnticipo {
  constructor(
    public id: number,
    public iD_ANTICIPO: number,
    public correO_ENVIADO: number,
    public estado: string,
    public usuario: string,
    public iD_BANCO: number,
    public cuentA_BANCO:string,
    public monto: number,
    public utilizado: number,
    public restante: number,
    public excedente: number,
    public observaciones:string
  ) {}
}
