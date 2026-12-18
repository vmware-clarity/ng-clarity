/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef,
  ComponentRef,
  computed,
  createComponent,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  EnvironmentInjector,
  HostListener,
  Inject,
  Injector,
  Input,
  OnInit,
  PLATFORM_ID,
  Renderer2,
  signal,
} from '@angular/core';
import { ClarityIcons, ClrIcon, timesIcon } from '@clr/angular/icon';
import { ClrCommonStringsService, ClrStandaloneCdkTrapFocus, LARGE_BREAKPOINT } from '@clr/angular/utils';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

import { ResponsiveNavigationService } from './providers/responsive-navigation.service';
import { ResponsiveNavCodes } from './responsive-nav-codes';

@Directive({
  selector: '[clr-nav-level]',
  hostDirectives: [ClrStandaloneCdkTrapFocus],
  standalone: false,
})
export class ClrNavLevel implements OnInit {
  @Input('clr-nav-level') _level!: number;
  private _isOpen = false;
  private _document!: Document;
  private _subscription: Subscription;
  private closeIcon?: ComponentRef<ClrIcon>;
  private readonly closeLabelInput = signal<string | undefined>(undefined);
  // Follows `localize()` until a label is given.
  private readonly _closeButtonAriaLabel = computed(
    () =>
      this.closeLabelInput() ||
      (this._level === ResponsiveNavCodes.NAV_LEVEL_1
        ? this.commonStrings.keys.responsiveNavToggleClose
        : this.commonStrings.keys.responsiveNavOverflowClose)
  );

  constructor(
    @Inject(PLATFORM_ID) platformId: any,
    private cdkTrapFocus: ClrStandaloneCdkTrapFocus,
    private responsiveNavService: ResponsiveNavigationService,
    private elementRef: ElementRef<HTMLElement>,
    private renderer: Renderer2,
    private injector: Injector,
    private environmentInjector: EnvironmentInjector,
    private commonStrings: ClrCommonStringsService,
    private appRef: ApplicationRef
  ) {
    if (isPlatformBrowser(platformId)) {
      this._document = injector.get(DOCUMENT);
    }

    this._subscription = responsiveNavService.navControl
      .pipe(
        filter(x => x.navLevel === this.level),
        filter(
          ({ controlCode }) =>
            (controlCode === ResponsiveNavCodes.NAV_OPEN && !this.isOpen) ||
            (controlCode === ResponsiveNavCodes.NAV_CLOSE && this.isOpen)
        )
      )
      .subscribe(({ controlCode }) => {
        if (controlCode === ResponsiveNavCodes.NAV_OPEN) {
          this.open();
          return;
        }

        this.close();
      });

    this._subscription.add(
      responsiveNavService.navControl
        .pipe(filter(({ controlCode }) => controlCode === ResponsiveNavCodes.NAV_CLOSE_ALL))
        .subscribe(() => this.close())
    );
  }

  @Input('closeAriaLabel')
  get closeButtonAriaLabel(): string {
    return this._closeButtonAriaLabel();
  }
  set closeButtonAriaLabel(value: string) {
    this.closeLabelInput.set(value);
  }

  get level(): number {
    return this._level;
  }

  // getter to access the responsive navigation codes from the template
  get responsiveNavCodes(): ResponsiveNavCodes {
    return ResponsiveNavCodes;
  }

  get isOpen(): boolean {
    return this._isOpen;
  }

  ngOnInit() {
    this.cdkTrapFocus.enabled = false;

    if (this.level !== ResponsiveNavCodes.NAV_LEVEL_1 && this.level !== ResponsiveNavCodes.NAV_LEVEL_2) {
      console.error('Nav Level can only be 1 or 2');
      return;
    }
    this.responsiveNavService.registerNav(this.level);
    this.addNavClass(this.level);
  }

  ngAfterViewInit() {
    const closeButton = this.createCloseButton();
    this.renderer.listen(closeButton, 'click', this.close.bind(this));
    this.renderer.insertBefore(this.elementRef.nativeElement, closeButton, this.elementRef.nativeElement.firstChild);

    if (this._document.body.clientWidth < LARGE_BREAKPOINT) {
      /**
       * Close if the document body is smaller than the large breakpoint for example:
       * - Refreshing the page
       * - Browser window size is changed when opening the applicaiton
       * - Browser zoom is turned on and zoomed to a size that makes the document smaller than the large breakpoint
       */
      this.close();
    }
  }

