export class Usuarios {
    constructor(
        public id: number,
        public iD_SUCURSAL:number,
        public iD_DEPARTAMENTO:number,
        public usuario: string,
        public web:boolean,// new
        public aprobador:boolean,// new
        public nombre: string,
        public clave: string,
        public correo: string,
        public telefono: string,
        public estado: boolean,
        public apellido: string,
        public fecha: Date,
        public seleccionado: boolean,
        public iD_BANCO:number,
        public cuentA_BANCO:string
    ) { }
}
export class UsuarioExactus {
constructor(
    public   usuario: string,
    public  nombre: string,
    public clave: string,
    public cia: string,
    public seleccionado: boolean,
    public monto: number
){}
}


export class GetUsuarioExactus {
constructor(
    public   usuario: string,
    public  nombre: string,
    public clave: string,
    public cia: string,
    public seleccionado: boolean,
    public centrO_COSTO: string
){}
}

// https://sde1.sderp.site/api-coris-control-viaticos/api/get/usuarios
