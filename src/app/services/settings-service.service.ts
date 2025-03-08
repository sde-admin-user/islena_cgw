import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
// At the top of your component file or in a custom typings file (e.g., custom-window.d.ts)
declare global {
  interface Window {
    productDetailHandler: (event: any, index: number) => void;
  }
}
import { Router } from '@angular/router';

import { AnimationController, ModalController } from '@ionic/angular';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  screenWidth = 0;
  collapsed = false;
  scrollTop = 0;
  menu = false;
  isLoading = false;
  loading: HTMLIonLoadingElement | any;
  elementos = [];
  isPRD: boolean | any;
  url: string | any;
  chartHeight = '0px';
  title = '';
  company = environment.company;
  companyName = 'Simple Design Experience';
  isScrolledPastViewport = false;
  isDesktopView: boolean | any;
  menuOpen = false;
  sideBar = false;
  showMenu = false;
  companyInformation = [
    { label: 'Facebook', value: 'facebook.com/company' },
    { label: 'Twitter', value: 'twitter.com/company' },
    { label: 'LinkedIn', value: 'linkedin.com/company' },
    { label: 'Email', value: 'info@company.com' },
    { label: 'Phone', value: '+1234567890' },
    { label: 'Address', value: '123 Street, City, Country' },
  ];

  activeClass = true;
  isSidebarExpanded = false;
  // desktop navigation

  isMyOrdersOpen = false;
  isMyAccountOpen = false;
  isLanguageOpen = false;
  isCurrencyOpen = false;

  constructor(
    public router: Router,
    public animationCtrl: AnimationController,
    public modalCtrl: ModalController
  ) {}

  toggleCollapse(): void {
    this.collapsed = !this.collapsed;
  }
  toggleSidebar() {
    this.activeClass = !this.activeClass;
    this.isSidebarExpanded = !this.isSidebarExpanded;
    if (this.isSidebarExpanded) {
      document.querySelector('.sidebar')?.classList.add('expand');
      document
        .querySelector('.btn-menu')
        ?.classList.replace('bx-menu', 'bx-menu-alt-right');
    } else {
      document.querySelector('.sidebar')?.classList.remove('expand');
      document
        .querySelector('.btn-menu')
        ?.classList.replace('bx-menu-alt-right', 'bx-menu');
    }
  }

  expandSideBar() {
    this.activeClass = true;
    this.isSidebarExpanded = true;
    if (this.isSidebarExpanded) {
      document.querySelector('.sidebar')?.classList.add('expand');
      document
        .querySelector('.btn-menu')
        ?.classList.replace('bx-menu', 'bx-menu-alt-right');
    }
  }

  closeSidenav(): void {
    this.collapsed = false;
  }

  onScroll(event: any) {
    // Access the scrollTop property of the event's detail
    const scrollTop = event.detail.scrollTop;
    // Get the height of the viewport
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    // Determine the reference height based on screen size
    const referenceHeight =
      viewportWidth >= 1024 ? viewportHeight * 0.91 : viewportHeight * 0.52;

    // Check if the scroll position has reached or exceeded the reference height
    const isAtReferenceHeight = scrollTop >= referenceHeight;
    this.isScrolledPastViewport = isAtReferenceHeight;
    this.scrollTop = scrollTop;
  }
  checkView(width: number) {
    this.isDesktopView = width >= 768;
  }
  routerMenu(url: any) {
    this.isMyAccountOpen = false;
    this.isMyOrdersOpen = false;
    this.isMyAccountOpen = false;
    this.isLanguageOpen = false;
    this.menuOpen = false;
    this.router.navigate([url]);
  }

  toggleAccordion(accordion: string) {
    switch (accordion) {
      case 'isMyOrders':
        this.isMyAccountOpen = false;
        this.isLanguageOpen = false;
        this.isCurrencyOpen = false;
        this.isMyOrdersOpen = !this.isMyOrdersOpen;
        break;
      case 'isMyAccount':
        this.isMyOrdersOpen = false;
        this.isLanguageOpen = false;
        this.isCurrencyOpen = false;
        this.isMyAccountOpen = !this.isMyAccountOpen;
        break;
      case 'isLanguage':
        this.isMyOrdersOpen = false;
        this.isMyAccountOpen = false;
        this.isCurrencyOpen = false;
        this.isLanguageOpen = !this.isLanguageOpen;
        break;
      case 'isCurrency':
        this.isMyOrdersOpen = false;
        this.isMyAccountOpen = false;
        this.isLanguageOpen = false;
        this.isCurrencyOpen = !this.isCurrencyOpen;
        break;
    }
  }

  // animations

  enterAnimation = (baseEl: HTMLElement) => {
    const root: any = baseEl.shadowRoot;

    const backdropAnimation = this.animationCtrl
      .create()
      .addElement(root.querySelector('ion-backdrop')!)
      .fromTo('opacity', '0.01', 'var(--backdrop-opacity)');

    const wrapperAnimation = this.animationCtrl
      .create()
      .addElement(root.querySelector('.modal-wrapper')!)
      .keyframes([
        { offset: 0, opacity: '0', transform: 'scale(0)' },
        { offset: 1, opacity: '0.99', transform: 'scale(1)' },
      ]);

    return this.animationCtrl
      .create()
      .addElement(baseEl)
      .easing('ease-out')
      .duration(500)
      .addAnimation([backdropAnimation, wrapperAnimation]);
  };

  leaveAnimation = (baseEl: HTMLElement) => {
    return this.enterAnimation(baseEl).direction('reverse');
  };
}
