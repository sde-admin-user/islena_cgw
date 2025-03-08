import { Injectable } from '@angular/core';
import { LoadingController, AlertController, ToastController } from '@ionic/angular';
import Swal from 'sweetalert2';
@Injectable({
  providedIn: 'root'
})
export class AlertasService {
  isLoading = false;
  loading: HTMLIonLoadingElement | any;
  menuOpen = false;

  constructor(
    public loadingCtrl: LoadingController,
    public alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) { }



  async presentaLoading(title: string,subtitle?: string) {
    this.isLoading = true;

    // Display the loading Swal with customized styles
    this.loading = Swal.fire({
      title:`<div class="swal-title">${title}</div>`,
      html: `<div class="swal-subtitle">${subtitle ? subtitle :
      'Por favor, espera mientras se procesa la solicitud...'}</div><div class="swal-spinner"></div>`,
      backdrop: false, // Keep the backdrop enabled for better UI experience
      allowOutsideClick: false, // Prevent dismissing by clicking outside
      showConfirmButton: false, // No confirm button for loading
      didOpen: () => {
        Swal.showLoading();
      },
    });

    // Optionally, you could implement a timer to close the loading Swal automatically
    // Example: const timerInterval = setInterval(() => { ... }, 1000);
  }
  async presentToast(position:  'center' | 'top' | 'bottom' , icon: 'success'
     | 'error' | 'warning' | 'info' | 'question', message: string) {
    await Swal.fire({
      position:  'center',
      icon, // SweetAlertIcon types
      title: message,
      showConfirmButton: false,
      timer: 1000,
      backdrop: false,
    });
  }
  async loadingDissmiss() {
    this.isLoading = false;
    await Swal.close(); // Close the SweetAlert2 loading when done
  }

  async message(header: string, message: string) {
    await Swal.fire({
      title: header,
      text: message,
      icon: 'info',
      confirmButtonText: 'OK',
      backdrop: false,

    });
  }

  async messageOculto(header: string, message: string) {
    await Swal.fire({
      title: header,
      text: message,
      backdrop: false,
      footer: '<span>¡Has encontrado un mensaje oculto!</span>', // Using footer for subheader
      icon: 'info',
      confirmButtonText: 'OK',
      customClass: {
        popup: 'my-custom-class' // Optional: add your custom class for styling
      }
    });
  }

}
