/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChild,
  ElementRef,
  EventEmitter,
  Inject,
  inject,
  Injector,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Optional,
  Output,
  signal,
  SimpleChanges,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { ClrPopoverHostDirective } from '@clr/angular/popover/common';
import { ClrCommonStringsService, HostWrapper } from '@clr/angular/utils';
import { BehaviorSubject, Subscription } from 'rxjs';

import { DatagridPropertyComparator } from './built-in/comparators/datagrid-property-comparator';
import { DatagridNumericFilterImpl } from './built-in/filters/datagrid-numeric-filter-impl';
import { DatagridPropertyNumericFilter } from './built-in/filters/datagrid-property-numeric-filter';
import { DatagridPropertyStringFilter } from './built-in/filters/datagrid-property-string-filter';
import { DatagridStringFilterImpl } from './built-in/filters/datagrid-string-filter-impl';
import { DatagridColumnChanges } from './enums/column-changes.enum';
import { ClrDatagridAriaSortOrder, ClrDatagridSortOrder } from './enums/sort-order.enum';
import { ColumnState } from './interfaces/column-state.interface';
import { ClrDatagridComparatorInterface } from './interfaces/comparator.interface';
import { ClrDatagridFilterInterface } from './interfaces/filter.interface';
import { ColumnActionsService } from './providers/column-actions.service';
import { COLUMN_STATE } from './providers/column-state.provider';
import { ColumnsService } from './providers/columns.service';
import { CustomFilter } from './providers/custom-filter';
import { DetailService } from './providers/detail.service';
import { FiltersProvider } from './providers/filters';
import { Sort } from './providers/sort';
import { DatagridTreeService } from './providers/tree.service';
import { HIDDEN_COLUMN_CLASS, PINNED_COLUMN_CLASS } from './render/constants';
import { DatagridFilterRegistrar } from './utils/datagrid-filter-registrar';
import { WrappedColumn } from './wrapped-column';

