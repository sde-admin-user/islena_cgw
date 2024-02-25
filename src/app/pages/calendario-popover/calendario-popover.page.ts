import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
  selector: 'app-calendario-popover',
  templateUrl: './calendario-popover.page.html',
  styleUrls: ['./calendario-popover.page.scss'],
})
export class CalendarioPopoverPage {
  @Input() fecha: Date;

  max = new Date().getFullYear() + 10;
  bloquearFechas = false;
  constructor(
    public popOverCtrl: PopoverController,
    private cd: ChangeDetectorRef
  ) {}

  async formatDate(value: any) {
    const popover = await this.popOverCtrl.getTop();
    if (popover) {
      return this.popOverCtrl.dismiss({
        fecha: value,
      });
    }
  }
}
