/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ListRange } from '@angular/cdk/collections';
import { CdkDrag, CdkDragHandle, CdkDragPlaceholder, CdkDragPreview, CdkDropList } from '@angular/cdk/drag-drop';
import { NgClass, NgIf, NgTemplateOutlet } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  forwardRef,
  HostBinding,
  Inject,
  Input,
  isDevMode,
  OnChanges,
  OnDestroy,
  OnInit,
  Optional,
  Output,
  SimpleChanges,
  TemplateRef,
  TrackByFunction,
  ViewChild,
} from '@angular/core';
import { ZoomLevel, ZoomLevelIndicatorDirective, ZoomLevelService } from '@clr/addons/a11y';
import {
  DataGridFiltersComponent,
  FilterablePropertyDefinition,
  FilterMode,
  PropertyFilter,
} from '@clr/addons/datagrid-filters';
import { DragAndDropGroupService } from '@clr/addons/drag-and-drop';
import {
  ClrDatagrid,
  ClrDatagridActionBar,
  ClrDatagridActionOverflow,
  ClrDatagridCell,
  ClrDatagridColumn,
  ClrDatagridColumnAction,
  ClrDatagridColumnActions,
  ClrDatagridDetail,
  ClrDatagridDetailBody,
  ClrDatagridDetailHeader,
  ClrDatagridFilter,
  ClrDatagridFooter,
  ClrDatagridItems,
  ClrDatagridPageSize,
  ClrDatagridPagination,
  ClrDatagridPlaceholder,
  ClrDatagridRow,
  ClrDatagridRowDetail,
  ClrDatagridSortOrder,
  ClrDatagridStateInterface,
  ClrDatagridTreeItems,
  ClrDatagridVirtualScrollDirective,
  ClrDatagridVirtualScrollRangeInterface,
  ClrDatagridVirtualTree,
  ClrIfDetail,
  DatagridCellRenderer,
  DatagridDetailRegisterer,
  DatagridHeaderRenderer,
  DatagridMainRenderer,
  DatagridRowDetailRenderer,
  DatagridRowRenderer,
  SelectionType,
  selectionTypeAttribute,
} from '@clr/angular/data/datagrid';
import { ClrControlLabel } from '@clr/angular/forms/common';
import { angleIcon, banIcon, ClarityIcons, ClrIcon, dragHandleIcon, plusIcon } from '@clr/angular/icon';
import {
  ClrIfOpen,
  ClrPopoverContent,
  ClrPopoverHostDirective,
  ClrStopEscapePropagationDirective,
} from '@clr/angular/popover/common';
import { ClrDropdown, ClrDropdownItem, ClrDropdownMenu, ClrDropdownTrigger } from '@clr/angular/popover/dropdown';
import { ClrIfExpanded } from '@clr/angular/utils/conditional';
import { Subject, Subscription } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

import { DatagridActionBarComponent } from './addons/action-bar/datagrid-action-bar.component';
import { ColumnMoveActionDirective } from './addons/column-ordering/column-move-action.directive';
import { ColumnOrderDirective } from './addons/column-ordering/column-order.directive';
import {
  ColumnMoveDirection,
  DatagridColumnsOrderDirective,
} from './addons/column-ordering/datagrid-columns-order.directive';
import { DatagridColumnToggleComponent } from './addons/column-toggle/datagrid-column-toggle.component';
import { ExportDatagridComponent } from './addons/export/export-datagrid.component';
import { ExportProviderService } from './addons/export/export-provider.service';
import { ClientSideExportConfig, DatagridItemSet, ExportStatus } from './addons/export/export.interface';
import { DatagridCellContainerComponent } from './datagrid-cell-container.component';
import { DatagridFilterContainerComponent } from './filters/datagrid-filter-container.component';
import { DatagridFilterComponent } from './filters/datagrid-filter.component';
import { DatagridStrings } from './i18n/datagrid-strings.service';
import { uniqueIdProvider, uniqueIdToken } from './id-generator/id-generator';
import {
  ColumnFilterChange,
  ColumnHiddenState,
  ColumnOrderChanged,
  ColumnPinnedState,
  ColumnResize,
  ColumnSortOrder,
} from './interfaces/column-state';
import { ContextMenuEvent } from './interfaces/context-menu-event';
import { DatagridDragConfig } from './interfaces/datagrid-drag-config';
import { DatagridTreeConfig, TreeExpandedState } from './interfaces/datagrid-tree-config';
import { IsRowSelectablePipe } from './pipes/is-row-selectable.pipe';
import {
  appfxPreselectableComponentToken,
  PreselectableComponent,
} from './preserve-selection/datagrid-preserve-selection.directive';
import { ActionBarLayout, ActionDefinition } from './shared/action/action-definition';
import { ActionClickEvent, SingleRowActionOpen } from './shared/action/actions-event-types';
import { ColumnDefinition } from './shared/column/column-definitions';
import { getNestedProperty } from './utils/property-resolver.util';

/**
 * The GridLayoutModel interface defines configurable options for customizing
 * the visual appearance and behavior of the datagrid layout.
 */
export interface GridLayoutModel {
  /**
   * Enables compact mode for the datagrid, reducing row height to create a denser layout.
   * This mode is particularly useful when you need to display more rows within the same viewport.
   * - `true`: Enables compact mode.
   * - `false`: Uses the default Clarity layout with standard row and column height.
   *
   * Defaults to `true` if not specified.
   */
  compact?: boolean;

  /**
   * Disables the datagrid, preventing all user interactions.
   * - `true`: Disables the grid and makes it non-interactive.
   * - `false`: Allows full user interactions.
   *
   * Defaults to `false` if not specified.
   */
  disabled?: boolean;

  /**
   * Adjusts the datagrid layout to stretch and fill 100% of the height of the parent container.
   * - `true`: The datagrid stretches to fill the parent container's height.
   * - `false`: The datagrid height adjusts based on its content.
   *
   * Defaults to `true` if not specified.
   */
  stretchToParentHeight?: boolean;
}

/**
 * The GridFooterModel interface configures the behavior and appearance of the datagrid footer.
 */
export interface GridFooterModel {
  /**
   * Controls the visibility of the datagrid footer.
   * - `true`: The footer is displayed.
   * - `false`: The footer is hidden.
   *
   * Defaults to `true` if not specified.
   */
  showFooter?: boolean;

  /**
   * Controls the visibility of the column toggle in the datagrid footer.
   * - `true`: The column toggle is hidden.
   * - `false`: The column toggle is visible, allowing users to show or hide columns.
   *
   * Defaults to `false` if not specified.
   */
  hideColumnToggle?: boolean;

