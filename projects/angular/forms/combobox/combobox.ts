/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isPlatformBrowser } from '@angular/common';
import {
  AfterContentInit,
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChild,
  contentChild,
  ElementRef,
  EventEmitter,
  Host,
  HostListener,
  Inject,
  inject,
  Injector,
  Input,
  NgZone,
  Optional,
  Output,
  PLATFORM_ID,
  QueryList,
  Renderer2,
  Self,
  Signal,
  signal,
  ViewChild,
  ViewChildren,
  ViewContainerRef,
} from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { ControlState, WrappedFormControl } from '@clr/angular/forms/common';
import {
  ClrPopoverHostDirective,
  ClrPopoverPosition,
  ClrPopoverService,
  ClrPopoverType,
} from '@clr/angular/popover/common';
import {
  ClrCommonStringsService,
  ClrLoadingState,
  FOCUS_SERVICE_PROVIDER,
  IF_ACTIVE_ID_PROVIDER,
  Keys,
  LoadingListener,
} from '@clr/angular/utils';
import { debounceTime, Subject } from 'rxjs';

import { ClrComboboxContainer } from './combobox-container';
import { ClrComboboxIdentityFunction, ClrComboboxResolverFunction, ComboboxModel } from './model/combobox.model';
import { MultiSelectComboboxModel } from './model/multi-select-combobox.model';
import { SingleSelectComboboxModel } from './model/single-select-combobox.model';
import { ClrOptionSelected } from './option-selected.directive';
import { ClrOptions } from './options';
import { ComboboxContainerService } from './providers/combobox-container.service';
import { COMBOBOX_FOCUS_HANDLER_PROVIDER, ComboboxFocusHandler } from './providers/combobox-focus-handler.service';
import { OptionSelectionService } from './providers/option-selection.service';

const NO_COMBOBOX_CONTROL_STATE: Pick<ControlState, 'disabled' | 'invalid' | 'touched'> = {
  disabled: false,
  invalid: false,
  touched: false,
};

