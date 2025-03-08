import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';
import { UsuariosService } from 'src/app/services/usuarios.service';
 

@Component({
  selector: 'app-home-account-options',
  templateUrl: './home-account-options.component.html',
  styleUrls: ['./home-account-options.component.scss'],
})
export class HomeAccountOptionsComponent  implements OnInit {

  constructor(
    public router:Router,
    public popoverController:PopoverController,
    public usuariosService:UsuariosService
  ) { }

  ngOnInit() {}
  redirect(url:string){
    this.popoverController.dismiss();
    this.router.navigateByUrl(url);
  }

  logout(){
    this.popoverController.dismiss();
    this.usuariosService.usuario = null;
    this.router.navigateByUrl('/inicio-sesion');
  }
}