  /**
   * Configuration for client-side data export behavior.
   * This option allows to define settings such as the file name, export columns.
   *
   * Note: To implement custom export logic, use the `enableCustomExport` property.
   * The `onExportData` event can be handled manually for custom export behavior.
   *
   * @see ClientSideExportConfig
   */
  clientSideExportConfig?: ClientSideExportConfig;
  /**
   * Specifies whether the export button should be displayed in the datagrid.
   * Enabling this option causes the component to emit the `onExportData` event, which can be used for implementing custom export logic.
   *
   * If `clientSideExportConfig` is provided, the export button will automatically be shown.
   *
   * Values:
   * - `true`: Displays the export button and triggers the `onExportData` event when clicked.
   * - `false`: Hides the export button.
   *
   * Defaults to `false` if not specified.
   */
  enableCustomExport?: boolean;

  /**
   * An array of action definitions to be rendered in the Datagrid footer.
   * These actions are displayed as small buttons on the left side of the footer.
   *
   * Interaction:
   * When a footer action is clicked, the {@link #onActionClick} callback is invoked,
   * passing the specific {@link ActionDefinition} and the current datagrid
   * selection (single or multiple items) as context.
   *
   * Note on Styling:
   * Unlike ActionBar actions, footer actions ignore the 'class' property and
   * apply a consistent style to maintain visual harmony with
   * pagination and other footer elements.
   */
  footerActions?: ActionDefinition[];
}

/**
 * DatagridComponent represents a data-bound list control that displays items from an array-based source in the form of columns and rows.
 * The component is built on top of the ClrDatagrid component from Clarity
 * and provides additional functionality and customization options on top of the base ClrDatagrid.
 *
 * @template T - The type of the data being displayed in the datagrid.
 * This allows the datagrid to enforce type safety for the items passed to it, ensuring
 * that the `gridItems` and other related inputs conform to a specific structure.
 *
 * @example
 * <appfx-datagrid [gridItems]="data" [columns]="columns"></appfx-datagrid>
 */
@Component({
  selector: 'appfx-datagrid',
  templateUrl: 'datagrid.component.html',
  styleUrls: ['datagrid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    ExportProviderService,
    uniqueIdProvider,
    {
      provide: appfxPreselectableComponentToken,
      useExisting: forwardRef(() => DatagridComponent),
    },
  ],
  imports: [
    ClrDatagrid,
    DatagridMainRenderer,
    DatagridColumnsOrderDirective,
    ZoomLevelIndicatorDirective,
    CdkDropList,
    NgClass,
    NgIf,
    ClrDatagridActionBar,
    DatagridActionBarComponent,
    DataGridFiltersComponent,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    ClrDatagridColumn,
    DatagridHeaderRenderer,
    ColumnOrderDirective,
    CdkDrag,
    ClrDatagridFilter,
    DatagridFilterComponent,
    DatagridFilterContainerComponent,
    ClrDatagridColumnActions,
    ClrDatagridColumnAction,
    ColumnMoveActionDirective,
    ClrIcon,
    ClrDropdown,
    ClrDropdownTrigger,
    ClrIfOpen,
    ClrPopoverContent,
    ClrDropdownMenu,
    ClrDropdownItem,
    ClrDatagridPlaceholder,
    ClrDatagridVirtualScrollDirective,
    ClrDatagridVirtualTree,
    ClrDatagridRow,
    DatagridRowRenderer,
    ClrDatagridCell,
    DatagridCellRenderer,
    NgTemplateOutlet,
    DatagridCellContainerComponent,
    ClrDatagridTreeItems,
    ClrDatagridActionOverflow,
    DatagridDetailRegisterer,
    ClrIfExpanded,
    ClrDatagridRowDetail,
    DatagridRowDetailRenderer,
    ClrDatagridItems,
    ClrIfDetail,
    ClrDatagridDetail,
    ClrDatagridDetailHeader,
    ClrDatagridDetailBody,
    ClrDatagridFooter,
    DatagridColumnToggleComponent,
    ExportDatagridComponent,
    ClrDatagridPagination,
    ClrDatagridPageSize,
    ClrControlLabel,
    CdkDragHandle,
    CdkDragPlaceholder,
    CdkDragPreview,
    IsRowSelectablePipe,
  ],
})
export class DatagridComponent<T> implements OnInit, OnDestroy, AfterViewInit, OnChanges, PreselectableComponent {
  /**
   * The quick search text, passed on to the filter bar. Supports two-way binding: `[(searchTerm)]="search"`,
   * e.g. to restore a saved view. Setting it does not emit `searchTermChange`.
   */
  @Input() searchTerm = '';
  visibleColumns!: ColumnDefinition<T>[];
  draggedItems: T[] = [];

  @ViewChild(ClrDatagridPagination) clrDatagridPagination!: ClrDatagridPagination;

  /**
   * Shows loading indicator inside the datagrid to prevent user interactions while data is loading.
   * Set to `true` to display loading; set to `false` to hide the loading indicator.
   * Defaults to `false`.
   */
  @Input() loading = false;

  /**
   * Indicates if additional records are currently being fetched during infinite scrolling.
   * When `true`, a loading indicator is appended to the end of the datagrid rows.
   * @default false
   */
  @Input() loadingMoreItems: boolean = false;

  /**
   * When set to `true`, automatically selects the first item in the datagrid upon initialization.
   * Defaults to `false`.
   */
  @Input() preSelectFirstItem = false;

  /**
   * Defines the selectable page size options displayed in the grid footer.
   * Users can choose from these options to control the number of items shown per page.
   */
  @Input() pageSizeOptions!: number[];

  /**
   * The totalItems should be provided when the grid is server driven datagrid
   * (serverDrivenDatagrid = true), otherwise the totalItems is calculated
   * internally and shouldn't be set.
   */
  @Input() totalItems = 0;

  /**
   * Shows the projected custom pagination component from the host component.
   * Used for infinite pagination scenarios.
   * Default: false
   */
  @Input() showCustomPagination = false;

  /**
   * Enables or disables server-driven mode for the datagrid.
   * When set to `true`, pagination and filtering should be managed externally.
   * Defaults to `false`.
   */
  @Input() serverDrivenDatagrid = false;

  /**
   * All grid items count when no filter is added.
   * Used for Export functionality when showExport is true.
   * Should be provided only when the grid is server driven datagrid
   * (serverDrivenDatagrid = true), otherwise the listItemsCount is calculated
   * internally and shouldn't be set.
   *
   * @deprecated To be removed with VSUIP-4776
   */
  @Input() listItemsCount = 0;

  /**
   * Template for the content displayed when a row expands. Enables expandable row functionality.
   */
  @Input() rowDetailContent!: TemplateRef<unknown>;

  @Input() rowsExpandedByDefault = false;

  /**
   * A function that defines how to be tracked the changes for items in the grid.
   */
  @Input() trackByFunction?: TrackByFunction<T>;

  /**
   * property expression which defines the item property which to be
   * used for tracking changes of items in in the grid. May be deep with "a.b.c" notation.
   */
  @Input() trackByGridItemProperty!: string;

