import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-tipo-gasto',
  templateUrl: './tipo-gasto.page.html',
  styleUrls: ['./tipo-gasto.page.scss'],
})
export class TipoGastoPage implements OnInit {
  imagePreview: string | ArrayBuffer | null = null; // To store image preview

gasto = {
  id:null,
  nombrE_GASTO:null,
  codigO_GASTO:null,
  descripcion:null,
  imagen:null,
  estado:'A',
  incluyE_LIMITE:false,
  creadO_POR:'sdeuser',
  editadO_POR:null,
  fechA_CREACION:new Date(),
  fechA_EDICION:new Date()
}
  constructor(
    public modalCtrl:ModalController,
    public tiposgastosService:TiposGastosService,
    public alertsService:AlertasService
  ) { }

  ngOnInit() {
    this.resetearDatos();
  }

  resetearDatos(){
    this.gasto = {
      id:null,
      nombrE_GASTO:null,
      codigO_GASTO:null,
      descripcion:null,
      imagen:null,
      estado:'A',
      incluyE_LIMITE:false,
      creadO_POR:'sdeuser',
      editadO_POR:null,
      fechA_CREACION:new Date(),
      fechA_EDICION:new Date()
    }
  }
  closeModal(){
    this.modalCtrl.dismiss();
  }

  async guardarTipogasto(){
    console.log('gasto',this.gasto);
    this.alertsService.presentaLoading('Guardando Cambios..');
this.tiposgastosService.syncPostTipoGastoToPromise(this.gasto).then( async (resp) =>{
 await  this.alertsService.loadingDissmiss();
 this.modalCtrl.dismiss(true);
},async (error) =>{
  this.alertsService.loadingDissmiss();
  this.alertsService.message(environment.appName,'Error Guardando Tipo de Gasto')
  this.modalCtrl.dismiss();

})
  }
 // Handle drag over event (prevent default to allow drop)
 onDragOver(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();
  this.addDragOverClass(true);
}

// Handle file drop event
onDrop(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();
  this.addDragOverClass(false);

  const files = event.dataTransfer?.files;
  if (files && files.length > 0) {
    this.previewFile(files[0]);
  }
}

// Handle drag leave event (optional, but good for UX)
onDragLeave(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();
  this.addDragOverClass(false);
}

// Handle file input change (when selecting a file)
onFileChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input?.files?.[0];

  if (file) {
    this.previewFile(file);
  }
}

// Helper method to preview the selected file
private previewFile(file: File): void {
  const reader = new FileReader();
  reader.onload = () => {
    this.imagePreview = reader.result; // Set the preview image data
  };
  reader.readAsDataURL(file);
}

// Helper method to toggle drag over class (for styling)
private addDragOverClass(isDragOver: boolean): void {
  const dropArea = document.getElementById('dropArea');
  if (dropArea) {
    if (isDragOver) {
      dropArea.classList.add('drag-over');
    } else {
      dropArea.classList.remove('drag-over');
    }
  }
}

}
