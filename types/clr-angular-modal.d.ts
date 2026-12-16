/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { ElementRef, EventEmitter, NgZone, OnChanges, OnDestroy, OnInit, Renderer2, SimpleChange, TemplateRef, Type } from "@angular/core";
import * as i5 from "@clr/angular/utils";
import { ClrCommonStringsService, ScrollingService } from "@clr/angular/utils";
import * as i4 from "@angular/common";
import * as i6 from "@clr/angular/icon";
export declare class ClrModalConfigurationService {
  private readonly fadeMoveState;
  private readonly backdropState;
  get fadeMove(): string;
  set fadeMove(fadeMove: string);
  get backdrop(): boolean;
  set backdrop(backdrop: boolean);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrModalConfigurationService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export interface Closable {
  close(): void;
}
export declare class ModalStackService implements OnDestroy {
  private readonly platformId;
  private readonly modalStack;
  private readonly keyUpEventListener;
  constructor(platformId: Object);
  ngOnDestroy(): void;
  trackModalOpen(openedModal: Closable): void;
  trackModalClose(closedModal: Closable): void;
  private onKeyUp;
  static ɵfac: i0.ɵɵFactoryDeclaration<ModalStackService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ClrModal implements OnChanges, OnDestroy {
  private _scrollingService;
  commonStrings: ClrCommonStringsService;
  private modalStackService;
  private configuration;
  modalId: string;
  title: ElementRef<HTMLElement>;
  _openChanged: EventEmitter<boolean>;
  stopClose: boolean;
  altClose: EventEmitter<boolean>;
  bypassScrollService: boolean;
  /** Whether this modal participates in overlay Escape handling, independently of scroll locking. */
  inOverlay: boolean | undefined;
  protected readonly modalContentTemplate: TemplateRef<any>;
  private readonly bodyElementRef;
  private readonly dialogElementRef;
  private readonly injector;
  private readonly noopAnimations;
  /** Whether the modal is open: a signal, so that open() and close() also render when called from code. */
  private readonly isOpen;
  private readonly closableState;
  /** A custom label; the default reads the common strings, so that it follows localize(). */
  private readonly closeButtonAriaLabelState;
  private readonly sizeState;
  private readonly staticBackdropState;
  private readonly skipAnimationState;
  private readonly labelledByState;
  private destroyed;
  /** Set when the modal closes, until it opens again: identifies the closing to notify. */
  private closeRequest;
  constructor(_scrollingService: ScrollingService, commonStrings: ClrCommonStringsService, modalStackService: ModalStackService, configuration: ClrModalConfigurationService);
  get closable(): boolean;
  set closable(closable: boolean);
  get closeButtonAriaLabel(): string;
  set closeButtonAriaLabel(label: string);
  get size(): string;
  set size(size: string);
  get staticBackdrop(): boolean;
  set staticBackdrop(staticBackdrop: boolean);
  get skipAnimation(): boolean;
  set skipAnimation(skipAnimation: boolean);
  get labelledBy(): string | null | undefined;
  set labelledBy(labelledBy: string | null | undefined);
  get _open(): boolean;
  set _open(open: boolean);
  get fadeMove(): string;
  set fadeMove(move: string);
  get backdrop(): boolean;
  /** Class animating the dialog in, meant for its `animate.enter` binding. Empty when animations are skipped or off. */
  protected get dialogEnterClass(): string;
  /** Class animating the backdrop in, meant for its `animate.enter` binding. Empty when animations are off. */
  protected get backdropEnterClass(): string;
  ngOnChanges(changes: {
    [propName: string]: SimpleChange;
  }): void;
  ngOnDestroy(): void;
  open(): void;
  backdropClick(): void;
  close(): void;
  /** @deprecated No longer called: `clrModalOpenChange` is emitted when the modal closes. To be removed in a future major version. */
  fadeDone(_e: {
    toState: string;
  }): void;
  scrollTop(): void;
  private updateOverlayState;
  /**
   * Emits `clrModalOpenChange(false)` after the closing render, once the dialog is removed and the focus trap has given
   * the focus back, so that a handler can move the focus elsewhere.
   * Once per closing, and not when the modal was not rendered, opens again in between, or is destroyed.
   */
  private notifyClosing;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrModal, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrModal, "clr-modal", never, {
    "stopClose": {
      "alias": "clrModalPreventClose";
      "required": false;
    };
    "bypassScrollService": {
      "alias": "clrModalOverrideScrollService";
      "required": false;
    };
    "inOverlay": {
      "alias": "clrModalInOverlay";
      "required": false;
    };
    "closable": {
      "alias": "clrModalClosable";
      "required": false;
    };
    "closeButtonAriaLabel": {
      "alias": "clrModalCloseButtonAriaLabel";
      "required": false;
    };
    "size": {
      "alias": "clrModalSize";
      "required": false;
    };
    "staticBackdrop": {
      "alias": "clrModalStaticBackdrop";
      "required": false;
    };
    "skipAnimation": {
      "alias": "clrModalSkipAnimation";
      "required": false;
    };
    "labelledBy": {
      "alias": "clrModalLabelledById";
      "required": false;
    };
    "_open": {
      "alias": "clrModalOpen";
      "required": false;
    };
  }, {
    "_openChanged": "clrModalOpenChange";
    "altClose": "clrModalAlternateClose";
  }, ["modalContentTemplate"], [".leading-button", ".modal-title", ".modal-body", ".modal-footer"], false, never>;
}
/**
 * Allows modal overflow area to be scrollable via keyboard.
 * The modal body will focus with keyboard navigation only.
 * This allows inner focusable items to be focused without
 * the overflow scroll being focused.
 */
export declare class ClrModalBody implements OnDestroy {
  private readonly renderer;
  private readonly host;
  private tabindex;
  private unlisteners;
  private observer;
  constructor(renderer: Renderer2, host: ElementRef<HTMLElement>, ngZone: NgZone);
  ngOnDestroy(): void;
  private addTabIndex;
  private removeTabIndex;
  private addOrRemoveTabIndex;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrModalBody, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrModalBody, ".modal-body", never, {}, {}, never, never, false, never>;
}
export declare class ClrModalHostComponent {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrModalHostComponent, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrModalHostComponent, "[clrModalHost]", never, {}, {}, never, ["*"], false, never>;
}
export declare const CLR_MODAL_DIRECTIVES: Type<any>[];
export declare class ClrModalModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrModalModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrModalModule, [typeof ClrModal, typeof ClrModalBody, typeof ClrModalHostComponent], [typeof i4.CommonModule, typeof i5.CdkTrapFocusModule, typeof i6.ClrIcon], [typeof ClrModal, typeof ClrModalBody, typeof ClrModalHostComponent, typeof i6.ClrIcon]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrModalModule>;
}
export declare class ClrSidePanel implements OnInit, OnDestroy {
  private element;
  private configuration;
  commonStrings: ClrCommonStringsService;
  openChange: EventEmitter<boolean>;
  altClose: EventEmitter<boolean>;
  /** A custom label; the default reads the common strings, so that it follows localize(). */
  private readonly closeButtonAriaLabelState;
  private readonly skipAnimationState;
  private readonly labelledByState;
  private readonly staticBackdropState;
  private readonly closableState;
  private readonly preventCloseState;
  private readonly isPinnable;
  private readonly openState;
  private readonly sizeState;
  private readonly positionState;
  /** Whether the panel is pinned: a signal, so that togglePinned() also renders when called from code. */
  private readonly isPinned;
  private _modal;
  constructor(element: ElementRef<HTMLElement>, configuration: ClrModalConfigurationService, commonStrings: ClrCommonStringsService);
  get closeButtonAriaLabel(): string;
  set closeButtonAriaLabel(value: string);
  get skipAnimation(): boolean;
  set skipAnimation(value: boolean);
  get labelledById(): string | null | undefined;
  set labelledById(value: string | null | undefined);
  get staticBackdrop(): boolean;
  set staticBackdrop(value: boolean);
  get closable(): boolean;
  set closable(value: boolean);
  get preventClose(): boolean;
  set preventClose(value: boolean);
  get _open(): boolean;
  set _open(open: boolean);
  get size(): string;
  set size(value: string);
  get position(): string;
  set position(position: string);
  get pinned(): boolean;
  set pinned(pinned: boolean);
  get clrSidePanelBackdrop(): boolean;
  set clrSidePanelBackdrop(backdrop: boolean);
  get clrSidePanelPinnable(): boolean;
  set clrSidePanelPinnable(pinnable: boolean);
  private get modal();
  private set modal(value);
  private get hostElement();
  private get bottomPositionCssClass();
  ngOnInit(): void;
  ngOnDestroy(): void;
  handleModalOpen(open: boolean): void;
  open(): void;
  close(): void;
  togglePinned(): void;
  private documentClick;
  private updateModalState;
  private cleanupPinnedClasses;
  private updatePinnedClasses;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrSidePanel, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrSidePanel, "clr-side-panel", never, {
    "closeButtonAriaLabel": {
      "alias": "clrSidePanelCloseButtonAriaLabel";
      "required": false;
    };
    "skipAnimation": {
      "alias": "clrSidePanelSkipAnimation";
      "required": false;
    };
    "labelledById": {
      "alias": "clrSidePanelLabelledById";
      "required": false;
    };
    "staticBackdrop": {
      "alias": "clrSidePanelStaticBackdrop";
      "required": false;
    };
    "closable": {
      "alias": "clrSidePanelClosable";
      "required": false;
    };
    "preventClose": {
      "alias": "clrSidePanelPreventClose";
      "required": false;
    };
    "_open": {
      "alias": "clrSidePanelOpen";
      "required": false;
    };
    "size": {
      "alias": "clrSidePanelSize";
      "required": false;
    };
    "position": {
      "alias": "clrSidePanelPosition";
      "required": false;
    };
    "pinned": {
      "alias": "clrSidePanelPinned";
      "required": false;
    };
    "clrSidePanelBackdrop": {
      "alias": "clrSidePanelBackdrop";
      "required": false;
    };
    "clrSidePanelPinnable": {
      "alias": "clrSidePanelPinnable";
      "required": false;
    };
  }, {
    "openChange": "clrSidePanelOpenChange";
    "altClose": "clrSidePanelAlternateClose";
  }, never, [".side-panel-title", ".side-panel-body", ".side-panel-footer"], false, never>;
}
export declare const CLR_SIDEPANEL_DIRECTIVES: Type<any>[];
export declare class ClrSidePanelModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrSidePanelModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrSidePanelModule, [typeof ClrSidePanel], [typeof i4.CommonModule, typeof i5.CdkTrapFocusModule, typeof i6.ClrIcon, typeof ClrModalModule], [typeof ClrSidePanel, typeof ClrModalModule, typeof i6.ClrIcon]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrSidePanelModule>;
}