  /**
   * Reference to the template containing the content for the header
   * displayed on top of the detail content.
   */
  @Input() detailHeader?: TemplateRef<unknown>;

  /**
   * Reference to the template containing the detail content.
   */
  @Input() detailBody?: TemplateRef<unknown>;

  /**
   * The state passed to the detail pane. Contains the gridItem for which
   * detail is shown or null in case detail pane is hidden.
   */
  @Input() detailState: T | null = null;

  /**
   * Used to notify the hosting view that the detailState value has changed
   * ( to enable two way data binding )
   */
  @Output() detailStateChange: EventEmitter<T> = new EventEmitter<T>(true);

  /**
   * A function that determines if a specific row is locked (disabled).
   *
   * This function receives a row item as an argument and returns a boolean indicating
   * whether the row should be locked (`true`) or enabled (`false`).
   */
  @Input() isRowLocked!: (rowItem: T) => boolean;

  /**
   * Configuration for enabling drag-and-drop functionality within the datagrid.
   * By default, drag and drop is disabled. To enable it, provide a valid configuration object
   * implementing the @see DatagridDragConfig interface.
   */
  @Input() dragConfig!: DatagridDragConfig;

  /**
   * An array of properties used for advanced filtering in FilterMode.Advanced
   */
  @Input() filterableProperties: FilterablePropertyDefinition[] = [];

  /**
   * Specifies the type of global filter to enable.
   * - `FilterMode.Quick`: Enables the quick filter.
   * - `FilterMode.Advanced`: Enables the advanced filter.
   * - `FilterMode.AdvancedOnly`: Enables only the advanced filter.
   * - `FilterMode.Combined`: Enables the quick and advanced filters together (combined with AND by the host).
   *
   * When the filter is enabled, the component will emit the `searchTermChange`/`advancedFilterChange` event whenever the filter changes.
   * If not set, no filter will be displayed.
   */
  @Input() filterMode?: FilterMode;

  /**
   * Action definitions for the single row actions.
   */
  @Input() singleRowActions: ActionDefinition[] | null = null;

  /**
   * Controls whether the datagrid selection should be preserved on filtering.
   */
  @Input() preserveExistingSelectionOnFilter = false;

  /**
   * Controls whether the datagrid uses virtual scrolling to render data.
   * Virtual scrolling improves performance with large datasets by only rendering
   * rows that are currently visible in the viewport.
   *
   * @remarks
   * Virtual scrolling has the following limitations:
   * - Requires fixed row height for accurate scroll position calculations
   * - Cell text is always truncated to maintain consistent row heights
   * - Expandable rows are not supported due to height constraints
   * - Only works with server-driven data mode
   *
   * @default false
   */
  @Input() virtualScrolling = false;

  /**
   * Controls whether the "unsort" step is removed from the column sort cycle for
   * every column in the grid.
   * - `true` (default): sorting toggles ASC ↔ DESC only; a sorted column cannot
   *   be returned to the unsorted state by clicking its header.
   * - `false`: sorting cycles ASC → DESC → unsorted (Clarity's default behavior).
   *
   * A column may override this grid-level default via
   * {@link ColumnDefinition.disableUnsort}.
   *
   * @default true
   */
  @Input() disableUnsort = true;

  /**
   * Adds a column actions menu to the header of every column in the grid.
   *
   * The menu gathers actions the column can already perform: sorting and filtering when the column
   * is sortable/filterable, Pin Column when it is {@link ColumnDefinition.pinnable}, and moving the
   * column left or right.
   *
   * @default false - the menu is opt-in.
   */
  @Input() enableColumnActions = false;

  /**
   * Application actions to offer in the actions menu of every column, after the built-in ones.
   *
   * The same list is used for all columns, so these are the actions that apply to whichever column
   * they are invoked from - "Copy column values", say. Clicking one reports it through
   * {@link actionClick} with the {@link ColumnDefinition} it was invoked from as the event's context,
   * which is how the handler knows the column. For an action that only belongs on one column, use
   * {@link ColumnDefinition.actions} instead; those are appended after these.
   *
   * Requires {@link enableColumnActions}, which is what renders the menu in the first place.
   */
  @Input() columnActions: ActionDefinition[] | null = null;

  /**
   * Input for providing data when virtual scrolling is enabled.
   * <code>gridItems</code> should not be used in this case. With <code>treeConfig</code>, the data
   * are the roots of the tree.
   */
  @Input() dataRange: ClrDatagridVirtualScrollRangeInterface<T> = {
    total: 100,
    skip: 0,
    data: [],
  };

  /**
   * Data source for the Datagrid, represented as an array of row objects.
   *
   * Each object in this array corresponds to a row in the Datagrid, where
   * individual fields map to columns based on each column's `field` property
   * as defined in {@link ColumnDefinition}.
   */
  @Input() gridItems!: T[];

  /**
   * Renders the datagrid as a tree: `gridItems` are the roots, or `dataRange` with `virtualScrolling`,
   * and their children are loaded the first time their row is expanded.
   *
   * Only works with `serverDrivenDatagrid`; other grids ignore it. With `virtualScrolling`,
   * `refreshVirtualGridData` asks for a range of roots, and the children add to the rows to scroll
   * through as they load.
   * A tree has no expandable rows, so `rowDetailContent` is not rendered. Rows are matched by
   * `trackByGridItemProperty` or `trackByFunction`, which must be unique across the whole tree.
   */
  @Input() treeConfig?: DatagridTreeConfig<T>;

  /**
   * Emits the updated page size {@link pageSize} to the parent component when changed.
   */
  @Output() pageSizeChange = new EventEmitter<number>();

  /**
   * Emits the updated gridItems to the parent component when changed.
   */
  @Output() gridItemsChange: EventEmitter<T[]> = new EventEmitter<T[]>();

  /**
   * Emits when advanced filter criteria changes.
   */
  @Output() advancedFilterChange: EventEmitter<PropertyFilter[]> = new EventEmitter<PropertyFilter[]>();

  /**
   * Emits the active advanced filters when the user changes them, together with `advancedFilterChange`.
   * The change event of `[(propertyFilters)]`.
   */
  @Output() propertyFiltersChange: EventEmitter<PropertyFilter[]> = new EventEmitter<PropertyFilter[]>();

  /**
   * Emits the updated column definitions {@link columns} to the parent component when changed.
   */
  @Output() columnDefsChange: EventEmitter<ColumnDefinition<T>[]> = new EventEmitter<ColumnDefinition<T>[]>();

  /**
   * Emits the updated selected items {@link selectedItems} when changed.
   */
  @Output() selectedItemsChange: EventEmitter<T[]> = new EventEmitter<T[]>();

  /**
   * Event emitter to tell the hosting view that user has requested to export list data
   */
  @Output() exportDataEvent: EventEmitter<ExportStatus> = new EventEmitter<ExportStatus>();

