export class Solicitudes {
  constructor(
  public  id: number,
  public  asiento: string,
  public iD_USUARIO: number,
  public  iD_SUCURSAL: string,
  public tiPO_SOLICITUD: string,
  public  moneda: string,
  public fechA_INICIO: Date,
  public fechA_FIN: Date,
  public usuario: string,
    public titulo:string,
  public descripcion:string,
  public estado:string,
  public montO_SOLICITADO:number,
  public montO_APROBADO:number,
  public aprobador:string,
  public resolucion:string,
  public seleccionado?:boolean
  ){}
    }
