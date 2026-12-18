/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { DoCheck, ElementRef, InjectionToken, Injector, OnDestroy, OnInit, QueryList, Renderer2, TemplateRef, Type, ViewContainerRef } from "@angular/core";
import { NgControl } from "@angular/forms";
import { Observable, Subscription } from "rxjs";
import * as i11 from "@angular/common";
import * as i12 from "@clr/angular/icon";
/**
 * @TODO No idea why I need to use provideIn .. without I'm getting error that
 * ContainerIdService is not defined - But this must be optional service!?
 *
 * There is something wrong - will come back to investigate it when I have more time
 *
 */
export declare class ContainerIdService {
  private _id;
  private _idChange;
  get id(): string;
  set id(value: string);
  get idChange(): Observable<string>;
  static ɵfac: i0.ɵɵFactoryDeclaration<ContainerIdService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ControlIdService {
  private _id;
  private _idChange;
  get id(): string;
  set id(value: string);
  get idChange(): Observable<string>;
  static ɵfac: i0.ɵɵFactoryDeclaration<ControlIdService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
declare abstract class ClrAbstractControl {
  protected controlIdService: ControlIdService;
  protected containerIdService: ContainerIdService;
  /**
   * Hold the suffix for the ID
   */
  controlIdSuffix: string;
  protected constructor(controlIdService: ControlIdService, containerIdService: ContainerIdService);
  get id(): string | null;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrAbstractControl, [{
    optional: true;
  }, {
    optional: true;
  }]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrAbstractControl, never, never, {}, {}, never, never, true, never>;
}
export declare class ClrControlError extends ClrAbstractControl {
  protected controlIdService: ControlIdService;
  protected containerIdService: ContainerIdService;
  controlIdSuffix: string;
  constructor(controlIdService: ControlIdService, containerIdService: ContainerIdService);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrControlError, [{
    optional: true;
  }, {
    optional: true;
  }]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrControlError, "clr-control-error", never, {}, {}, never, ["*"], false, never>;
}
export declare class ClrControlHelper extends ClrAbstractControl {
  protected controlIdService: ControlIdService;
  protected containerIdService: ContainerIdService;
  controlIdSuffix: string;
  constructor(controlIdService: ControlIdService, containerIdService: ContainerIdService);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrControlHelper, [{
    optional: true;
  }, {
    optional: true;
  }]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrControlHelper, "clr-control-helper", never, {}, {}, never, ["*"], false, never>;
}
export declare class ClrControlSuccess extends ClrAbstractControl {
  protected controlIdService: ControlIdService;
  protected containerIdService: ContainerIdService;
  controlIdSuffix: string;
  constructor(controlIdService: ControlIdService, containerIdService: ContainerIdService);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrControlSuccess, [{
    optional: true;
  }, {
    optional: true;
  }]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrControlSuccess, "clr-control-success", never, {}, {}, never, ["*"], false, never>;
}
export declare enum ClrFormLayout {
  VERTICAL = "vertical",
  HORIZONTAL = "horizontal",
  COMPACT = "compact"
}
export declare class LayoutService {
  readonly minLabelSize = 1;
  readonly maxLabelSize = 12;
  private layoutValues;
  private readonly _layout;
  private readonly _labelSize;
  get layout(): ClrFormLayout | string;
  set layout(layout: ClrFormLayout | string);
  get labelSize(): number;
  set labelSize(size: number);
  get layoutClass(): string;
  isVertical(): boolean;
  isHorizontal(): boolean;
  isCompact(): boolean;
  isValid(layout: string): boolean;
  labelSizeIsValid(labelSize: number): boolean;
  static ɵfac: i0.ɵɵFactoryDeclaration<LayoutService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export interface Helpers {
  show?: boolean;
  showInvalid?: boolean;
  showValid?: boolean;
  showHelper?: boolean;
}
export declare class NgControlService implements OnDestroy {
  container?: ClrAbstractContainer;
  private readonly _controls;
  private _controlsChanges;
  private readonly eventsSubscription;
  get controls(): NgControl[];
  get controlsChanges(): Observable<NgControl[]>;
  get hasMultipleControls(): boolean;
  addControl(control: NgControl): void;
  emitControlsChange(controls: NgControl[]): void;
  ngOnDestroy(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<NgControlService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ClrControlLabel implements OnInit, OnDestroy {
  private controlIdService;
  private layoutService;
  private ngControlService;
  private renderer;
  private el;
  idInput?: string;
  private signpost?;
  private enableGrid;
  private subscriptions;
  private readonly _idAttr;
  private readonly _forAttr;
  constructor(controlIdService: ControlIdService, layoutService: LayoutService, ngControlService: NgControlService, renderer: Renderer2, el: ElementRef<HTMLLabelElement>);
  get idAttr(): string | undefined;
  set idAttr(id: string | undefined);
  get forAttr(): string | undefined;
  set forAttr(id: string | undefined);
  get labelText(): string;
  ngOnInit(): void;
  ngOnDestroy(): void;
  disableGrid(): void;
  /**
   * Allowing signposts inside labels to work without disabling default behavior. <label> is spreading a click event to its children so signposts get
   * automatically closed once clicked inside a <label>.
   * @param event
   */
  private onClick;
  private preventDefaultOnSignpostTarget;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrControlLabel, [{
    optional: true;
  }, {
    optional: true;
  }, {
    optional: true;
  }, null, null]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrControlLabel, "label", never, {
    "idInput": {
      "alias": "id";
      "required": false;
    };
    "forAttr": {
      "alias": "for";
      "required": false;
    };
  }, {}, ["signpost"], never, false, never>;
}
export declare class ControlClassService {
  private layoutService;
  className: string;
  constructor(layoutService: LayoutService);
  controlClass(state: string | null, grid?: boolean, additional?: string): string;
  initControlClass(renderer: Renderer2, element: HTMLElement): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ControlClassService, [{
    optional: true;
  }]>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare abstract class ClrAbstractContainer implements OnDestroy {
  protected layoutService: LayoutService;
  protected controlClassService: ControlClassService;
  protected ngControlService: NgControlService;
  protected subscriptions: Subscription[];
  private readonly labelQuery;
  private readonly successQuery;
  private readonly errorQuery;
  private readonly helperQuery;
  private readonly touched;
  private readonly state;
  constructor(layoutService: LayoutService, controlClassService: ControlClassService, ngControlService: NgControlService);
  /**
   * Templates and computeds that read it follow each control's status and touched state.
   */
  get controls(): NgControl[];
  get label(): ClrControlLabel;
  get controlSuccessComponent(): ClrControlSuccess;
  get controlErrorComponent(): ClrControlError;
  get controlHelperComponent(): ClrControlHelper;
  /**
   * The first control. Templates that read it follow its status and touched state.
   */
  get control(): NgControl;
  /**
   * @NOTE
   * Helper control is a bit different than the others, it must be always visible:
   *   -  Labels and instructions must always accompany forms and are persistent.
   *   -  The recommendation here is to always have helper text or anything instructions visible.
   *   -  The expectation is to have error text + helper text in the errored state. this way all users will have the helper text information always available.
   */
  get showHelper(): boolean;
  /**
   * We gonna set the helper control state, after all or most of the components
   * are ready - also this will trigger some initial flows into wrappers and controls,
   * like locating IDs  and setting  attributes.
   */
  get helpers(): {
    show: boolean;
    showInvalid: boolean;
    showHelper: boolean;
    showValid: boolean;
  };
  get showValid(): boolean;
  get showInvalid(): boolean;
  protected get successMessagePresent(): boolean;
  protected get errorMessagePresent(): boolean;
  ngOnDestroy(): void;
  controlClass(): string;
  addGrid(): boolean;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrAbstractContainer, [{
    optional: true;
  }, null, null]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrAbstractContainer, never, never, {}, {}, ["labelQuery", "successQuery", "errorQuery", "helperQuery"], never, true, never>;
}
declare enum CONTROL_STATE {
  VALID = "VALID",
  INVALID = "INVALID"
}
export declare abstract class AbstractIfState {
  protected ngControlService: NgControlService;
  protected state: CONTROL_STATE | undefined;
  protected displayedContent: boolean;
  protected controls: NgControl[] | undefined;
  protected constructor(ngControlService: NgControlService);
  protected handleState(_state: any): void;
  private getControlStatusChangesObservable;
  static ɵfac: i0.ɵɵFactoryDeclaration<AbstractIfState, [{
    optional: true;
  }]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<AbstractIfState, never, never, {}, {}, never, never, true, never>;
}
export declare class ClrIfError extends AbstractIfState {
  private template;
  private container;
  private _error;
  private embeddedViewRef;
  constructor(ngControlService: NgControlService, template: TemplateRef<any>, container: ViewContainerRef);
  get error(): string;
  set error(value: string | null | undefined);
  /**
   * @param state CONTROL_STATE
   */
  protected handleState(state: CONTROL_STATE | undefined): void;
  private displayError;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrIfError, [{
    optional: true;
  }, null, null]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrIfError, "[clrIfError]", never, {
    "error": {
      "alias": "clrIfError";
      "required": false;
    };
  }, {}, never, never, false, never>;
}
export declare class ClrIfSuccess extends AbstractIfState {
  private template;
  private container;
  constructor(ngControlService: NgControlService, template: TemplateRef<any>, container: ViewContainerRef);
  /**
   * @param state CONTROL_STATE
   */
  protected handleState(state: CONTROL_STATE): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrIfSuccess, [{
    optional: true;
  }, null, null]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrIfSuccess, "[clrIfSuccess]", never, {}, {}, never, never, false, never>;
}
export declare class MarkControlService {
  private _touched;
  get touchedChange(): Observable<void>;
  markAsTouched(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<MarkControlService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ClrForm {
  layoutService: LayoutService;
  private markControlService;
  labels: QueryList<ClrControlLabel>;
  constructor(layoutService: LayoutService, markControlService: MarkControlService);
  set labelSize(size: number | string);
  onFormSubmit(): void;
  markAsTouched(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrForm, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrForm, "[clrForm]", never, {
    "labelSize": {
      "alias": "clrLabelSize";
      "required": false;
    };
  }, {}, ["labels"], never, false, never>;
}
export declare class ClrLayout implements OnInit {
  layoutService: LayoutService;
  layout: ClrFormLayout | string;
  constructor(layoutService: LayoutService);
  ngOnInit(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrLayout, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrLayout, "[clrForm][clrLayout]", never, {
    "layout": {
      "alias": "clrLayout";
      "required": false;
    };
  }, {}, never, never, false, never>;
}
export declare class ClrControlContainer extends ClrAbstractContainer {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrControlContainer, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrControlContainer, "clr-control-container", never, {}, {}, never, ["label", "*", "clr-control-helper", "clr-control-error", "clr-control-success"], false, never>;
}
export declare enum CHANGE_KEYS {
  FORM = "form",
  MODEL = "model"
}
export declare class WrappedFormControl<W> implements OnInit, DoCheck, OnDestroy {
  protected vcr: ViewContainerRef;
  protected wrapperType: Type<W>;
  private ngControl;
  protected renderer: Renderer2;
  protected el: ElementRef<HTMLElement>;
  _id: string;
  protected controlIdService: ControlIdService;
  protected ngControlService: NgControlService | null;
  protected index: number;
  protected subscriptions: Subscription[];
  private controlClassService;
  private markControlService;
  private containerIdService;
  private _containerInjector;
  private differs;
  private differ;
  private lastStatus;
  private lastTouched;
  constructor(vcr: ViewContainerRef, wrapperType: Type<W>, injector: Injector, ngControl: NgControl | null, renderer: Renderer2, el: ElementRef<HTMLElement>);
  get id(): string;
  set id(value: string);
  private get ariaDescribedById();
  ngOnInit(): void;
  ngDoCheck(): void;
  ngOnDestroy(): void;
  triggerValidation(): void;
  protected getProviderFromContainer<T>(token: Type<T> | InjectionToken<T>, notFoundValue?: T): T;
  private injectControlClassService;
  private triggerDoCheck;
  private followSilentChanges;
  private markAsTouched;
  static ɵfac: i0.ɵɵFactoryDeclaration<WrappedFormControl<any>, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<WrappedFormControl<any>, never, never, {
    "id": {
      "alias": "id";
      "required": false;
    };
  }, {}, never, never, true, never>;
}
export declare class ClrControl extends WrappedFormControl<ClrControlContainer> {
  protected index: number;
  constructor(vcr: ViewContainerRef, injector: Injector, control: NgControl, renderer: Renderer2, el: ElementRef<HTMLElement>);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrControl, [null, null, {
    optional: true;
    self: true;
  }, null, null]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrControl, "[clrControl]", never, {}, {}, never, never, false, never>;
}
export declare class ClrCommonFormsModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrCommonFormsModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrCommonFormsModule, [typeof ClrControlLabel, typeof ClrControlError, typeof ClrControlSuccess, typeof ClrControlHelper, typeof ClrIfError, typeof ClrIfSuccess, typeof ClrForm, typeof ClrLayout, typeof ClrControlContainer, typeof ClrControl], [typeof i11.CommonModule, typeof i12.ClrIcon], [typeof ClrControlLabel, typeof ClrControlError, typeof ClrControlSuccess, typeof ClrControlHelper, typeof ClrIfError, typeof ClrIfSuccess, typeof ClrForm, typeof ClrLayout, typeof ClrControlContainer, typeof ClrControl, typeof i12.ClrIcon]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrCommonFormsModule>;
}
export declare class FormsFocusService {
  private _focused;
  get focusChange(): Observable<boolean>;
  set focused(state: boolean);
  static ɵfac: i0.ɵɵFactoryDeclaration<FormsFocusService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export {};