  /**
   * Event emitter to tell hosting view that search term, used for filtering has changed.
   */
  @Output() searchTermChange: EventEmitter<string> = new EventEmitter<string>();

  /**
   * Event emitter to tell hosting view that size of column has changed.
   */
  @Output() columnResize: EventEmitter<ColumnResize> = new EventEmitter<ColumnResize>();

  /**
   * Event emitter to tell hosting view that sort order of column has changed.
   */
  @Output() columnSortOrderChange: EventEmitter<ColumnSortOrder> = new EventEmitter<ColumnSortOrder>();

  /**
   * Event emitter to tell hosting view that hidden state of column has changed.
   */
  @Output() columnHiddenStateChange: EventEmitter<ColumnHiddenState> = new EventEmitter<ColumnHiddenState>();

  /**
   * Event emitter to tell hosting view that the user pinned or unpinned a column.
   */
  @Output() columnPinnedChange: EventEmitter<ColumnPinnedState> = new EventEmitter<ColumnPinnedState>();

  /**
   * Event emitter to tell hosting view that column filtering has changed.
   */
  @Output() columnFilterChange: EventEmitter<ColumnFilterChange> = new EventEmitter<ColumnFilterChange>();

  /**
   * Event emitter emitted when the data needs to be refreshed,
   * based on user action or external ones.
   */
  @Output() refreshGridData: EventEmitter<ClrDatagridStateInterface> = new EventEmitter<ClrDatagridStateInterface>();

  /**
   * Event emitter emits when data in the grid with virtual scrolling needs to be refreshed.
   */
  @Output() refreshVirtualGridData: EventEmitter<ClrDatagridStateInterface> =
    new EventEmitter<ClrDatagridStateInterface>();

  /**
   * Event emitter triggered when a single-row action or actionbar action is clicked.
   * The emitted event contains information about the action that was clicked. {@link ActionClickEvent}
   */
  @Output() actionClick = new EventEmitter<ActionClickEvent>();

  /**
   * Event emitter triggered when the single-row action menu is opened.
   * The emitted event contains information about the open state and the actions associated with the menu. {@link SingleRowActionOpen}
   */
  @Output() rowActionMenuOpenChange = new EventEmitter<SingleRowActionOpen>();

  /**
   * Event emitter triggered when a right-click event is performed on a grid row.
   */
  @Output() openContextMenu: EventEmitter<ContextMenuEvent> = new EventEmitter<ContextMenuEvent>();

  /**
   * Event emitter to tell hosting view that column order has changed.
   */
  @Output() columnOrderChange: EventEmitter<ColumnOrderChanged> = new EventEmitter<ColumnOrderChanged>();

  /**
   * Emits when a row of the tree is expanded or collapsed, by the user or because its children came
   * back empty or failed to load. Errors of `treeConfig.getChildren` are for the app to handle.
   */
  @Output() treeExpandedChange = new EventEmitter<TreeExpandedState<T>>();

  @HostBinding('class.embedded-flex-component') protected applyFlexLayout = true;
  @HostBinding('class') protected zoomLevel: ZoomLevel = ZoomLevel.none;

  protected gridLayoutModel: GridLayoutModel = {
    compact: true,
    disabled: false,
    stretchToParentHeight: true,
  };
  protected gridFooterModel: GridFooterModel = {
    showFooter: true,
    hideColumnToggle: false,
    enableCustomExport: false,
  };
  protected readonly ColumnMoveDirection = ColumnMoveDirection;
  protected readonly defaultUnsetValue: string = undefined as unknown as string;
  protected readonly defaultUnsortedOrder: ClrDatagridSortOrder = ClrDatagridSortOrder.UNSORTED;
  protected readonly dgStrings: DatagridStrings;
  protected enableSingleRowActions = false;

  @ViewChild(ClrDatagrid, { static: true }) private clrDatagrid!: ClrDatagrid;

  readonly #defaultActionButtonClass: string = ActionBarLayout.flatCompact;
  readonly #interpolationExpression: RegExp = /\{(\d+)\}/g;
  readonly #unsubscribeSubject: Subject<void> = new Subject<void>();
  readonly #zoomLevelSubscription: Subscription = new Subscription();
  readonly #pendingRowNotifications = new Set<ReturnType<typeof setTimeout>>();

  /**
   * Array of objects defining the properties of each column in the Datagrid.
   *
   * @type ColumnDefinition
   */
  #dgColumns!: ColumnDefinition<T>[];
  // The column defined first, which carries the tree toggle when no column is marked with `treeToggle`.
  #firstColumn: ColumnDefinition<T> | undefined;
  #selectionType: SelectionType = SelectionType.Single;
  #selectedItems: T[] = [];
  #rowSelectionMode = true;
  #actionBarActions: ActionDefinition[] = [];
  /**
   * Disable datagrid rows, has the same value as
   * 'disabled' input and is changed when this input is changed.
   * It is needed only because in some modals when the grid is init with
   * disabled state equal to true this state is not apply on row select column
   * and row's checkbox/radiobuttons for selection are enabled for disabled grid.
   * The resolution of this problem is the row disabled state to be init in ngAfterViewInit
   * method on a base of 'disabled' input.
   * Default: false
   */
  #areRowsDisabled = false;
  #pageSize = 0;
  /**
   * Whether there are applied advanced filters
   */
  #hasAdvancedFilters = false;

  #propertyFilters: PropertyFilter[] = [];
  #wrapCellText = true;

  constructor(
    datagridStrings: DatagridStrings,
    @Inject(uniqueIdToken) private readonly uid: string,
    private cdr: ChangeDetectorRef,
    private readonly exportProviderService: ExportProviderService,
    @Optional() private readonly groupService: DragAndDropGroupService,
    @Optional() private readonly zoomLevelService: ZoomLevelService
  ) {
    ClarityIcons.addIcons(angleIcon, banIcon, dragHandleIcon, plusIcon);
    this.dgStrings = {
      ...datagridStrings,
    };
  }

  /**
   * Input property for the grid layout configuration.
   * Allows the consumer of the component to provide configuration values.
   *
   * @See GridLayoutModel
   */
  @Input()
  get layoutModel(): GridLayoutModel {
    return { ...this.gridLayoutModel };
  }

  set layoutModel(config: GridLayoutModel) {
    this.gridLayoutModel = {
      ...config,
      compact: config?.compact ?? true,
      stretchToParentHeight: config?.stretchToParentHeight ?? true,
    };
    this.applyFlexLayout = !!this.gridLayoutModel.stretchToParentHeight;
  }

  /**
   * Input property for the footer configuration.
   * Allows the consumer of the component to provide configuration values.
   *
   * @See GridFooterModel
   */
  @Input()
  get footerModel(): GridFooterModel {
    return { ...this.gridFooterModel };
  }

  set footerModel(config: GridFooterModel) {
    this.gridFooterModel = {
      ...config,
      showFooter: config?.showFooter ?? true,
    };
  }

