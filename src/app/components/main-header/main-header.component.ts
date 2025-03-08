import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import {
  MenuController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { HomeAccountOptionsComponent } from '../home-account-options/home-account-options.component';
import { SettingsService } from 'src/app/services/settings-service.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
 
@Component({
  selector: 'app-main-header',
  templateUrl: './main-header.component.html',
  styleUrls: ['./main-header.component.scss'],
})
export class MainHeaderComponent {
 title:string = 'Control Viáticos';
  constructor(
    public router: Router,
    public menuCtrl: MenuController,
    public modalCtrl: ModalController,
    public settingsService: SettingsService,
    public popoverController: PopoverController,
    public usuariosService:UsuariosService
  ) {}

  openShoppingCart() {
  
    this.menuCtrl.toggle('second-menu');
  }
  homeMenu() {
    this.menuCtrl.toggle('home-menu');
  }

  async accountOptions(e: Event) {
    const popover = await this.popoverController.create({
      component: HomeAccountOptionsComponent,
      cssClass:'account-options-popover',
      event: e,
    });
    await popover.present();
  }

  redirect(url: string) {
    this.settingsService.showMenu = false;
    this.router.navigate([url]);
  }
  async presentPopover(ev: any) {
    const popover = await this.popoverController.create({
      component: HomeAccountOptionsComponent,
      mode:"md",
      event: ev,
      translucent: true
    });
    return await popover.present();
  }

  async presentAlertPopover(ev: any) {
    const popover = await this.popoverController.create({
      component: HomeAccountOptionsComponent,
      mode:"md",
      event: ev,
      translucent: true
    });
    return await popover.present();
  }

 
}
