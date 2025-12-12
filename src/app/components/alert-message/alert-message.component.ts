import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-alert-message',
  templateUrl: './alert-message.component.html',
  styleUrls: ['./alert-message.component.scss'],
})
export class AlertMessageComponent implements OnInit {
  @Input() alertType: string = '';
  @Input() i: number = 1;
  @Input() top: number = 50;
  @Input() absolute = false;
  @Input() closeAlerButton = false;
  @Input() message = '';
  constructor() {}

  ngOnInit() {}
}