  /**
   * The active advanced filters, passed on to the filter bar. Supports two-way binding:
   * `[(propertyFilters)]="filters"`, e.g. to restore a saved view or keep the grid's data in sync with the pills.
   * Setting it does not emit `propertyFiltersChange` or `advancedFilterChange`.
   */
  @Input()
  get propertyFilters(): PropertyFilter[] {
    return this.#propertyFilters;
  }

  set propertyFilters(value: PropertyFilter[]) {
    this.#propertyFilters = value ?? [];
    this.#hasAdvancedFilters = this.#propertyFilters.length > 0;
  }

  /**
   * Array of column definitions that configure the appearance and behavior of each column in the Datagrid.
   *
   * Each object in this array represents a column {@link ColumnDefinition}.
   * The required ColumnDefinition properties are:
   * - `displayName`: The text for the column header.
   * - `field`: The name of the property in the data source to be shown in the column.
   */
  @Input()
  get columns(): ColumnDefinition<T>[] {
    return this.#dgColumns;
  }

  set columns(columns: ColumnDefinition<T>[]) {
    this.#dgColumns = columns;
    if (columns) {
      // Moving columns hands them back in a new order; the first one keeps the toggle all the same.
      if (!this.#firstColumn || !columns.includes(this.#firstColumn)) {
        this.#firstColumn = columns[0];
      }
      const visibleColumns = columns.filter((column: ColumnDefinition<T>) => !column.hidden);
      if (this.needsColumnViewsRebuild(visibleColumns)) {
        this.rebuildColumnViews(visibleColumns);
      } else {
        this.visibleColumns = visibleColumns;
      }
      this.columnDefsChange.emit(this.#dgColumns);
    }

    if (this.clrDatagrid.columns) {
      this.clrDatagrid.dataChanged();
    }
  }

  /**
   * Defines the grid selection type.
   * Accepts a value from `SelectionType` enum {@link SelectionType}, which specifies the row selection behavior:
   * - `SelectionType.NONE`: No rows are selectable.
   * - `SelectionType.SINGLE_SELECT` (default): Only one row can be selected at a time.
   * - `SelectionType.MULTI_SELECT`: Multiple rows can be selected.
   *
   * Defaults to `SelectionType.SINGLE_SELECT`.
   */
  @Input()
  get selectionType(): SelectionType {
    return this.#selectionType;
  }

  set selectionType(type: SelectionType | string) {
    // guard against malformed component bindings to unset variables
    if (type !== undefined) {
      this.#selectionType = selectionTypeAttribute(type);

      if (this.clrDatagrid) {
        this.initGridSelection();
      }
    }
  }
  /**
   * Array of grid items {@link gridItems} which to be selected.
   */
  @Input()
  get selectedItems(): T[] {
    return this.#selectedItems;
  }
  set selectedItems(items: T[]) {
    this.#selectedItems = Array.isArray(items) ? items.filter((item: T) => item !== undefined) : [];

    this.cdr.detectChanges();
  }

  /**
   * Enables or disables selection/deselection of rows when a row is clicked.
   * If `SelectionType` is set to `NONE`, row selection is automatically disabled, regardless of this setting.
   * Defaults to `true`.
   */
  @Input()
  get rowSelectionMode(): boolean {
    // Clarity 15 allows row selection even though the selection mode is none.
    // Ensure that row selection mode is false when selection mode is none.
    return this.#selectionType === SelectionType.None ? false : this.#rowSelectionMode;
  }

  set rowSelectionMode(value: boolean) {
    this.#rowSelectionMode = value;
  }

  /**
   * Action definitions for the action bar.
   */
  @Input()
  get actionBarActions(): ActionDefinition[] {
    return this.#actionBarActions;
  }

  set actionBarActions(actions: ActionDefinition[] | null) {
    if (actions) {
      actions.forEach((action: ActionDefinition) => {
        action.class = action.class || this.#defaultActionButtonClass;
      });
      this.#actionBarActions = actions;
    }
  }

  /**
   * Sets the number of items displayed per page in the datagrid.
   * By default, no page size is set.
   */
  @Input()
  get pageSize(): number {
    return this.#pageSize;
  }

  set pageSize(value: number) {
    this.#pageSize = value;
    if (value > 0) {
      this.pageSizeChange.emit(this.#pageSize);
    }
  }

  @Input()
  set datagridLabels(overriddenStrings: Partial<DatagridStrings>) {
    if (overriddenStrings) {
      for (const key of Object.keys(overriddenStrings) as Array<keyof DatagridStrings>) {
        this.dgStrings[key] = overriddenStrings[key] || '';
      }
    }
  }

  /**
   * Defines whether the content in the cells of the datagrid should be wrapped
   * {@see DatagridContentNoWrapDirective}.
   */
  get wrapText(): boolean {
    return this.#wrapCellText;
  }

  set wrapText(value: boolean) {
    if (value !== this.#wrapCellText) {
      this.#wrapCellText = value;
      this.cdr.markForCheck();
    }
  }

  protected get rowsDisabled(): boolean {
    return this.#areRowsDisabled;
  }

  protected get enableToolBar(): boolean {
    return !!this.actionBarActions?.length || (this.filterMode !== null && this.filterMode !== undefined);
  }

  protected get enableExportButton(): boolean {
    return !!this.gridFooterModel.enableCustomExport || !!this.gridFooterModel.clientSideExportConfig;
  }

  protected get selectedItemsCount() {
    return this.#selectedItems ? this.#selectedItems.length : 0;
  }

  protected get showDeselectAll(): boolean {
    return this.#selectionType === SelectionType.Multi;
  }

  protected get deselectAllDisabled(): boolean {
    return this.selectedItemsCount === 0;
  }

  protected get filteredItemsCount(): number {
    let filteredItemsCount = 0;
    if (this.searchTerm?.length > 0 || this.#hasAdvancedFilters) {
      filteredItemsCount = this.totalItems;
    }
    return filteredItemsCount;
  }

  ngOnInit(): void {
    this.initGridSelection();
    this.initTotalItemsCount();
    if (this.zoomLevelService) {
      this.zoomLevelService.onChange.subscribe((v: ZoomLevel) => (this.zoomLevel = v));
    }
  }

  ngAfterViewInit() {
    this.#areRowsDisabled = !!this.gridLayoutModel.disabled;
  }

  ngOnDestroy() {
    this.#pendingRowNotifications.forEach(handle => clearTimeout(handle));
    this.#pendingRowNotifications.clear();
    this.#unsubscribeSubject.next();
    this.#unsubscribeSubject.complete();
    this.#zoomLevelSubscription.unsubscribe();
  }

  resize(): void {
    this.clrDatagrid.resize();
  }

  onModelChange(): void {
    this.cdr.markForCheck();
  }

  onContextMenu($event: MouseEvent, item: T): void {
    if (
      this.#selectionType !== SelectionType.None &&
      !this.isItemSelected(item) &&
      (!this.isRowLocked || !this.isRowLocked(item))
    ) {
      this.#selectedItems = [];
      this.updateSelectedItems(item);
    }
    const targets: T[] = this.#selectionType === SelectionType.Multi ? this.#selectedItems : [item];
    $event.preventDefault();
    this.openContextMenu.emit({ event: $event, context: targets });
  }

  onColumnOrderChange(data: ColumnOrderChanged) {
    this.columns = data.columns;

    this.visibleColumns = this.columns.filter((column: ColumnDefinition<T>) => !column.hidden);
    this.cdr.detectChanges();
    //Without resize when the grid is empty and column is moved
    //the columns are not displayed correctly
    this.resize();

    this.columnOrderChange.emit(data);
  }

  /**
   * Virtual scroll event handler. Called when visible data range has changed
   */
  renderedRangeChange($event: ListRange) {
    const currentPageState: ClrDatagridStateInterface = {
      page: { size: $event.end - $event.start, from: $event.start },
    };

    if ($event.start === 0 && $event.end === 0) {
      return;
    }

    this.refreshVirtualGridData.emit(currentPageState);
    this.cdr.detectChanges();
  }

  /**
   * Fetches the children of `item` again, or of the whole tree when no item is given.
   */
  reloadTreeChildren(item?: T): void {
    this.clrDatagrid.reloadTreeChildren(item);
  }

  /**
   * Expands every row of the tree. The rows that come in afterwards, on any page, come in expanded too until a row
   * is collapsed.
   */
  expandAllTreeRows(): void {
    this.clrDatagrid.expandAllTreeRows();
  }

  /**
   * Collapses every row of the tree, on every page.
   */
  collapseAllTreeRows(): void {
    this.clrDatagrid.collapseAllTreeRows();
  }

  /**
   * Scrolls to a specified index when virtual scrolling is enabled.
   */
  scrollToIndex(index: number, behavior?: ScrollBehavior): void {
    if (this.virtualScrolling) {
      this.clrDatagrid.virtualScroll.scrollToIndex(index, behavior);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['gridItems'] && changes['gridItems'].currentValue) {
      this.gridItemsChange.emit(this.gridItems);
      this.preselectDetail();

      if (!this.serverDrivenDatagrid) {
        this.totalItems = this.gridItems.length;
        this.listItemsCount = this.gridItems.length;
      } else if (!changes['gridItems'].isFirstChange() && this.selectionType === SelectionType.Multi) {
        this.notifyOnChanges();
      }
    }
    // inform Clarity datagrid component for building headers
    if (
      changes['columns'] &&
      Array.isArray(changes['columns'].currentValue) &&
      changes['columns'].currentValue.length
    ) {
      this.cdr.detectChanges();
    }
    //Skip first initial change of disabled field, initially the
    //areRowsDisabled field is updated in ngAfterViewInit method
    if (changes.layoutModel?.currentValue && !changes.layoutModel.isFirstChange()) {
      this.#areRowsDisabled = !!this.gridLayoutModel?.disabled;
    }

    if (changes['singleRowActions']) {
      this.initActionTypes();
    }

    const treeInputs = changes['treeConfig'] || changes['serverDrivenDatagrid'];
    if (treeInputs && this.treeConfig && !this.serverDrivenDatagrid && isDevMode()) {
      console.warn('appfx-datagrid: treeConfig needs serverDrivenDatagrid; rendering flat rows.');
    }
  }

  /**
   * Wrapper around trackByFn intended for identity comparison only.
   * The index passed (0) is a dummy value and should not be relied upon.
   */
  trackByGridItemFn = (item: T) => this.trackByFn(0, <T>(item || {}));

  trackByColumnId(index: number, column: ColumnDefinition<T>): string {
    return column.uid || column.displayName;
  }

  buildRowDetailContentId(index: number): string {
    return `datagrid-${this.uid}-row-detail-${index}`;
  }

  onAdvancedFilterCriteriaChange(filterCriteria: PropertyFilter[]): void {
    // We need to know if there are filters, because of filteredItemsCount
    this.#hasAdvancedFilters = filterCriteria ? filterCriteria.length > 0 : false;
    // Keep the last emitted state, so the filter bar starts from it when it is shown again.
    this.#propertyFilters = filterCriteria ?? [];
    this.advancedFilterChange.emit(filterCriteria);
    this.propertyFiltersChange.emit(filterCriteria);
  }

  /**
   * Handles datagrid selected items changes.
   * It is public because is use from directives to emit selection
   * change events (see DatagridPreserveSelection directive).
   */
  onSelectedItemsChange(selected: T[]): void {
    this.#selectedItems = selected;
    this.selectedItemsChange.emit(selected);
  }

  /**
   * Return DataGrid footer label.
   * - Return "datagridLabels.footer" property, if defined.
   * - If there is one item -> 1 item
   * - If there is no paging -> {0} items
   * - Else -> {1} - {2} of {0} items
   */
  getFooterMessage(totalItems: number, pageSize?: number, firstItem?: number, lastItem?: number): string {
    let footer: string | undefined = this.dgStrings.footer;
    if (footer) {
      // Footer is overridden.
      return this.interpolateMessage(footer, [totalItems, firstItem, lastItem]);
    }

    // Flag indicating when to show current range of loaded items (e.g. {1} - {2} of {0} items)
    const showRange =
      (pageSize !== undefined && pageSize > 0 && totalItems > pageSize) ||
      (lastItem !== undefined &&
        firstItem !== undefined &&
        this.virtualScrolling &&
        totalItems > 0 &&
        totalItems > lastItem - firstItem + 1);

    if (totalItems === 1) {
      footer = this.dgStrings.singleItem;
    } else if (showRange) {
      footer = this.interpolateMessage(this.dgStrings.pagedItems, [totalItems, firstItem, lastItem]);
    } else {
      footer = this.interpolateMessage(this.dgStrings.multipleItems, [totalItems]);
    }
    return footer;
  }

  toggleAll(): void {
    if (this.clrDatagrid) {
      this.clrDatagrid.allSelected = !this.clrDatagrid.allSelected;
    }
  }

  /**
   * Whether the cells of a column carry the tree toggle: the columns marked with `treeToggle`, else
   * the column defined first, and the first column on screen while none of those is shown.
   */
  protected hasTreeToggle(column: ColumnDefinition<T>): boolean {
    const marked = this.columns.some(definition => definition.treeToggle)
      ? (definition: ColumnDefinition<T>) => !!definition.treeToggle
      : (definition: ColumnDefinition<T>) => definition === this.#firstColumn;
    return marked(column) || (!this.visibleColumns.some(marked) && column === this.visibleColumns[0]);
  }

  protected getExpandDetailsLabel(item: T): string {
    if (!this.hasExpandableRows(item)) {
      return '';
    }
    const itemName: string = (item as any)[this.visibleColumns?.[0]?.field || ''] || '';
    return this.interpolateMessage(this.dgStrings.expandDetailsPaneLabel, [itemName]);
  }

  protected getCollapseDetailsLabel(item: T): string {
    if (!this.hasExpandableRows(item)) {
      return '';
    }
    const itemName: string = (item as any)[this.visibleColumns?.[0]?.field || ''] || '';
    return this.interpolateMessage(this.dgStrings.collapseDetailsPaneLabel, [itemName]);
  }

  protected onColumnResize(columnSize: number, column: ColumnDefinition<T>): void {
    // Kept on the definition so a rebuild of the column views binds it back, see rebuildColumnViews.
    // Otherwise showing a column while another one is pinned would reset the widths of the others.
    column.width = `${columnSize}px`;
    this.columnResize.emit({ columnSize: columnSize, column: column });
  }

  protected onPinnedChange(pinned: boolean, column: ColumnDefinition<T>): void {
    // The column definition is the source of truth for the binding, so it has to be updated or the
    // next change detection would push the previous value back onto the column.
    column.pinned = pinned;
    this.columnPinnedChange.emit({ pinned: pinned, column: column });
  }

  protected onSortOrderChange(sortOrder: ClrDatagridSortOrder, column: ColumnDefinition<T>): void {
    const columnSortOrder = {
      sortOrder: sortOrder,
      column: column,
    };
    if (this.gridFooterModel?.clientSideExportConfig?.sort) {
      this.gridFooterModel.clientSideExportConfig.sortOrder = columnSortOrder;
    }
    this.columnSortOrderChange.emit(columnSortOrder);
    this.columns.forEach(col => (col.defaultSortOrder = this.defaultUnsortedOrder));
    column.defaultSortOrder = sortOrder;
  }

  protected onDeselectAllClick(): void {
    this.#selectedItems = [];
    this.selectedItemsChange.emit(this.#selectedItems);
  }

  protected onSelectAllInVirtualGrid(isSelect: boolean) {
    if (isSelect) {
      // Select all
      // Append all currently loaded records to the existing selection
      const newSelection = [...this.#selectedItems];
      this.dataRange.data.forEach(item => {
        if (!this.#selectedItems.some(selected => this.trackByGridItemFn(selected) === this.trackByGridItemFn(item))) {
          newSelection.push(item);
        }
      });
      this.#selectedItems = newSelection;

      this.selectedItemsChange.emit(newSelection);
    } else {
      // Deselect all
      this.onDeselectAllClick();
    }
  }

  protected onDragStart(row: T): void {
    this.setDraggedItems(row);
  }

  protected onDragMove(): void {
    // note mibryamov: since the default strategy for change detection is
    // OnPush, if we don't mark the view changed on every drag move, when
    // you stop the dragging without triggering OnDrop on the target area,
    // the dragging ghost element is not positioned as expected when
    // disappearing, it goes to the top-left corner of the page instead of
    // going to the drop handle icon from where the drag is triggered. To
    // prevent this we should mark the view changed on every move.
    this.cdr.markForCheck();
  }

  protected onFilterChange(filterValue: unknown, column: ColumnDefinition<T>): void {
    // Kept on the definition so a rebuild of the column views binds it back, see rebuildColumnViews.
    // Otherwise showing a column while another one is pinned would drop the filters of the others.
    column.defaultFilterValue = filterValue;
    this.columnFilterChange.emit({
      filterValue: filterValue,
      column: column,
    });
  }

  protected onColumnHiddenStateChange(value: ColumnHiddenState): void {
    this.columnHiddenStateChange.emit(value);
    if (this.gridItems && this.gridItems.length === 0 && value.hidden === false) {
      // Force change detection otherwise column is not shown when grid is empty
      this.cdr.detectChanges();
      this.resize();
    }
  }

  protected refreshGrid(state: ClrDatagridStateInterface): void {
    if (this.virtualScrolling) {
      return;
    }

    // There is a 'cosmetic' change in Clarity 2 in the page provider.
    // The change is related to using firstItem & lastItem in generating page info, when there are no items.
    // However, this breaks our data retrieval. For this reason, we are keeping the page state as it was before.
    if (state.page && state.page.from === -1) {
      state.page.from = 0;
    }
    if (state.page && state.page.to === -1) {
      state.page.to = 0;
    }
    this.refreshGridData.emit(state);
    if (this.detailState) {
      this.cdr.detectChanges();
    }
  }

  protected onExportEvent(exportStatus: ExportStatus): void {
    if (this.footerModel.enableCustomExport || this.footerModel.clientSideExportConfig?.customExport) {
      // If custom export is enabled, emit the export event and return.
      this.exportDataEvent.emit(exportStatus);
      return;
    }
    if (this.footerModel.clientSideExportConfig) {
      // If client-side export configuration is available, process with the export.
      const datagridItemSet: DatagridItemSet = {
        totalDatagridItems: this.gridItems,
        selectedItems: this.selectedItems,
        filteredDatagridItems: [],
      };
      this.exportProviderService.exportUIOnlyData(
        this.footerModel.clientSideExportConfig,
        exportStatus,
        datagridItemSet
      );
    }
  }

  /**
   * The actions to offer in one column's menu: the grid-wide ones first, then the column's own, so a
   * column adds to the shared set rather than reordering it.
   */
  protected getColumnActions(column: ColumnDefinition<T>): ActionDefinition[] {
    const actions = [...(this.columnActions ?? [])];
    if (column.actions?.length) {
      actions.push(...column.actions);
    }
    return actions;
  }

  /**
   * Reported through the same output as the action bar and row actions, with the column as the
   * context - the menu is per column, so that is what identifies where the action was invoked.
   *
   * Kept separate from `onActionClick` because that one falls back to the selected items when it has
   * no context, which is not a sensible default for a column.
   */
  protected onColumnActionClick(action: ActionDefinition, column: ColumnDefinition<T>): void {
    // A disabled menu item is styled and announced as disabled but still receives the click - it is
    // not a disabled button - so every handler in this menu turns the click away itself.
    if (!action.enabled) {
      return;
    }

    this.actionClick.emit({ action: action, context: column });
  }

  protected onActionClick(action: ActionDefinition, context?: T | T[]): void {
    // We have context when is clicked row action
    // when the action bar action is clicked the context is the selected items
    if (!context) {
      context = this.#selectedItems;
    }
    this.actionClick.emit({ action: action, context: context });
  }

  protected onRowActionOverflowOpen(open: boolean, actions: ActionDefinition[] | null, item: T): void {
    this.rowActionMenuOpenChange.emit({
      open: open,
      actions: actions,
      context: item,
    });
  }

  protected onAdvancedSearchTermChange(searchTerm: string): void {
    // We need the search term, because of filteredItemsCount
    this.searchTerm = searchTerm;
    this.searchTermChange.emit(searchTerm);
  }

  /**
   * Update "detailState" with the latest value
   * @param state
   */
  protected onDetailStateChange(state: T): void {
    if (state !== this.detailState) {
      this.detailState = state;
      this.detailStateChange.emit(state);
    }
  }

  /**
   * Angular ngFor optimization:
   * By allowing client to specify a given function or property key lookup expression
   * the looping and binding over large datasets can now offer performance.
   * The default Angular differ offered is slower since it does a complete object comparison.
   */
  protected trackByFn(index: number, gridItem: T): T {
    if (this.trackByGridItemProperty) {
      const result = getNestedProperty<T>(gridItem, this.trackByGridItemProperty);
      if (result.isValid) {
        return result.value as T;
      }
    }

    if (this.trackByFunction) {
      return this.trackByFunction(index, gridItem);
    }

    return gridItem;
  }

  protected isItemSelected(item: T): boolean {
    for (const selectedItem of this.#selectedItems) {
      if (selectedItem === item) {
        return true;
      }
    }
    return false;
  }
  protected dropGroup(group: string): CdkDropList[] {
    return this.groupService?.getGroupItems(group) ?? [];
  }

  /**
   * Whether showing `visibleColumns` would make the `@for` loops create a column or cell in front of a
   * rendered pinned one. Clarity moves pinned cells into the row's pinned container, out of the parent
   * the cells are projected into, so inserting in front of one throws `NotFoundError` from
   * `insertBefore` and the new column never renders. This happens when a column is shown again, or when
   * the column definitions are replaced by new objects, while a column is pinned. Moves and hides only
   * reuse or remove views, so they never need it.
   */
  private needsColumnViewsRebuild(visibleColumns: ColumnDefinition<T>[]): boolean {
    const rendered = this.visibleColumns || [];
    return (
      !!this.clrDatagrid?.columns &&
      rendered.some((column: ColumnDefinition<T>) => column.pinned) &&
      visibleColumns.some((column: ColumnDefinition<T>) => !rendered.includes(column))
    );
  }

  /**
   * Renders `visibleColumns` by destroying every column and cell view first, so the `@for` loops have
   * nothing to insert in front of. Column state that has to survive this is kept on the column
   * definitions - `defaultSortOrder`, `defaultFilterValue` and `width` - so the new views bind it back.
   */
  private rebuildColumnViews(visibleColumns: ColumnDefinition<T>[]): void {
    this.visibleColumns = [];
    this.cdr.detectChanges();
    this.visibleColumns = visibleColumns;
    this.cdr.detectChanges();
    // The columns are measured from scratch, and this also covers an empty grid, where the datagrid
    // does not re-render the columns on its own.
    this.resize();
  }

  private hasExpandableRows(item: T): boolean {
    return !!this.detailHeader || !!this.detailBody || !!(item as any)?.rowDetailRenderer || !!this.rowDetailContent;
  }

  private preselectDetail(): void {
    const isDetailEnabled: boolean = !!this.detailHeader || !!this.detailBody;
    if (isDetailEnabled && this.detailState && (this.trackByGridItemProperty || this.trackByFunction)) {
      const gridItems: T[] = this.gridItems || [];

      const matchingItems: T[] = gridItems.filter((item: T): boolean => {
        return this.trackByGridItemFn(item) === this.trackByGridItemFn(this.detailState as T);
      });
      if (matchingItems.length === 0) {
        // Hide detail pane when item is no longer present in the dataset. Child rows of a tree are
        // not among the roots; the datagrid closes the pane itself when such a row goes away.
        if (!this.treeConfig) {
          this.detailState = null;
        }
      } else {
        this.detailState = matchingItems[0];
        // In order for the datagrid detail caret button to be activated and
        // detail pane anchor to point to the grid item two change
        // detection cycles are required. Otherwise the detail pane is shown
        // but anchor and activated datagrid detail caret button are not.
        this.cdr.detectChanges();
      }
      this.cdr.markForCheck();
    }
  }

  private setDraggedItems(row: T): void {
    this.draggedItems = [];
    if (this.isItemSelected(row)) {
      this.draggedItems.push(...this.#selectedItems);
    } else {
      this.draggedItems.push(row);
    }
  }

  /**
   * Notifies clarity datagrid about data changes.
   * When <code>trackByFunction</code> or <code>trackByGridItemProperty</code>
   * is provided clarity datagrid is not able to pick up data changes in the
   * <code>rows</<code> collection and selection is messed up. Angular just
   * does not emit <code>QueryList<T>.changes</code> in this case.
   */
  private notifyOnChanges() {
    if (this.trackByGridItemProperty || this.trackByFunction) {
      const handle = setTimeout(() => {
        this.#pendingRowNotifications.delete(handle);
        this.clrDatagrid?.rows?.notifyOnChanges();
      });
      this.#pendingRowNotifications.add(handle);
    }
  }

  private initActionTypes(): void {
    if (this.singleRowActions) {
      this.enableSingleRowActions = true;
      this.cdr.markForCheck();
    }
  }

  private initGridSelection(): void {
    if (this.clrDatagrid) {
      this.clrDatagrid.identityFn = this.trackByGridItemFn;
    }

    if (this.preSelectFirstItem && this.gridItems && this.gridItems.length > 0) {
      // TODO: Find better solution, This will not work if we
      // have some default sorting
      this.#selectedItems = [this.gridItems[0]];
    }
  }

  private updateSelectedItems(item: T) {
    if (this.#selectionType === SelectionType.Single) {
      this.#selectedItems = [item];
    } else {
      this.#selectedItems.push(item);
    }

    this.selectedItemsChange.emit(this.#selectedItems);
  }

  private initTotalItemsCount() {
    if (!this.footerModel.showFooter || this.serverDrivenDatagrid) {
      return;
    }

    if (this.gridItems && this.gridItems.length > 0) {
      this.totalItems = this.gridItems.length;
      this.cdr.markForCheck();
    }

    // This clarity items (clrDatagrid.items) are all items if there are no pages
    // and only the items in the page if there are pages in the grid.
    // We can listen for changes and update the totalItems only if the grid doesn't use
    // pages. This is usable for example when the user filer data in the grid which doesn't
    // have pages, in this case we can show correctly the number of items displayed after filtering
    this.clrDatagrid.items.change
      .pipe(
        filter(() => this.pageSize <= 0),
        takeUntil(this.#unsubscribeSubject)
      )
      .subscribe((value: T[]) => {
        this.totalItems = value.length;
      });
  }

  private interpolateMessage(message: string, parameters: unknown[]): string {
    return message.replace(this.#interpolationExpression, (match: string, index: number) => {
      if (index >= parameters.length) {
        // There are fewer parameters than there are placeholders,
        // return the placeholder value.
        return match;
      }
      return String(parameters[index]);
    });
  }
}
