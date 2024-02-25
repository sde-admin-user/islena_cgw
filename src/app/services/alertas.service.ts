import { Injectable } from '@angular/core';
import { LoadingController, AlertController, ToastController } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class AlertasService {
  isLoading = false;
  loading: HTMLIonLoadingElement ;


  constructor(
    public loadingCtrl: LoadingController,
    public alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) { }
  async presentToast(position, color,  message) {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 3000,
      mode:'ios',
      position: position,
      color: color
    });

    await toast.present();

    const { role } = await toast.onDidDismiss();
     
  }
  async presentToast2(position, color,  message) {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 3000,
      mode:'ios',
      position: position,
      color: color,
      buttons: [
        {
          text: 'More Info',
          role: 'info',
          handler: () => {
           
          },
        },
        {
          text: 'Dismiss',
          role: 'cancel',
          handler: () => {
             
          },
        },
      ],
    });

    await toast.present();

    const { role } = await toast.onDidDismiss();
     
  }
  async presentaLoading(message: string) {
    // Check if a loader is already present
    if (this.isLoading) {
      return;
    }

    this.isLoading = true;
    await this.loadingCtrl.create({
      message: message ? message : 'Please wait...',
      spinner: 'circles',
      mode: 'ios',
      translucent: true,
      id: 'loading',
    }).then(loader => {
      this.loading = loader;  // Store the loader instance
      loader.present().then(() => {
        if (!this.isLoading) {
          loader.dismiss();
        }
      });
    });
  }

  async loadingDissmiss() {
    this.isLoading = false;
    if (this.loading) {
      await this.loading.dismiss().catch(e => console.error('Error dismissing loading', e));
      this.loading = null;  // Reset the stored loader instance
    }
  }
  
  
  async  message(header:string,message:string){
    const alert = await this.alertCtrl.create({
      cssClass: 'my-custom-class',
      header: header,
      mode:'ios',
      message: message,
      buttons: ['OK']
    });
    await alert.present();
}
 
}