@Component({
  selector: 'clr-dg-column',
  template: `
    <div class="datagrid-column-flex">
      @if (sortable) {
        <button class="datagrid-column-title" (click)="sort()" type="button" #titleContainer>
          <ng-container *ngTemplateOutlet="columnTitle"></ng-container>
          <clr-icon
            [shape]="sortDirection ? 'arrow' : 'two-way-arrows'"
            [direction]="sortDirection ? sortDirection : 'left'"
            aria-hidden="true"
            class="sort-icon"
          ></clr-icon>
        </button>
      }
      <!-- I'm really not happy with that select since it's not very scalable -->
      <ng-content select="clr-dg-filter, clr-dg-string-filter, clr-dg-numeric-filter"></ng-content>

      @if (field && !customFilter && colType === 'string') {
        <clr-dg-string-filter
          [clrFilterPlaceholder]="filterStringPlaceholder"
          [clrDgStringFilter]="registered"
          [(clrFilterValue)]="filterValue"
        ></clr-dg-string-filter>
      }
      @if (field && !customFilter && colType === 'number') {
        <clr-dg-numeric-filter
          [clrFilterMaxPlaceholder]="filterNumberMaxPlaceholder"
          [clrFilterMinPlaceholder]="filterNumberMinPlaceholder"
          [clrDgNumericFilter]="registered"
          [(clrFilterValue)]="filterValue"
        ></clr-dg-numeric-filter>
      }

      <ng-template #columnTitle>
        <ng-content></ng-content>
      </ng-template>

      @if (!sortable) {
        <span class="datagrid-column-title" #titleContainer>
          <ng-container *ngTemplateOutlet="columnTitle"></ng-container>
        </span>
      }

      <!--
        The actions menu needs its own slot: the default ng-content lives inside the #columnTitle
        template, which is rendered inside the sort button, so an unselected clr-dg-column-actions
        would end up as a button within a button.
      -->
      <ng-content select="clr-dg-column-actions"></ng-content>

      @if (pinnable && !columnActions.menuPresent()) {
        <button
          class="datagrid-column-pin"
          type="button"
          [attr.aria-label]="pinned ? commonStrings.keys.unpinColumn : commonStrings.keys.pinColumn"
          (click)="onPinToggleClick($event)"
        >
          <clr-icon [size]="'12'" [shape]="pinned ? 'unpin' : 'pin'" solid aria-hidden="true"></clr-icon>
        </button>
      }

      @if (showSeparator) {
        <clr-dg-column-separator></clr-dg-column-separator>
      }
    </div>
  `,
  hostDirectives: [ClrPopoverHostDirective],
  // Shared by clr-dg-column-actions and this column's filter, whichever order they are created in.
  providers: [ColumnActionsService],
  host: {
    '[class.datagrid-column]': 'true',
    '[attr.aria-sort]': 'ariaSort',
    role: 'columnheader',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ClrDatagridColumn<T = any>
  extends DatagridFilterRegistrar<T, ClrDatagridFilterInterface<T>>
  implements OnDestroy, OnInit, OnChanges
{
  @Input('clrDgDisableUnsort') disableUnsort = false;

  @Output('clrDgSortOrderChange') sortOrderChange = new EventEmitter<ClrDatagridSortOrder>();
  @Output('clrDgPinnedChange') pinnedChange = new EventEmitter<boolean>();
  @Output('clrFilterValueChange') filterValueChange = new EventEmitter();

  @ViewChild('titleContainer', { read: ElementRef }) titleContainer!: ElementRef<HTMLElement>;

  /**
   * A custom filter for this column that can be provided in the projected content
   */
  customFilter = false;

  // Provided by this column itself, and shared with its actions menu and filter.
  protected readonly columnActions = inject(ColumnActionsService);

  /*
   * What type is this column?  This defaults to STRING, but can also be
   * set to NUMBER.  Unsupported types default to STRING. Users can set it
   * via the [clrDgColType] input by setting it to 'string' or 'number'.
   */
  private readonly _colType = signal<'string' | 'number'>('string');

  /*
   * Simple object property shortcut, activates both sorting and filtering
   * based on native comparison of the specified property on the items.
   */
  private readonly _field = signal<string | undefined>(undefined);

  /**
   * ClrDatagridComparatorInterface to use when sorting the column
   */
  private readonly _sortBy = signal<ClrDatagridComparatorInterface<T> | undefined>(undefined);

  /**
   * Indicates how the column is currently sorted
   */
  private _sortOrder: ClrDatagridSortOrder = ClrDatagridSortOrder.UNSORTED;

  private _sortDirection: 'up' | 'down' | null = null;

  // This property holds filter value temporarily while this.filter property is not yet registered
  // When this.filter is registered, this property value would be used update this.filter.value
  //
  private initFilterValue?: string | [number | null, number | null] | null;

  private wrappedInjector!: Injector;

  /**
   * Subscription to the sort service changes
   */
  private subscriptions: Subscription[] = [];

  // The renderer updates separators while pinning or relocating column views. Track the template
  // consumer directly so it refreshes even when that view was already checked in the current render.
  private readonly _showSeparator = signal(true);

  private readonly _pinned = signal(false);

  // Inputs that code can also write directly: signals, so that the column renders those writes.
  private readonly _pinnable = signal(false);
  private readonly _filterStringPlaceholder = signal<string | null | undefined>(undefined);
  private readonly _filterNumberMaxPlaceholder = signal<string | null | undefined>(undefined);
  private readonly _filterNumberMinPlaceholder = signal<string | null | undefined>(undefined);

  private tree = inject(DatagridTreeService, { optional: true });

  constructor(
    private el: ElementRef<HTMLElement>,
    private _sort: Sort<T>,
    filters: FiltersProvider<T>,
    private vcr: ViewContainerRef,
    private detailService: DetailService,
    private changeDetectorRef: ChangeDetectorRef,
    protected commonStrings: ClrCommonStringsService,
    private columnsService: ColumnsService,
    @Optional() @Inject(COLUMN_STATE) private columnState: BehaviorSubject<ColumnState>
  ) {
    super(filters);
    this.subscriptions.push(this.listenForSortingChanges());
    this.subscriptions.push(this.listenForDetailPaneChanges());
  }

  /**
   * Lets the user pin and unpin the column from within the datagrid. It only offers the control - the
   * pinned state itself stays on `clrDgPinned`.
   * The control is a pin toggle in the column header, or Pin Column in the column's
   * `clr-dg-column-actions` when it has one - never both, so the header keeps one control per action.
   */
  @Input({ alias: 'clrDgPinnable', transform: booleanAttribute })
  get pinnable(): boolean {
    return this._pinnable();
  }
  set pinnable(value: boolean) {
    this._pinnable.set(value);
  }

  @Input('clrFilterStringPlaceholder')
  get filterStringPlaceholder(): string | null | undefined {
    return this._filterStringPlaceholder();
  }
  set filterStringPlaceholder(value: string | null | undefined) {
    this._filterStringPlaceholder.set(value);
  }

  @Input('clrFilterNumberMaxPlaceholder')
  get filterNumberMaxPlaceholder(): string | null | undefined {
    return this._filterNumberMaxPlaceholder();
  }
  set filterNumberMaxPlaceholder(value: string | null | undefined) {
    this._filterNumberMaxPlaceholder.set(value);
  }

  @Input('clrFilterNumberMinPlaceholder')
  get filterNumberMinPlaceholder(): string | null | undefined {
    return this._filterNumberMinPlaceholder();
  }
  set filterNumberMinPlaceholder(value: string | null | undefined) {
    this._filterNumberMinPlaceholder.set(value);
  }

  get isHidden() {
    return this.el.nativeElement.classList.contains(HIDDEN_COLUMN_CLASS);
  }

  /**
   * Whether the column is currently rendered as pinned. This can differ from the `pinned` input
   * while the detail pane is open, because pinning is suspended for as long as it shows a single
   * column.
   */
  get isPinned() {
    return this.el.nativeElement.classList.contains(PINNED_COLUMN_CLASS);
  }

  get showSeparator() {
    return this._showSeparator();
  }
  set showSeparator(value: boolean) {
    this._showSeparator.set(value);
  }

  /**
   * Pins the column to the left of the datagrid, so it stays visible while the remaining
   * columns are scrolled horizontally. Pinned columns keep their declaration order and are
   * rendered before the scrollable ones, right after the built-in row controls.
   */
  @Input({ alias: 'clrDgPinned', transform: booleanAttribute })
  get pinned(): boolean {
    return this._pinned();
  }
  set pinned(value: boolean) {
    if (this._pinned() === value) {
      return;
    }

    this._pinned.set(value);

    // The column state is what the header and the rows read to decide where to project the
    // column and its cells. It is optional only so the column keeps working when it is used
    // outside the render directives, e.g. in isolated tests.
    if (this.columnState) {
      this.columnsService.emitStateChange(this.columnState, {
        pinned: value,
        changes: [DatagridColumnChanges.PINNED],
      });
    }
  }

  /**
   * In a tree datagrid, puts the expand toggle and the indentation in the cells of this column, and
   * keeps them there when the column is moved or pinned. Several columns can have it; without any,
   * the first column does.
   */
  @Input({ alias: 'clrDgTreeToggle', transform: booleanAttribute })
  get treeToggle(): boolean {
    return !!this.columnState && !!this.tree?.toggleColumns().has(this.columnState);
  }
  set treeToggle(value: boolean) {
    if (this.tree && this.columnState) {
      const columns = new Set(this.tree.toggleColumns());
      if (value) {
        columns.add(this.columnState);
      } else {
        columns.delete(this.columnState);
      }
      this.tree.toggleColumns.set(columns);
    }
  }

  // TODO: We might want to make this an enum in the future
  @Input('clrDgColType')
  get colType() {
    return this._colType();
  }
  set colType(value: 'string' | 'number') {
    this._colType.set(value);
  }

  @Input('clrDgField')
  get field(): string | undefined {
    return this._field();
  }
  set field(field: string | null | undefined) {
    if (typeof field === 'string') {
      this._field.set(field);

      if (!this._sortBy()) {
        this._sortBy.set(new DatagridPropertyComparator(field));
      }
    }
  }

  @Input('clrDgSortBy')
  get sortBy(): ClrDatagridComparatorInterface<T> | undefined {
    return this._sortBy();
  }
  set sortBy(comparator: ClrDatagridComparatorInterface<T> | string | null | undefined) {
    if (typeof comparator === 'string') {
      this._sortBy.set(new DatagridPropertyComparator(comparator));
    } else if (comparator) {
      this._sortBy.set(comparator);
    } else if (this.field) {
      this._sortBy.set(new DatagridPropertyComparator(this.field));
    } else {
      this._sortBy.set(undefined);
    }
  }

  @Input('clrDgSortOrder')
  get sortOrder(): ClrDatagridSortOrder {
    return this._sortOrder;
  }
  set sortOrder(value: ClrDatagridSortOrder | null | undefined) {
    if (typeof value === 'undefined') {
      return;
    }

    // only if the incoming order is different from the current one
    if (this._sortOrder === value) {
      return;
    }

    switch (value) {
      case ClrDatagridSortOrder.ASC:
        this.sort(false);
        break;
      case ClrDatagridSortOrder.DESC:
        this.sort(true);
        break;
      // the Unsorted case happens when the current state is neither Asc nor Desc
      case ClrDatagridSortOrder.UNSORTED:
      default:
        this._sort.clear();
        this._sortDirection = null;
        break;
    }
  }

  @Input('clrFilterValue')
  set updateFilterValue(newValue: string | [number | null, number | null] | null | undefined) {
    if (this.filter) {
      if (this.filter instanceof DatagridStringFilterImpl) {
        if (!newValue || typeof newValue !== 'string') {
          newValue = '';
        }
        if (newValue !== this.filter.value) {
          this.filter.value = newValue;
        }
      } else if (this.filter instanceof DatagridNumericFilterImpl) {
        if (!newValue || !(newValue instanceof Array)) {
          newValue = [null, null];
        }
        if (newValue.length === 2 && (newValue[0] !== this.filter.value[0] || newValue[1] !== this.filter.value[1])) {
          this.filter.value = newValue;
        }
      }
    } else {
      this.initFilterValue = newValue;
    }
  }

  @ContentChild(CustomFilter)
  set projectedFilter(custom: any) {
    if (custom) {
      this.deleteFilter();
      this.customFilter = true;
    }
  }

  /**
   * Indicates if the column is sortable
   */
  get sortable(): boolean {
    return !!this._sortBy();
  }

  get ariaSort(): ClrDatagridAriaSortOrder {
    switch (this._sortOrder) {
      case ClrDatagridSortOrder.ASC:
        return ClrDatagridAriaSortOrder.ASC;
      case ClrDatagridSortOrder.DESC:
        return ClrDatagridAriaSortOrder.DESC;
      case ClrDatagridSortOrder.UNSORTED:
      default:
        return ClrDatagridAriaSortOrder.UNSORTED;
    }
  }

  get sortDirection(): 'up' | 'down' | null {
    return this._sortDirection;
  }

  /**
   * @NOTE type `any` here is to let us pass templateStrictMode, because in our code we try to handle
   * two types of filters String and Number with the same variable but both of them work with different
   * format we got an error for casting. We could not cast anything inside the template so to not mess the
   * casting, the last type is set to `any`
   *
   * Orignial types: string | [number, number]
   */
  get filterValue() {
    if (this.filter instanceof DatagridStringFilterImpl || this.filter instanceof DatagridNumericFilterImpl) {
      return this.filter.value;
    }
    return null;
  }
  set filterValue(newValue: any) {
    if (this.filter instanceof DatagridStringFilterImpl || this.filter instanceof DatagridNumericFilterImpl) {
      this.updateFilterValue = newValue;
      this.filterValueChange.emit(this.filter.value);
    }
  }

  get _view() {
    return this.wrappedInjector.get(WrappedColumn, this.vcr).columnView;
  }

  ngOnInit() {
    this.wrappedInjector = new HostWrapper(WrappedColumn, this.vcr);
  }

  ngAfterViewInit() {
    this.updateTitle();
  }

  ngAfterViewChecked() {
    this.updateTitle();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (
      changes.colType &&
      changes.colType.currentValue &&
      changes.colType.currentValue !== changes.colType.previousValue
    ) {
      if (!this.customFilter && !this.filter && this.colType && this.field) {
        this.setupDefaultFilter(this.field, this.colType);
      }
    }
    if (changes.field && changes.field.currentValue && changes.field.currentValue !== changes.field.previousValue) {
      if (!this.customFilter && this.colType && this.field) {
        this.setupDefaultFilter(this.field, this.colType);
      }
    }
  }

  override ngOnDestroy() {
    super.ngOnDestroy();
    this.subscriptions.forEach(s => s.unsubscribe());
    this.treeToggle = false;
  }

  /**
   * Sorts the datagrid based on this column
   */
  sort(reverse?: boolean) {
    const sortBy = this._sortBy();
    if (!sortBy) {
      return;
    }

    if (!this.disableUnsort && reverse === undefined && this.sortOrder === ClrDatagridSortOrder.DESC) {
      this.clearSort();
      return;
    }

    this._sort.toggle(sortBy, reverse);

    // setting the private variable to not retrigger the setter logic
    this._sortOrder = this._sort.reverse ? ClrDatagridSortOrder.DESC : ClrDatagridSortOrder.ASC;
    // Sets the correct icon for current sort order
    this._sortDirection = this._sortOrder === ClrDatagridSortOrder.DESC ? 'down' : 'up';
    this.sortOrderChange.emit(this._sortOrder);
  }

  /**
   * Returns the datagrid to its unsorted state. Both the tri-state title button and the sort actions
   * in `clr-dg-column-actions` go through here, so the two cannot drift apart.
   */
  clearSort() {
    if (!this.sortable || this._sortOrder === ClrDatagridSortOrder.UNSORTED) {
      return;
    }

    this._sortOrder = ClrDatagridSortOrder.UNSORTED;
    this._sort.clear();
    this._sortDirection = null;
    this.sortOrderChange.emit(this._sortOrder);
  }

  /**
   * Pins or unpins the column. Going through the `pinned` setter keeps the rendering in sync, and the
   * output lets the application follow a change it did not initiate - without it a one-way
   * [clrDgPinned] binding would write the old value straight back.
   */
  togglePinned() {
    this.pinned = !this.pinned;
    this.pinnedChange.emit(this.pinned);
  }

  protected onPinToggleClick(event: MouseEvent) {
    // The header is a drop target for the column ordering addon and a click target for the sort
    // button next to the toggle, so the toggle keeps its click to itself.
    event.stopPropagation();
    this.togglePinned();
  }

  private listenForDetailPaneChanges() {
    return this.detailService.stateChange.subscribe(state => {
      if (this.showSeparator !== !state) {
        this.showSeparator = !state;
      }
    });
  }

  private updateTitle() {
    this.columnActions.title.set(this.titleContainer?.nativeElement.textContent?.trim() ?? '');
    this.setFilterToggleAriaLabel();
  }

  private setFilterToggleAriaLabel() {
    const filterToggle = this.el.nativeElement.querySelector('.datagrid-filter-toggle');
    if (filterToggle) {
      filterToggle.ariaLabel = this.commonStrings.parse(this.commonStrings.keys.datagridFilterAriaLabel, {
        COLUMN: this.columnActions.title().toLocaleLowerCase(),
      });
    }
  }

  private listenForSortingChanges() {
    return this._sort.change.subscribe(sort => {
      // Need to manually mark the component to be checked
      // for both activating and deactivating sorting
      this.changeDetectorRef.markForCheck();
      // We're only listening to make sure we emit an event when the column goes from sorted to unsorted
      if (this.sortOrder !== ClrDatagridSortOrder.UNSORTED && sort.comparator !== this._sortBy()) {
        this._sortOrder = ClrDatagridSortOrder.UNSORTED;
        this.sortOrderChange.emit(this._sortOrder);
        this._sortDirection = null;
      }
    });
  }

  private setupDefaultFilter(field: string, colType: 'string' | 'number') {
    if (colType === 'number') {
      this.setFilter(new DatagridNumericFilterImpl(new DatagridPropertyNumericFilter(field)));
    } else if (colType === 'string') {
      this.setFilter(new DatagridStringFilterImpl(new DatagridPropertyStringFilter(field)));
    }
    if (this.filter && this.initFilterValue) {
      this.updateFilterValue = this.initFilterValue;
      // This initFilterValue should be used only once after the filter registration
      // So deleting this property value to prevent it from being used again
      // if this field property is set again
      delete this.initFilterValue;
    }
  }
}
