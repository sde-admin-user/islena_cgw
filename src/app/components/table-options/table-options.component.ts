import { Component, Input, OnInit } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
  selector: 'app-table-options',
  templateUrl: './table-options.component.html',
  styleUrls: ['./table-options.component.scss'],
})
export class TableOptionsComponent  implements OnInit {
  @Input() filtros:any;
  constructor(
    public popoverController:PopoverController
  ) { }

  ngOnInit() {}


  returnValue(value:any){
    this.popoverController.dismiss(value);
  }
}