  ngOnDestroy() {
    // Closing sends NAV_CLOSE, so the header and clr-main-container do not stay open for a nav level that is gone.
    if (this.isOpen) {
      this.close();
    }
    this.responsiveNavService.unregisterNav(this.level);
    this._subscription.unsubscribe();
    this.closeIcon?.destroy();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    const target = event.target as Window;

    if (target.innerWidth < LARGE_BREAKPOINT && this.isOpen) {
      this.close();
      return;
    }

    this.showNavigation();
  }

  // TODO: Figure out whats the best way to do this. Possible methods
  // 1. HostListener (current solution)
  // 2. Directives on the .nav-link class. We discussed on moving away from class selectors but I forget the reason
  // why
  @HostListener('click', ['$event.target'])
  onMouseClick(target: any) {
    let current: any = target; // Get the element in the DOM on which the mouse was clicked
    const navHost: any = this.elementRef.nativeElement; // Get the current nav native HTML element

    // Start checking if current and navHost are equal.
    // If not traverse to the parentNode and check again.
    while (current) {
      if (current === navHost) {
        return;
      } else if (current.classList.contains('nav-link') && this._document.body.clientWidth < LARGE_BREAKPOINT) {
        this.close();
        return;
      }
      current = current.parentNode;
    }
  }

  addNavClass(level: number) {
    const navHostClassList = this.elementRef.nativeElement.classList;
    if (level === ResponsiveNavCodes.NAV_LEVEL_1) {
      navHostClassList.add(ResponsiveNavCodes.NAV_CLASS_LEVEL_1);
    } else if (level === ResponsiveNavCodes.NAV_LEVEL_2) {
      navHostClassList.add(ResponsiveNavCodes.NAV_CLASS_LEVEL_2);
    }
  }

  open(): void {
    this._isOpen = true;
    this.showNavigation();
    this.cdkTrapFocus.enabled = true;
    this.showCloseButton();
    this.responsiveNavService.sendControlMessage(ResponsiveNavCodes.NAV_OPEN, this.level);
  }

  close(): void {
    this._isOpen = false;
    this.hideNavigation();
    this.cdkTrapFocus.enabled = false;
    this.hideCloseButton();
    this.responsiveNavService.sendControlMessage(ResponsiveNavCodes.NAV_CLOSE, this.level);
  }

  protected hideNavigation() {
    this.renderer.setAttribute(this.elementRef.nativeElement, 'aria-hidden', 'true');
    this.renderer.setAttribute(this.elementRef.nativeElement, 'hidden', 'true');
  }

  protected showNavigation() {
    this.renderer.setAttribute(this.elementRef.nativeElement, 'aria-hidden', 'false');
    this.renderer.removeAttribute(this.elementRef.nativeElement, 'hidden');
  }

  protected hideCloseButton() {
    this.renderer.setAttribute(this.elementRef.nativeElement, 'aria-hidden', 'true');
    this.renderer.setAttribute(this.elementRef.nativeElement.querySelector('.clr-nav-close'), 'hidden', 'true');
  }

  protected showCloseButton() {
    this.renderer.setAttribute(this.elementRef.nativeElement.querySelector('.clr-nav-close'), 'aria-hidden', 'false');
    this.renderer.removeAttribute(this.elementRef.nativeElement.querySelector('.clr-nav-close'), 'hidden');
  }

  private createCloseButton(): HTMLButtonElement {
    ClarityIcons.addIcons(timesIcon);

    const closeButton = this._document.createElement('button');
    effect(() => this.renderer.setAttribute(closeButton, 'aria-label', this._closeButtonAriaLabel()), {
      injector: this.injector,
    });
    closeButton.setAttribute('aria-hidden', 'true');
    closeButton.setAttribute('hidden', 'true');
    closeButton.className = 'clr-nav-close';

    this.closeIcon = createComponent(ClrIcon, {
      hostElement: this._document.createElement('clr-icon'),
      environmentInjector: this.environmentInjector,
      elementInjector: this.injector,
    });
    this.closeIcon.instance.shape = 'times';
    this.closeIcon.instance.size = '32';
    this.appRef.attachView(this.closeIcon.hostView);
    closeButton.appendChild(this.closeIcon.location.nativeElement);

    return closeButton;
  }
}
