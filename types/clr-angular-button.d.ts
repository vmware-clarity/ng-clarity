/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { AfterContentInit, AfterViewInit, ElementRef, EventEmitter, QueryList, Renderer2, TemplateRef, Type } from "@angular/core";
import { ClrCommonStringsService, ClrDestroyService, ClrLoadingState, FocusService, LoadingListener } from "@clr/angular/utils";
import * as i2 from "@angular/common";
import { RouterLinkActive } from "@angular/router";
import * as i1 from "@clr/angular/popover/common";
import { ClrPopoverPosition, ClrPopoverService, ClrPopoverType } from "@clr/angular/popover/common";
import * as i4 from "@clr/angular/icon";
export declare class ClrLoadingButton implements LoadingListener {
  el: ElementRef<HTMLButtonElement>;
  private renderer;
  clrLoadingChange: EventEmitter<ClrLoadingState>;
  buttonState: typeof ClrLoadingState;
  /** Enter animation of the spinner and the button content: none on the first render. */
  protected enterClass: string;
  protected readonly leaveClass: string;
  protected readonly checkMarkClass: string;
  private readonly injector;
  private readonly _state;
  private readonly _disabled;
  private checkMarkElement;
  constructor(el: ElementRef<HTMLButtonElement>, renderer: Renderer2);
  get disabled(): boolean;
  set disabled(disabled: boolean);
  get state(): ClrLoadingState;
  set state(value: ClrLoadingState);
  private set checkMark(value);
  loadingStateChange(state: ClrLoadingState): void;
  /** Goes back to the default state, unless the check mark is gone: the success state is over already. */
  private checkMarkDone;
  private setExplicitButtonWidth;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrLoadingButton, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrLoadingButton, "button[clrLoading]", never, {
    "disabled": {
      "alias": "disabled";
      "required": false;
    };
  }, {
    "clrLoadingChange": "clrLoadingChange";
  }, never, ["*"], false, never>;
}
export declare const CLR_LOADING_BUTTON_DIRECTIVES: Type<any>[];
export declare class ClrLoadingButtonModule {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrLoadingButtonModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrLoadingButtonModule, [typeof ClrLoadingButton], [typeof i2.CommonModule], [typeof ClrLoadingButton]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrLoadingButtonModule>;
}
export declare class ClrButton implements LoadingListener {
  private readonly routerLinkActive;
  _click: EventEmitter<boolean>;
  templateRef: TemplateRef<ClrButton>;
  private readonly _inMenu;
  private readonly _loading;
  private readonly _routerLinkActiveClasses;
  private readonly _classNames;
  private readonly _name;
  private readonly _type;
  private readonly _disabled;
  private readonly _id;
  constructor(routerLinkActive: RouterLinkActive);
  get routerLinkActiveClasses(): string | null | undefined;
  set routerLinkActiveClasses(value: string | null | undefined);
  /** Whether the button group shows the button in its overflow menu. */
  get inMenu(): boolean;
  set inMenu(value: boolean);
  get loading(): boolean;
  set loading(value: boolean | undefined);
  get classNames(): string;
  set classNames(value: string);
  get name(): string | null;
  set name(value: string | null | undefined);
  get type(): string | null;
  set type(value: string | null | undefined);
  get id(): string;
  set id(value: string);
  get disabled(): any;
  set disabled(value: any);
  get role(): string | null;
  loadingStateChange(state: ClrLoadingState): void;
  emitClick(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrButton, [{
    optional: true;
  }]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrButton, "clr-button", never, {
    "routerLinkActiveClasses": {
      "alias": "routerLinkActive";
      "required": false;
    };
    "inMenu": {
      "alias": "clrInMenu";
      "required": false;
    };
    "classNames": {
      "alias": "class";
      "required": false;
    };
    "name": {
      "alias": "name";
      "required": false;
    };
    "type": {
      "alias": "type";
      "required": false;
    };
    "id": {
      "alias": "id";
      "required": false;
    };
    "disabled": {
      "alias": "disabled";
      "required": false;
    };
  }, {
    "_click": "click";
  }, never, ["*"], false, never>;
}
declare enum InitialFocus {
  FIRST_ITEM = "first",
  LAST_ITEM = "last"
}
declare class ButtonGroupFocusHandler {
  private focusService;
  private popoverService;
  private renderer;
  initialFocus: InitialFocus;
  private menu;
  private menuToggle;
  private buttons;
  private _unlistenFuncs;
  constructor(focusService: FocusService, popoverService: ClrPopoverService, renderer: Renderer2);
  ngOnDestroy(): void;
  initialize({ menu, menuToggle }: {
    menu: HTMLElement;
    menuToggle: HTMLElement;
  }): void;
  private resetButtonsFocus;
  private listenToKeys;
  private closeMenu;
  private linkButtons;
  private focusFirstItem;
  private focusLastItem;
  static ɵfac: i0.ɵɵFactoryDeclaration<ButtonGroupFocusHandler, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ClrButtonGroup implements AfterContentInit, AfterViewInit {
  private popoverService;
  commonStrings: ClrCommonStringsService;
  private destroy$;
  private focusHandler;
  menuToggle: ElementRef<HTMLElement>;
  menu: ElementRef<HTMLElement>;
  buttons: QueryList<ClrButton>;
  popoverId: string;
  InitialFocus: typeof InitialFocus;
  protected popoverType: ClrPopoverType;
  private readonly _toggleButtonAriaLabel;
  private readonly toggleButtonAriaLabelSet;
  private readonly _menuPosition;
  private readonly projectedButtons;
  private readonly _inlineButtons;
  private readonly _menuButtons;
  constructor(popoverService: ClrPopoverService, commonStrings: ClrCommonStringsService, destroy$: ClrDestroyService, focusHandler: ButtonGroupFocusHandler);
  /**
   * Label of the overflow menu toggle. Until it is set, the localized `rowActions` common string.
   * A `null` or `undefined` set by the application removes the label.
   */
  get clrToggleButtonAriaLabel(): string | null | undefined;
  set clrToggleButtonAriaLabel(label: string | null | undefined);
  get inlineButtons(): ClrButton[];
  get menuButtons(): ClrButton[];
  get menuPosition(): ClrPopoverPosition;
  set menuPosition(pos: ClrPopoverPosition | string);
  get open(): boolean;
  /**
   * Initializes the buttons and follows the changes of the projected content.
   */
  ngAfterContentInit(): void;
  ngAfterViewInit(): void;
  /**
   * Finds the order of a button w.r.t other buttons
   */
  getMoveIndex(buttonToMove: ClrButton): number;
  /**
   * Reads the projected buttons again. The lists of inline and menu buttons follow from them.
   */
  initializeButtons(): void;
  openMenu(event: Event, initialFocus: InitialFocus): void;
  private handleFocusOnMenuOpen;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrButtonGroup, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrButtonGroup, "clr-button-group", never, {
    "clrToggleButtonAriaLabel": {
      "alias": "clrToggleButtonAriaLabel";
      "required": false;
    };
    "menuPosition": {
      "alias": "clrMenuPosition";
      "required": false;
    };
  }, {}, ["buttons"], never, false, [{
    directive: typeof i1.ClrPopoverHostDirective;
    inputs: {};
    outputs: {};
  }]>;
}
export declare const CLR_BUTTON_GROUP_DIRECTIVES: Type<any>[];
export declare class ClrButtonGroupModule {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrButtonGroupModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrButtonGroupModule, [typeof ClrButton, typeof ClrButtonGroup], [typeof i2.CommonModule, typeof i4.ClrIcon, typeof i1.ClrPopoverCommonModule], [typeof ClrButton, typeof ClrButtonGroup]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrButtonGroupModule>;
}
export declare class ClrButtonModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrButtonModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrButtonModule, never, never, [typeof ClrLoadingButtonModule, typeof ClrButtonGroupModule]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrButtonModule>;
}
export {};