export class Notificaciones {
  constructor(
    public id : number,
    public remitente:number,
    public iD_USUARIO : number,
    public canal:string, // correo, movil
    public tipo:string,
    public referencia:string,
    public estado: string, // P  // R // F
    public fecha: Date,
    public fechaLimite: Date,
    public titulo:string,
    public descripcion:string
  ){}
}