@Component({
  selector: 'clr-combobox',
  templateUrl: './combobox.html',
  providers: [
    OptionSelectionService,
    { provide: LoadingListener, useExisting: ClrCombobox },
    IF_ACTIVE_ID_PROVIDER,
    FOCUS_SERVICE_PROVIDER,
    COMBOBOX_FOCUS_HANDLER_PROVIDER,
  ],
  hostDirectives: [ClrPopoverHostDirective],
  host: {
    '[class.aria-required]': 'true',
    '[class.clr-combobox]': 'true',
    '[class.clr-combobox-disabled]': 'controlState().disabled',
  },
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrCombobox<T>
  extends WrappedFormControl<ClrComboboxContainer>
  implements ControlValueAccessor, LoadingListener, AfterContentInit
{
  @Output('clrInputChange') clrInputChange = new EventEmitter<string>(false);
  @Output('clrOpenChange') clrOpenChange = this.popoverService.openChange;

  /**
   * This output should be used to set up a live region using aria-live and populate it with updates that reflect each combobox change.
   */
  @Output('clrSelectionChange') clrSelectionChange = this.optionSelectionService.selectionChanged;

  @ViewChild('textboxInput') textbox!: ElementRef<HTMLInputElement>;
  @ViewChild('trigger') trigger!: ElementRef<HTMLButtonElement>;

  @ViewChild('truncationButton') truncationButton!: ElementRef;
  @ViewChild('wrapper', { static: true }) wrapper!: ElementRef;
  @ViewChildren('pill') calculationPills!: QueryList<ElementRef<HTMLElement>>;

  focused = false;

  popoverPosition = ClrPopoverPosition.BOTTOM_LEFT;

  protected override index = 1;

  protected popoverType = ClrPopoverType.DROPDOWN;

  protected containerWidth: number | null = null;
  // Backed by signals so the OnPush view follows them; the plain accessors keep the pre-signal member shapes.
  private readonly _selectionExpanded = signal(false);
  private readonly _calculatedLimit = signal<number | undefined>(undefined);
  private readonly _shouldCalculate = signal(true);
  private readonly _isTotalSelection = signal(false);

  private resizeObserver?: ResizeObserver;
  private readonly renderInjector = inject(Injector);
  private containerWidthChange = new Subject();
  // Signal queries, so this OnPush view follows projected content that is added or removed later.
  private readonly options = contentChild<ClrOptions<T>>(ClrOptions);
  private readonly _optionSelected = signal<ClrOptionSelected<T> | undefined>(undefined);
  private readonly _placeholder = signal('');

  private readonly _controlState = signal(NO_COMBOBOX_CONTROL_STATE);

  private readonly _searchText = signal('');
  private onTouchedCallback?: () => any;
  private onChangeCallback?: (model: T | T[] | null | undefined) => any;

  constructor(
    vcr: ViewContainerRef,
    injector: Injector,
    @Self()
    @Optional()
    public control: NgControl,
    protected override renderer: Renderer2,
    protected override el: ElementRef<HTMLElement>,
    public optionSelectionService: OptionSelectionService<T>,
    public commonStrings: ClrCommonStringsService,
    private popoverService: ClrPopoverService,
    @Optional() private containerService: ComboboxContainerService,
    @Inject(PLATFORM_ID) private platformId: any,
    private focusHandler: ComboboxFocusHandler<T>,
    private cdr: ChangeDetectorRef,
    private zone: NgZone,
    @Optional() @Host() private container: ClrComboboxContainer
  ) {
    super(vcr, ClrComboboxContainer, injector, control, renderer, el);
    if (control) {
      control.valueAccessor = this;
    }

    // default to SingleSelectComboboxModel, in case the optional input [ClrMulti] isn't used
    this.multiSelect = false;
  }

  @Input('placeholder')
  get placeholder(): string {
    return this._placeholder();
  }
  set placeholder(placeholder: string) {
    this._placeholder.set(placeholder);
  }

  @ContentChild(ClrOptionSelected)
  get optionSelected(): ClrOptionSelected<T> | undefined {
    return this._optionSelected();
  }
  set optionSelected(optionSelected: ClrOptionSelected<T> | undefined) {
    this._optionSelected.set(optionSelected);
  }

  @Input({ alias: 'showSelectAll', transform: booleanAttribute })
  get showSelectAll() {
    return this.optionSelectionService.showSelectAll;
  }
  set showSelectAll(value: boolean) {
    this.optionSelectionService.showSelectAll = value;
  }

  @Input('clrEditable')
  get editable() {
    return this.optionSelectionService.editable;
  }
  set editable(value: boolean) {
    this.optionSelectionService.editable = value;
  }

  @Input('clrEditableResolverFn')
  set editableResolver(value: ClrComboboxResolverFunction<T> | undefined) {
    this.optionSelectionService.editableResolver = value;
  }

  @Input('clrComboboxIdentityFn')
  set identityFn(value: ClrComboboxIdentityFunction<T>) {
    this.optionSelectionService.identityFn = value;
  }

  @Input('clrMulti')
  get multiSelect() {
    return this.optionSelectionService.multiselectable;
  }
  set multiSelect(value: boolean | string) {
    if (value) {
      this.optionSelectionService.selectionModel = new MultiSelectComboboxModel<T>();
    } else {
      // in theory, setting this again should not cause errors even though we already set it in constructor,
      // since the initial call to writeValue (caused by [ngModel] input) should happen after this
      this.optionSelectionService.selectionModel = new SingleSelectComboboxModel<T>();
    }
    this.optionSelectionService.selectionModel.identityFn = this.optionSelectionService.identityFn;
    this.updateControlValue();
  }

  // Override the id of WrappedFormControl, as we want to move it to the embedded input.
  // Otherwise, the label/component connection does not work and screen readers do not read the label.
  override get id() {
    return this.controlIdService.id + '-combobox';
  }
  override set id(id: string) {
    super.id = id;
  }

  get searchText(): string {
    return this._searchText();
  }
  set searchText(text: string) {
    // if input text has changed since last time, fire a change event so application can react to it
    if (text !== this._searchText()) {
      if (this.popoverService.open) {
        this.optionSelectionService.showAllOptions = false;
      }
      this._searchText.set(text);
      this.clrInputChange.emit(this.searchText);
    }
    // We need to trigger this even if unchanged, so the option-items directive will update its list
    // based on the "showAllOptions" variable which may have changed in the openChange subscription below.
    // The option-items directive does not listen to openChange, but it listens to currentInput changes.
    this.optionSelectionService.currentInput = this.searchText;
  }

  get openState(): boolean {
    return this.popoverService.open;
  }

  get multiSelectModel(): T[] | null | undefined {
    if (!this.multiSelect) {
      throw Error('multiSelectModel is not available in single selection context');
    }
    return (this.optionSelectionService.selectionModel as MultiSelectComboboxModel<T>).model;
  }

  get ariaControls(): string {
    return this.options()?.optionsId;
  }

  get ariaOwns(): string {
    return this.options()?.optionsId;
  }

  get ariaDescribedBySelection(): string {
    return 'selection-' + this.id;
  }

  get displayField(): string | undefined {
    return this.optionSelectionService.displayField;
  }

  get showAllText() {
    return this.commonStrings.parse(this.commonStrings.keys.comboboxShowAll, {
      ITEMS: String(this.multiSelectModel?.length),
    });
  }

  get allSelectedText() {
    return this.commonStrings.parse(this.commonStrings.keys.comboboxAllSelected, {
      ITEMS: String(this.multiSelectModel?.length),
    });
  }

  get showIndividualPills(): boolean {
    return !this.isTotalSelection || this.selectionExpanded;
  }

  get showTruncationToggle(): boolean {
    return (
      this.selectionExpanded ||
      this.isTotalSelection ||
      (this.calculatedLimit !== undefined && this.calculatedLimit < (this.multiSelectModel?.length ?? 0))
    );
  }

  protected get selectionExpanded(): boolean {
    return this._selectionExpanded();
  }
  protected set selectionExpanded(value: boolean) {
    this._selectionExpanded.set(value);
  }

  protected get calculatedLimit(): number | undefined {
    return this._calculatedLimit();
  }
  protected set calculatedLimit(value: number | undefined) {
    this._calculatedLimit.set(value);
  }

  protected get shouldCalculate(): boolean {
    return this._shouldCalculate();
  }
  protected set shouldCalculate(value: boolean) {
    this._shouldCalculate.set(value);
  }

  protected get isTotalSelection(): boolean {
    return this._isTotalSelection();
  }
  protected set isTotalSelection(value: boolean) {
    this._isTotalSelection.set(value);
  }

  /**
   * The state of this element's own control, with or without a container.
   */
  protected get controlState(): Signal<Pick<ControlState, 'disabled' | 'invalid' | 'touched'>> {
    return this._controlState.asReadonly();
  }

  private get disabled() {
    return this.control?.disabled;
  }

  ngAfterContentInit() {
    this.initializeSubscriptions();

    // Initialize with preselected value
    if (!this.optionSelectionService.selectionModel.isEmpty()) {
      this.updateInputValue(this.optionSelectionService.selectionModel);
    }
  }

  ngAfterViewInit() {
    this.focusHandler.textInput = this.textbox.nativeElement;
    this.focusHandler.trigger = this.trigger.nativeElement;
    // The text input is the actual element we are wrapping
    // This assignment is needed by the wrapper, so it can set
    // the aria properties on the input element, not on the component.

    // We calculate on the initial load to prevent flickering
    this.el = this.textbox;
    if (this.showSelectAll) {
      if (this.multiSelect && this.multiSelectModel?.length) {
        this.calculateLimit();
      }
      this.initialiseObserver();
    }
  }

  override ngDoCheck() {
    super.ngDoCheck();
    // Angular keeps the control's status and touched state in signals that NgControlStatus binds on this element,
    // so every change to them, `emitEvent: false` included, refreshes the host view and runs this check.
    this.refreshControlState();
  }

  override ngOnDestroy(): void {
    super.ngOnDestroy();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  clearSelection() {
    this.focusHandler.focusInput();
    // Clear the array model directly
    this.optionSelectionService.setSelectionValue([]);
  }

  @HostListener('keydown', ['$event'])
  onKeyUp(event: KeyboardEvent) {
    // if BACKSPACE in multiselect mode, delete the last pill if text is empty
    if (this.multiSelect) {
      const multiModel: T[] = this.optionSelectionService.selectionModel.model as T[];
      switch (event.key) {
        case Keys.Backspace:
          if (!this.searchText.length) {
            if (multiModel && multiModel.length > 0) {
              const lastItem: T = multiModel[multiModel.length - 1];
              this.control?.control?.markAsTouched();
              this.optionSelectionService.unselect(lastItem);
            }
          }
          break;
        case Keys.Enter:
          if (
            this.editable &&
            this.searchText.length > 0 &&
            this.options()?.emptyOptions &&
            this.optionSelectionService.editableResolver
          ) {
            const parsedInput = this.optionSelectionService.editableResolver(this.searchText);
            this.control?.control?.markAsTouched();
            this.optionSelectionService.select(parsedInput);
            this.searchText = '';
          }
          break;
      }
    }
  }

  inputId(): string {
    return this.controlIdService.id;
  }

  loadingStateChange(state: ClrLoadingState): void {
    this.optionSelectionService.loading = state === ClrLoadingState.LOADING;

    if (state !== ClrLoadingState.LOADING && isPlatformBrowser(this.platformId)) {
      afterNextRender(() => this.popoverService?.resetPositions(), { injector: this.renderInjector });
      this.focusFirstActive();
    }
  }

  unselect(item: T) {
    if (!this.disabled) {
      this.optionSelectionService.unselect(item);
    }
  }

  onBlur(event: FocusEvent) {
    if (!event.relatedTarget || !this.options()?.el.nativeElement.contains(event.relatedTarget as Node)) {
      this.onTouchedCallback?.();
      this.triggerValidation();
      this.focused = false;
    }
  }

  onFocus() {
    this.focused = true;

    // fix for "expression changed" error when focus is returned to a combobox after a modal is closed
    // https://github.com/vmware-clarity/ng-clarity/issues/663
    this.cdr.detectChanges();
  }

  onChange() {
    if (
      this.editable &&
      !this.multiSelect &&
      this.options()?.emptyOptions &&
      this.optionSelectionService.editableResolver
    ) {
      const parsedInput = this.optionSelectionService.editableResolver(this.searchText);
      this.optionSelectionService.setSelectionValue(parsedInput);
    }
  }

  getSelectionAriaLabel() {
    if (this.containerService && this.containerService.labelText) {
      return `${this.containerService.labelText} ${this.commonStrings.keys.comboboxSelection}`;
    }
    return this.commonStrings.keys.comboboxSelection;
  }

  focusFirstActive() {
    this.focusHandler.scheduleFocusFirstActive();
  }

  writeValue(value: T | T[]): void {
    // A copy, so a form that writes back the array it changed in place still renders the change.
    this.optionSelectionService.selectionModel.model = this.multiSelect && Array.isArray(value) ? [...value] : value;
    this.updateInputValue(this.optionSelectionService.selectionModel);
  }

  registerOnTouched(onTouched: any): void {
    this.onTouchedCallback = onTouched;
  }

  registerOnChange(onChange: any): void {
    this.onChangeCallback = onChange;
  }

  getActiveDescendant() {
    const model = this.focusHandler.pseudoFocus.model;
    return model ? model.id : this.options()?.noResultsElementId;
  }

  setDisabledState(): void {
    // do nothing
  }

  onWrapperClick(event: MouseEvent) {
    if (this.disabled) {
      return;
    }
    this.focusHandler.focusInput();
    if (this.editable || (!this.editable && this.trigger.nativeElement.contains(event.target as Node))) {
      this.popoverService.toggleWithEvent(event);
    }
  }

  toggleSelectionExpand() {
    this._selectionExpanded.update(expanded => !expanded);
    if (this.selectionExpanded) {
      this.applyLimit(this.multiSelectModel?.length);
    } else {
      this.containerWidthChange.next(this.containerWidth);
    }
  }

  private initialiseObserver() {
    const container = this.container ? this.container.el.nativeElement : this.el.nativeElement.parentElement;
    if (!container) {
      return;
    }

    this.containerWidth = container.offsetWidth;
    this.resizeObserver = new ResizeObserver(entries => {
      this.zone.runOutsideAngular(() => {
        entries.forEach(entry => {
          const entryWidth = entry.contentRect.width;
          switch (entry.target) {
            case container:
              if (this.containerWidth !== entryWidth) {
                this.containerWidth = entryWidth;
                this.containerWidthChange.next(entryWidth);
              }
              break;
            case this.wrapper.nativeElement:
              this.containerWidthChange.next(null);
              break;
          }
        });
      });
    });
    this.resizeObserver.observe(container);
    this.resizeObserver.observe(this.wrapper.nativeElement);
  }

  private refreshControlState() {
    const control = this.control?.control;
    if (!control) {
      return;
    }
    const current = this._controlState();
    if (
      current.disabled !== control.disabled ||
      current.invalid !== control.invalid ||
      current.touched !== control.touched
    ) {
      this._controlState.set({ disabled: control.disabled, invalid: control.invalid, touched: control.touched });
    }
  }

  private calculateLimit() {
    this._shouldCalculate.set(true);
    this.cdr.detectChanges();
    if (!this.calculationPills || this.calculationPills.length === 0) {
      this.applyLimit();
      return;
    }
    const pillDimensions = this.calculationPills.map(p => ({
      top: p.nativeElement.offsetTop,
      width: p.nativeElement.offsetWidth,
      left: p.nativeElement.offsetLeft,
    }));

    const firstPill = pillDimensions[0];
    const buttonWidth = this.truncationButton?.nativeElement?.offsetWidth || 100;
    const textboxWidth = this.textbox.nativeElement.offsetWidth;
    const expectedWidth = (this.containerWidth ?? 0) - textboxWidth - buttonWidth;

    let fitCount = 0;

    for (const pill of pillDimensions) {
      if (pill.top > firstPill.top || pill.left + pill.width > expectedWidth) {
        break;
      }
      fitCount++;
    }
    this.applyLimit(fitCount);
  }

  private applyLimit(limit?: number) {
    this.zone.run(() => {
      this._calculatedLimit.set(limit === 0 ? 1 : limit);
      this._shouldCalculate.set(false);
    });
  }

  private updateTotalSelection() {
    if (!this.multiSelect || !this.multiSelectModel?.length) {
      this._isTotalSelection.set(false);
      return;
    }
    // Skip recalculation when items are filtered to zero (e.g. "no results")
    // to prevent pills from flashing while typing in the search input.
    const options = this.options()?.items;
    if (!options?.length) {
      return;
    }
    this._isTotalSelection.set(this.optionSelectionService.containsAll(options.map(option => option.value)));
  }

  private initializeSubscriptions(): void {
    this.subscriptions.push(
      this.optionSelectionService.selectionChanged.subscribe((newSelection: ComboboxModel<T>) => {
        this.updateInputValue(newSelection);
        if (newSelection.isEmpty()) {
          this._selectionExpanded.set(false);
          this._isTotalSelection.set(false);
        } else {
          if (!this.multiSelect) {
            this.popoverService.open = false;
          }
          this.updateTotalSelection();
        }

        this.updateControlValue();
        if (this.selectionExpanded) {
          this.applyLimit(this.multiSelectModel?.length);
        } else {
          this.calculateLimit();
        }

        if (this.multiSelect) {
          afterNextRender(() => this.popoverService?.updatePosition(), { injector: this.renderInjector });
        }
      })
    );

    this.subscriptions.push(
      this.popoverService.openChange.subscribe(open => {
        if (this.editable && !this.multiSelect) {
          if (this.searchText) {
            this.optionSelectionService.showAllOptions = false;
            this.optionSelectionService.currentInput = this.searchText;
          }
          return;
        }
        if (open) {
          this.focusFirstActive();
        } else {
          this.optionSelectionService.showAllOptions = true;
        }
        if (this.multiSelect) {
          this.searchText = '';
        } else {
          this.searchText = this.getDisplayNames(this.optionSelectionService.selectionModel.model)[0] || '';
        }
      }),
      this.containerWidthChange.pipe(debounceTime(0)).subscribe(() => {
        if (!this.selectionExpanded && !this.isTotalSelection) {
          this.calculateLimit();
        }
      })
    );
  }

  private updateInputValue(model: ComboboxModel<T>) {
    if (!this.multiSelect) {
      this.searchText = model.model ? this.getDisplayNames(model.model)[0] : '';
      if (this.searchText) {
        this.optionSelectionService.currentInput = this.searchText;
      }
    }
  }

  private updateControlValue() {
    if (this.onChangeCallback) {
      this.onChangeCallback(this.optionSelectionService.selectionModel.model);
    }
  }

  private getDisplayNames(model: T | T[] | null | undefined) {
    const displayField = this.displayField;
    if (displayField) {
      const items = Array.isArray(model) ? model : [model];
      return items.map(item => (item ? (item as any)[displayField] : null));
    }
    return [this.optionSelectionService.selectionModel.model];
  }
}
