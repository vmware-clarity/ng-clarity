/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { AfterContentInit, AfterViewInit, ChangeDetectorRef, DoCheck, ElementRef, EventEmitter, Injector, IterableDiffers, NgZone, OnDestroy, OnInit, QueryList, Renderer2, RendererFactory2, Signal, TemplateRef, TrackByFunction, ViewContainerRef } from "@angular/core";
import * as i9 from "@angular/forms";
import { AbstractControl, ControlValueAccessor, NgControl } from "@angular/forms";
import * as i12 from "@clr/angular/forms/common";
import { ClrAbstractContainer, ControlClassService, LayoutService, NgControlService, WrappedFormControl } from "@clr/angular/forms/common";
import * as i1 from "@clr/angular/popover/common";
import { ClrPopoverPosition, ClrPopoverService, ClrPopoverType } from "@clr/angular/popover/common";
import * as i11 from "@clr/angular/utils";
import { ClrCommonStringsService, ClrLoadingState, LoadingListener } from "@clr/angular/utils";
import { Observable } from "rxjs";
import * as i8 from "@angular/common";
import { NgForOfContext } from "@angular/common";
import * as i10 from "@clr/angular/icon";
import * as i14 from "@clr/angular/progress/spinner";
declare class ComboboxContainerService {
  labelOffset: number;
  labelText?: string;
  static ɵfac: i0.ɵɵFactoryDeclaration<ComboboxContainerService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ClrComboboxContainer extends ClrAbstractContainer implements AfterContentInit, AfterViewInit {
  private containerService;
  el: ElementRef<HTMLElement>;
  controlContainer: ElementRef<HTMLElement>;
  constructor(layoutService: LayoutService, controlClassService: ControlClassService, ngControlService: NgControlService, containerService: ComboboxContainerService, el: ElementRef<HTMLElement>);
  ngAfterContentInit(): void;
  ngAfterViewInit(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrComboboxContainer, [{
    optional: true;
  }, null, null, null, null]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrComboboxContainer, "clr-combobox-container", never, {}, {}, never, ["label", "clr-combobox", "clr-control-helper", "clr-control-error", "clr-control-success"], false, never>;
}
export type ClrComboboxIdentityFunction<T> = (item: T) => any;
export type ClrComboboxResolverFunction<T> = (input: string) => T;
declare abstract class ComboboxModel<T, M = T | T[] | null | undefined> {
  displayField?: string;
  private readonly _model;
  private readonly _identityFn;
  get model(): M;
  set model(model: M);
  get identityFn(): ClrComboboxIdentityFunction<T>;
  set identityFn(identityFn: ClrComboboxIdentityFunction<T>);
  abstract containsItem(item: T): boolean;
  abstract select(item: T): void;
  abstract unselect(item: T): void;
  abstract toString(displayField?: string, index?: number): string;
  abstract isEmpty(): boolean;
  abstract pop(): T | null | undefined;
}
export declare class ClrOptionSelected<T> {
  template: TemplateRef<{
    $implicit: T;
  }>;
  selected?: T;
  constructor(template: TemplateRef<{
    $implicit: T;
  }>);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrOptionSelected<any>, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrOptionSelected<any>, "[clrOptionSelected]", never, {
    "selected": {
      "alias": "clrOptionSelected";
      "required": false;
    };
  }, {}, never, never, false, never>;
}
declare class OptionSelectionService<T> {
  inputChanged: Observable<string>;
  showAllOptions: boolean;
  private readonly _loading;
  private readonly _editable;
  private readonly _showSelectAll;
  private readonly _selectionModel;
  private readonly _currentInput;
  private readonly _displayField;
  private _inputChanged;
  private _selectionChanged;
  private _selectAllRequested;
  constructor();
  get loading(): boolean;
  set loading(value: boolean);
  get editable(): boolean;
  set editable(value: boolean);
  get showSelectAll(): boolean;
  set showSelectAll(value: boolean);
  get selectionModel(): ComboboxModel<T>;
  set selectionModel(model: ComboboxModel<T>);
  get displayField(): string | undefined;
  set displayField(value: string | undefined);
  get currentInput(): string;
  set currentInput(input: string);
  get selectionChanged(): Observable<ComboboxModel<T>>;
  get multiselectable(): boolean;
  get identityFn(): ClrComboboxIdentityFunction<T>;
  set identityFn(value: ClrComboboxIdentityFunction<T>);
  get selectAllRequested(): Observable<void>;
  requestSelectAll(): void;
  editableResolver: ClrComboboxResolverFunction<T> | undefined;
  select(item: T | null | undefined): void;
  toggle(item: T | null | undefined): void;
  selectMany(items: T[]): void;
  unselectMany(items: T[]): void;
  unselect(item: T): void;
  /**
   * Checks whether all given items are currently selected, using identityFn for comparison.
   */
  containsAll(items: T[]): boolean;
  setSelectionValue(value: T | T[] | null | undefined): void;
  private _identityFn;
  private valuesEqualByIdentity;
  static ɵfac: i0.ɵɵFactoryDeclaration<OptionSelectionService<any>, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
declare class SingleSelectComboboxModel<T> extends ComboboxModel<T, T | null | undefined> {
  containsItem(item: T): boolean;
  select(item: T): void;
  unselect(item: T): void;
  isEmpty(): boolean;
  pop(): T | null | undefined;
  toString(displayField?: string): string;
}
declare class PseudoFocusModel<T> extends SingleSelectComboboxModel<T> {
  select(item: T): void;
}
declare class ComboboxFocusHandler<T> implements OnDestroy {
  private popoverService;
  private selectionService;
  private platformId;
  pseudoFocus: PseudoFocusModel<OptionData<T>>;
  private readonly subscriptions;
  private readonly focusRequests;
  private readonly unlisteners;
  private renderer;
  private _trigger;
  private _listbox;
  private _textInput;
  private optionData;
  constructor(rendererFactory: RendererFactory2, popoverService: ClrPopoverService, selectionService: OptionSelectionService<T>, platformId: any);
  get trigger(): HTMLElement;
  set trigger(el: HTMLElement);
  get listbox(): HTMLElement;
  set listbox(el: HTMLElement);
  get textInput(): HTMLElement;
  set textInput(el: HTMLElement);
  ngOnDestroy(): void;
  focusInput(): void;
  scheduleFocusFirstActive(): void;
  focusFirstActive(): void;
  addOptionValues(options: OptionData<T>[]): void;
  focusOption(option: OptionData<T>): void;
  private handleFocusSubscription;
  private moveFocusTo;
  private openAndMoveTo;
  private handleTextInput;
  private scrollIntoSelectedModel;
  private preventViewportScrolling;
  private addFocusOnBlurListener;
  private focusOutOfComponent;
  static ɵfac: i0.ɵɵFactoryDeclaration<ComboboxFocusHandler<any>, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
declare class OptionData<T> {
  id: string | null;
  value: T | null;
  el: HTMLElement;
  constructor(id: string | null, value: T | null);
  equals(other: OptionData<T> | null | undefined): boolean;
}
export declare class ClrCombobox<T> extends WrappedFormControl<ClrComboboxContainer> implements ControlValueAccessor, LoadingListener, AfterContentInit {
  control: NgControl;
  protected renderer: Renderer2;
  protected el: ElementRef<HTMLElement>;
  optionSelectionService: OptionSelectionService<T>;
  commonStrings: ClrCommonStringsService;
  private popoverService;
  private containerService;
  private platformId;
  private focusHandler;
  private cdr;
  private zone;
  private container;
  clrInputChange: EventEmitter<string>;
  clrOpenChange: import("rxjs").Observable<boolean>;
  /**
   * This output should be used to set up a live region using aria-live and populate it with updates that reflect each combobox change.
   */
  clrSelectionChange: import("rxjs").Observable<ComboboxModel<T, T | T[] | null | undefined>>;
  textbox: ElementRef<HTMLInputElement>;
  trigger: ElementRef<HTMLButtonElement>;
  truncationButton: ElementRef;
  wrapper: ElementRef;
  calculationPills: QueryList<ElementRef<HTMLElement>>;
  focused: boolean;
  popoverPosition: ClrPopoverPosition;
  protected index: number;
  protected popoverType: ClrPopoverType;
  protected containerWidth: number | null;
  private readonly _selectionExpanded;
  private readonly _calculatedLimit;
  private readonly _shouldCalculate;
  private readonly _isTotalSelection;
  private resizeObserver?;
  private readonly renderInjector;
  private containerWidthChange;
  private readonly options;
  private readonly _optionSelected;
  private readonly _placeholder;
  private readonly _controlState;
  private readonly _searchText;
  private onTouchedCallback?;
  private onChangeCallback?;
  constructor(vcr: ViewContainerRef, injector: Injector, control: NgControl, renderer: Renderer2, el: ElementRef<HTMLElement>, optionSelectionService: OptionSelectionService<T>, commonStrings: ClrCommonStringsService, popoverService: ClrPopoverService, containerService: ComboboxContainerService, platformId: any, focusHandler: ComboboxFocusHandler<T>, cdr: ChangeDetectorRef, zone: NgZone, container: ClrComboboxContainer);
  get placeholder(): string;
  set placeholder(placeholder: string);
  get optionSelected(): ClrOptionSelected<T> | undefined;
  set optionSelected(optionSelected: ClrOptionSelected<T> | undefined);
  get showSelectAll(): boolean;
  set showSelectAll(value: boolean);
  get editable(): boolean;
  set editable(value: boolean);
  set editableResolver(value: ClrComboboxResolverFunction<T> | undefined);
  set identityFn(value: ClrComboboxIdentityFunction<T>);
  get multiSelect(): boolean | string;
  set multiSelect(value: boolean | string);
  get id(): string;
  set id(id: string);
  get searchText(): string;
  set searchText(text: string);
  get openState(): boolean;
  get multiSelectModel(): T[] | null | undefined;
  get ariaControls(): string | undefined;
  get ariaOwns(): string | undefined;
  get ariaDescribedBySelection(): string;
  get displayField(): string | undefined;
  get showAllText(): string;
  get allSelectedText(): string;
  get showIndividualPills(): boolean;
  get showTruncationToggle(): boolean;
  protected get selectionExpanded(): boolean;
  protected set selectionExpanded(value: boolean);
  protected get calculatedLimit(): number | undefined;
  protected set calculatedLimit(value: number | undefined);
  protected get shouldCalculate(): boolean;
  protected set shouldCalculate(value: boolean);
  protected get isTotalSelection(): boolean;
  protected set isTotalSelection(value: boolean);
  /**
   * The state of this element's own control, with or without a container.
   */
  protected get controlState(): Signal<Pick<AbstractControl, 'disabled' | 'invalid' | 'touched'>>;
  private get disabled();
  ngAfterContentInit(): void;
  ngAfterViewInit(): void;
  ngDoCheck(): void;
  ngOnDestroy(): void;
  clearSelection(): void;
  onKeyUp(event: KeyboardEvent): void;
  inputId(): string;
  loadingStateChange(state: ClrLoadingState): void;
  unselect(item: T): void;
  onBlur(event: FocusEvent): void;
  onFocus(): void;
  onChange(): void;
  getSelectionAriaLabel(): string;
  focusFirstActive(): void;
  writeValue(value: T | T[]): void;
  registerOnTouched(onTouched: any): void;
  registerOnChange(onChange: any): void;
  getActiveDescendant(): string | null | undefined;
  setDisabledState(): void;
  onWrapperClick(event: MouseEvent): void;
  toggleSelectionExpand(): void;
  private initialiseObserver;
  private refreshControlState;
  private calculateLimit;
  private applyLimit;
  private updateTotalSelection;
  private initializeSubscriptions;
  private updateInputValue;
  private updateControlValue;
  private getDisplayNames;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrCombobox<any>, [null, null, {
    optional: true;
    self: true;
  }, null, null, null, null, null, {
    optional: true;
  }, null, null, null, null, {
    optional: true;
    host: true;
  }]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrCombobox<any>, "clr-combobox", never, {
    "placeholder": {
      "alias": "placeholder";
      "required": false;
    };
    "showSelectAll": {
      "alias": "showSelectAll";
      "required": false;
    };
    "editable": {
      "alias": "clrEditable";
      "required": false;
    };
    "editableResolver": {
      "alias": "clrEditableResolverFn";
      "required": false;
    };
    "identityFn": {
      "alias": "clrComboboxIdentityFn";
      "required": false;
    };
    "multiSelect": {
      "alias": "clrMulti";
      "required": false;
    };
  }, {
    "clrInputChange": "clrInputChange";
    "clrOpenChange": "clrOpenChange";
    "clrSelectionChange": "clrSelectionChange";
  }, ["options", "optionSelected"], ["*"], false, [{
    directive: typeof i1.ClrPopoverHostDirective;
    inputs: {};
    outputs: {};
  }]>;
  static ngAcceptInputType_showSelectAll: unknown;
}
export declare class ClrOption<T> implements OnInit {
  elRef: ElementRef<HTMLElement>;
  commonStrings: ClrCommonStringsService;
  private focusHandler;
  private optionSelectionService;
  optionProxy: OptionData<T>;
  private readonly _id;
  private readonly _value;
  constructor(elRef: ElementRef<HTMLElement>, commonStrings: ClrCommonStringsService, focusHandler: ComboboxFocusHandler<T>, optionSelectionService: OptionSelectionService<T>);
  get optionId(): string;
  set optionId(id: string);
  get value(): T;
  set value(value: T);
  get selected(): boolean;
  get focusClass(): boolean;
  ngOnInit(): void;
  onClick(event: MouseEvent): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrOption<any>, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrOption<any>, "clr-option", never, {
    "optionId": {
      "alias": "id";
      "required": false;
    };
    "value": {
      "alias": "clrValue";
      "required": false;
    };
  }, {}, never, ["*"], false, never>;
}
export declare const SELECT_ALL_ID = "select-all-id";
export declare class ClrOptions<T> implements AfterViewInit, LoadingListener, OnDestroy {
  optionSelectionService: OptionSelectionService<T>;
  id: number;
  el: ElementRef<HTMLElement>;
  commonStrings: ClrCommonStringsService;
  private focusHandler;
  private popoverService;
  private document;
  loading: boolean;
  _items: QueryList<ClrOption<T>>;
  private subscriptions;
  private _selectAllOption;
  private readonly options;
  private readonly _optionsId;
  constructor(optionSelectionService: OptionSelectionService<T>, id: number, el: ElementRef<HTMLElement>, commonStrings: ClrCommonStringsService, focusHandler: ComboboxFocusHandler<T>, popoverService: ClrPopoverService, parentHost: ElementRef<HTMLElement>, document: any);
  get optionsId(): string;
  set optionsId(id: string);
  set selectAllBtn(value: ElementRef);
  get items(): QueryList<ClrOption<T>>;
  set items(items: QueryList<ClrOption<T>>);
  /**
   * Tests if the list of options is empty, meaning it doesn't contain any items
   */
  get emptyOptions(): boolean;
  get editable(): boolean;
  get noResultsElementId(): string;
  get showSelectAll(): boolean;
  get allVisibleSelected(): boolean;
  get isSelectAllFocused(): boolean;
  toggleSelectAll(event?: Event | null): void;
  ngAfterViewInit(): void;
  ngOnDestroy(): void;
  searchText(input: string): string;
  loadingStateChange(state: ClrLoadingState): void;
  private updateFocusableItems;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrOptions<any>, [null, null, null, null, null, null, {
    optional: true;
  }, null]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrOptions<any>, "clr-options", never, {
    "optionsId": {
      "alias": "id";
      "required": false;
    };
  }, {}, ["items"], ["*"], false, never>;
}
export declare class ClrOptionItems<T> implements DoCheck, OnDestroy {
  template: TemplateRef<NgForOfContext<T>>;
  private differs;
  private optionService;
  private iterableProxy;
  private _rawItems?;
  private filteredItems?;
  private subscriptions;
  private filter;
  private _filterField;
  private differ;
  constructor(template: TemplateRef<NgForOfContext<T>>, differs: IterableDiffers, optionService: OptionSelectionService<T>, vcr: ViewContainerRef);
  set rawItems(items: T[]);
  set trackBy(value: TrackByFunction<T>);
  set field(field: string | null | undefined);
  get hasResults(): number | undefined;
  ngDoCheck(): void;
  ngOnDestroy(): void;
  private updateItems;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrOptionItems<any>, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrOptionItems<any>, "[clrOptionItems][clrOptionItemsOf]", never, {
    "rawItems": {
      "alias": "clrOptionItemsOf";
      "required": false;
    };
    "trackBy": {
      "alias": "clrOptionItemsTrackBy";
      "required": false;
    };
    "field": {
      "alias": "clrOptionItemsField";
      "required": false;
    };
  }, {}, never, never, false, never>;
}
export declare class ClrOptionGroup<T> {
  protected clrOptionItems: ClrOptionItems<T>;
  protected labelId: string;
  private readonly _label;
  get label(): string;
  set label(label: string);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrOptionGroup<any>, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrOptionGroup<any>, "clr-option-group", never, {
    "label": {
      "alias": "clrOptionGroupLabel";
      "required": false;
    };
  }, {}, ["clrOptionItems"], ["*"], false, never>;
}
export declare class ClrComboboxModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrComboboxModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrComboboxModule, [typeof ClrCombobox, typeof ClrComboboxContainer, typeof ClrOptions, typeof ClrOption, typeof ClrOptionGroup, typeof ClrOptionSelected, typeof ClrOptionItems], [typeof i8.CommonModule, typeof i9.FormsModule, typeof i10.ClrIcon, typeof i11.ClrKeyFocusModule, typeof i12.ClrCommonFormsModule, typeof i11.ClrConditionalModule, typeof i1.ClrPopoverCommonModule, typeof i14.ClrSpinnerModule], [typeof i12.ClrCommonFormsModule, typeof ClrCombobox, typeof ClrComboboxContainer, typeof ClrOptions, typeof ClrOption, typeof ClrOptionGroup, typeof ClrOptionSelected, typeof i11.ClrConditionalModule, typeof ClrOptionItems]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrComboboxModule>;
}
export {};