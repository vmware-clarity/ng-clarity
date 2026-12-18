/**
 * Generated bundle index. Do not edit.
 */
import * as i1 from "@clr/angular/utils";
import { ClrCommonStringsService, ClrStandaloneCdkTrapFocus } from "@clr/angular/utils";
import * as i0 from "@angular/core";
import { ApplicationRef, ElementRef, EnvironmentInjector, Injector, OnDestroy, OnInit, Renderer2, Signal, Type } from "@angular/core";
import { Observable } from "rxjs";
import { RouterLinkActive } from "@angular/router";
import * as i4 from "@angular/common";
import * as i5 from "@clr/angular/icon";
import * as i6 from "@clr/angular/popover/dropdown";
export declare class ResponsiveNavControlMessage {
  private _controlCode;
  private _navLevel;
  constructor(_controlCode: string, _navLevel: number);
  get controlCode(): string;
  get navLevel(): number;
}
export declare class ResponsiveNavigationService {
  private readonly _responsiveNavList;
  private readonly _openNavLevel;
  private registerNavSubject;
  private controlNavSubject;
  constructor();
  get responsiveNavList(): number[];
  set responsiveNavList(value: number[]);
  /**
   * The nav level that is open, or `null` when none is. Every control message updates it, so the header triggers,
   * the nav levels and any consumer reading it share one value. Open and close navs with `sendControlMessage()`.
   */
  get openNavLevel(): Signal<number | null>;
  get registeredNavs(): Observable<number[]>;
  get navControl(): Observable<ResponsiveNavControlMessage>;
  registerNav(navLevel: number): void;
  isNavRegistered(navLevel: number): boolean;
  unregisterNav(navLevel: number): void;
  sendControlMessage(controlCode: string, navLevel: number): void;
  closeAllNavs(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ResponsiveNavigationService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ResponsiveNavCodes {
  static NAV_LEVEL_1: number;
  static NAV_LEVEL_2: number;
  static NAV_CLOSE_ALL: string;
  static NAV_OPEN: string;
  static NAV_CLOSE: string;
  static NAV_TOGGLE: string;
  static NAV_CLASS_HAMBURGER_MENU: string;
  static NAV_CLASS_OVERFLOW_MENU: string;
  static NAV_CLASS_TRIGGER_1: string;
  static NAV_CLASS_TRIGGER_2: string;
  static NAV_CLASS_LEVEL_1: string;
  static NAV_CLASS_LEVEL_2: string;
}
export declare class ClrHeader {
  private responsiveNavService;
  commonStrings: ClrCommonStringsService;
  role: string | null | undefined;
  responsiveNavCodes: typeof ResponsiveNavCodes;
  private readonly navTriggers;
  constructor(responsiveNavService: ResponsiveNavigationService, commonStrings: ClrCommonStringsService);
  get openNavLevel(): number | null;
  get isNavLevel1OnPage(): boolean;
  set isNavLevel1OnPage(value: boolean);
  get isNavLevel2OnPage(): boolean;
  set isNavLevel2OnPage(value: boolean);
  get responsiveNavCommonString(): string;
  get responsiveOverflowCommonString(): string;
  resetNavTriggers(): void;
  initializeNavTriggers(navList: number[]): void;
  closeOpenNav(): void;
  openNav(navLevel: number): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrHeader, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrHeader, "clr-header", never, {
    "role": {
      "alias": "role";
      "required": false;
    };
  }, {}, never, ["*"], false, never>;
}
export declare class ClrNavLevel implements OnInit {
  private cdkTrapFocus;
  private responsiveNavService;
  private elementRef;
  private renderer;
  private injector;
  private environmentInjector;
  private commonStrings;
  private appRef;
  _level: number;
  private _isOpen;
  private _document;
  private _subscription;
  private closeIcon?;
  private readonly closeLabelInput;
  private readonly _closeButtonAriaLabel;
  constructor(platformId: any, cdkTrapFocus: ClrStandaloneCdkTrapFocus, responsiveNavService: ResponsiveNavigationService, elementRef: ElementRef<HTMLElement>, renderer: Renderer2, injector: Injector, environmentInjector: EnvironmentInjector, commonStrings: ClrCommonStringsService, appRef: ApplicationRef);
  get closeButtonAriaLabel(): string;
  set closeButtonAriaLabel(value: string);
  get level(): number;
  get responsiveNavCodes(): ResponsiveNavCodes;
  get isOpen(): boolean;
  ngOnInit(): void;
  ngAfterViewInit(): void;
  ngOnDestroy(): void;
  onResize(event: Event): void;
  onMouseClick(target: any): void;
  addNavClass(level: number): void;
  open(): void;
  close(): void;
  protected hideNavigation(): void;
  protected showNavigation(): void;
  protected hideCloseButton(): void;
  protected showCloseButton(): void;
  private createCloseButton;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrNavLevel, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrNavLevel, "[clr-nav-level]", never, {
    "_level": {
      "alias": "clr-nav-level";
      "required": false;
    };
    "closeButtonAriaLabel": {
      "alias": "closeAriaLabel";
      "required": false;
    };
  }, {}, never, never, false, [{
    directive: typeof i1.ClrStandaloneCdkTrapFocus;
    inputs: {};
    outputs: {};
  }]>;
}
export declare class ClrAriaCurrentLink implements OnInit, OnDestroy {
  private rla;
  ariaCurrent: string | undefined;
  private subscription;
  constructor(rla: RouterLinkActive);
  ngOnInit(): void;
  ngOnDestroy(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrAriaCurrentLink, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrAriaCurrentLink, "[clrAriaCurrentLink]", never, {}, {}, never, never, false, never>;
}
export declare const CLR_NAVIGATION_DIRECTIVES: Type<any>[];
export declare class ClrNavigationModule {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrNavigationModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrNavigationModule, [typeof ClrHeader, typeof ClrNavLevel, typeof ClrAriaCurrentLink], [typeof i4.CommonModule, typeof i5.ClrIcon, typeof i6.ClrDropdownModule], [typeof ClrHeader, typeof ClrNavLevel, typeof ClrAriaCurrentLink]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrNavigationModule>;
}