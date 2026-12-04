/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, NavigationEnd, Route, Router, RouterLink, RouterOutlet } from '@angular/router';
import { ClrAccordionModule } from '@clr/angular/accordion';
import { ClrDatagridModule, ClrDatagridSortOrder, ClrDatagridStringFilterInterface } from '@clr/angular/data/datagrid';
import {
  angleIcon,
  ClarityIcons,
  ClrIcon,
  infoCircleIcon,
  pencilIcon,
  plusIcon,
  trashIcon,
  userIcon,
} from '@clr/angular/icon';
import { ClrIfExpanded } from '@clr/angular/utils/conditional';
import { ClrLoadingModule } from '@clr/angular/utils/loading';
import { Subscription } from 'rxjs';

import { ClarityDocComponent } from '../clarity-doc';
import { DatagridDetailAccessibilityGuidance } from './accessibility/datagrid-detail-accessibility-guidance.component';
import { DatagridBasicStructureDemo } from './basic-structure/basic-structure';
import { Inventory } from './inventory/inventory';
import { User } from './inventory/user';
import { DatagridTreeFilesExample } from './tree-data/files-example';
import { ColorFilter } from './utils/color-filter';
import { PokemonComparator } from './utils/pokemon-comparator';
import { AiSkillComponent } from '../../../shared/ai-skill/ai-skill.component';
import { DocTabComponent } from '../../../shared/doc-tabs/doc-tab.component';
import { DocTabsComponent } from '../../../shared/doc-tabs/doc-tabs.component';
import { StyleDocsComponent } from '../../../shared/style-docs/style-docs.component';

class DateFilter implements ClrDatagridStringFilterInterface<User> {
  accepts(user: User, search: string): boolean {
    const date = (user.creation as Date).toDateString();
    return date === search || date.toLowerCase().indexOf(search) >= 0;
  }
}

type DemoRoute = Route & { data: { demoName: string } };

@Component({
  selector: 'clr-datagrid-demo',
  templateUrl: './datagrid.demo.html',
  providers: [Inventory],
  styleUrls: ['./datagrid.demo.main.scss', './datagrid.demo.scss'],
  host: {
    '[class.content-area]': 'true',
    '[class.dox-content-panel]': 'true',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DocTabsComponent,
    DocTabComponent,
    RouterLink,
    ClrDatagridModule,
    ColorFilter,
    ClrIfExpanded,
    ClrLoadingModule,
    ClrIcon,
    RouterOutlet,
    ClrAccordionModule,
    StyleDocsComponent,
    AiSkillComponent,
    DatagridDetailAccessibilityGuidance,
    DatagridBasicStructureDemo,
    DatagridTreeFilesExample,
    DatePipe,
  ],
})
export class DatagridDemo extends ClarityDocComponent implements OnInit, OnDestroy {
  readonly demoView = viewChild<ElementRef<HTMLDivElement>>('demoView');

  childRoutes: DemoRoute[] | undefined;

  previous = false;
  next = false;

  previousRoute: DemoRoute | undefined;
  nextRoute: DemoRoute | undefined;

  parentRoute = '';
  apis = [
    {
      name: 'ClrDatagrid',
      selector: 'clr-datagrid',
      props: [
        {
          name: '[clrDgCLoading]',
          type: 'Boolean',
          defaultValue: 'false',
          description: 'Freezes the datagrid while data is loading',
        },
        {
          name: '[clrDgItemsIdentityFn]',
          type: 'ClrDatagridItemsIdentityFunction<T>',
          defaultValue: 'undefined',
          description: 'Use this to pass a TrackBy function for entire datagrid.',
        },
        {
          name: '[clrLoadingMoreItems]',
          type: 'Boolean',
          defaultValue: 'false',
          description:
            'Used to shows an additional top and bottom rows, when virtual scroll is at the end and is still loading items',
        },
        {
          name: '(clrDgRefresh)',
          type: 'ClrDatagridStateInterface<T>',
          defaultValue: 'n/a',
          description: 'Output emitted whenever the data needs to be refreshed, based on user action or external ones',
        },
        {
          name: '[(clrDgSelected)]',
          type: 'T[]',
          defaultValue: '[]',
          description: 'An array of all selected items. For single selection, wrap the item in an array.',
        },
        {
          name: 'clrDgSelectionType',
          type: "'none' | 'single' | 'multi'",
          defaultValue: 'none',
          description: 'Explicitly sets the selection mode of the datagrid.',
        },
        {
          name: '[clrDgSingleSelectionAriaLabel]',
          type: 'string',
          defaultValue: 'Single selection header',
          description: 'Change / over-ride the text for single selection column header',
        },
        {
          name: '[clrDgSingleActionableAriaLabel]',
          type: 'string',
          defaultValue: 'Single actionable header',
          description: 'Change / over-ride the text for single action column header',
        },
        {
          name: '[clrDetailExpandableAriaLabel]',
          type: 'string',
          defaultValue: 'Toggle more row content',
          description: 'Change / over-ride the text for expandable row button.',
        },
        {
          name: '[clrDgDisablePageFocus]',
          type: 'Boolean',
          defaultValue: 'false',
          description: 'Set true to enable focus on the datagrid table container element after page change.',
        },
        {
          name: '[clrDgPreserveSelection]',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'Set to true to preserve selected rows between data changes. E.g - page changes or filter changes.',
        },
        {
          name: '[clrDgCustomSelectAllEnabled]',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'When true, the "select all" checkbox emits a custom event instead of using the built-in check-all logic. Use with (clrDgCustomSelectAll) to implement custom select-all behavior.',
        },
        {
          name: '(clrDgCustomSelectAll)',
          type: 'boolean',
          defaultValue: 'n/a',
          description:
            'Emits when the "select all" checkbox is clicked and [clrDgCustomSelectAllEnabled] is true. Emits true for select all and false for deselect all.',
        },
        {
          name: '[clrDgSelectAllDisabled]',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'When true, the "select all" checkbox in the datagrid header is disabled. Individual row checkboxes remain functional.',
        },
        {
          name: 'reloadTreeChildren(item?)',
          type: 'T',
          defaultValue: 'n/a',
          description: 'Tree data: fetches the children of the item again, or of the whole tree when no item is given.',
        },
        {
          name: 'expandAllTreeRows()',
          type: 'n/a',
          defaultValue: 'n/a',
          description:
            'Tree data: expands every row and fetches the children of every level. The rows that come in afterwards, on any page, come in expanded too until a row is collapsed.',
        },
        {
          name: 'collapseAllTreeRows()',
          type: 'n/a',
          defaultValue: 'n/a',
          description: 'Tree data: collapses every row, on every page.',
        },
      ],
    },
    {
      name: 'ClrDatagridRow',
      selector: 'clr-dg-row',
      props: [
        {
          name: '[clrDgItem]',
          type: 'T',
          defaultValue: '',
          description: 'A model of the row, used for selection, filtering, sorting and pagination.',
        },
        {
          name: '[(clrDgSelected)]',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Select or de-select an item.',
        },
        {
          name: '[clrDgSelectable]',
          type: 'boolean',
          defaultValue: 'true',
          description:
            "Set this to false if you don't want the row to be selectable (single or multicast select modes).",
        },
        {
          name: '[(clrDgExpanded)]',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'Whether the row is expanded: its expandable row detail, or with tree data, its children. Emits when the user expands or collapses the row.',
        },
        {
          name: '[clrDgTreeExpandable]',
          type: 'boolean',
          defaultValue: 'true',
          description:
            'Tree data: set this to false on rows that cannot have children, so they do not show the expand toggle. Rows that can show it until their children come back empty.',
        },
        {
          name: '[clrDgSkeletonLoading]',
          type: 'Boolean',
          defaultValue: 'false',
          description: 'Set this to true if the row data is not yet loaded to show row skeleton.',
        },
        {
          name: '[clrDgDetailOpenLabel]',
          type: 'string',
          defaultValue: 'Open',
          description: 'A string for the aria-label on the detail pane open button',
        },
        {
          name: '[clrDgDetailCloseLabel]',
          type: 'string',
          defaultValue: 'Close',
          description: 'A string for the aria-label on the detail pane open button',
        },
        {
          name: '[clrDgRowAriaLabel]',
          type: 'string',
          defaultValue: '',
          description: 'A model of the row, used for selection, filtering, sorting and pagination.',
        },
        {
          name: '[clrDgDetailDisabled]',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Set this to true if you want to disable the detail pane open button',
        },
        {
          name: '[clrDgDetailHidden]',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Set this to true if you want to hide the detail pane open button',
        },
      ],
    },
    {
      name: 'ClrDatagridActionOverflow',
      selector: 'clr-dg-action-overflow',
      props: [
        {
          name: '[clrDgActionOverflowButtonLabel]',
          type: 'string',
          defaultValue: 'Available actions',
          description: 'A label for the action overflow trigger button.',
        },
      ],
    },
    {
      name: 'ClrDatagridFilter',
      selector: 'clr-dg-filter',
      props: [
        {
          name: '[(clrDgFilterOpen)]',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Input / Output that sets or emits the open state of a filter.',
        },
        {
          name: '[clrDgFilter]',
          type: 'ClrDatagridFilterInterface<T> | RegisteredFilter<T, ClrDatagridFilterInterface<T>>',
          defaultValue: 'n/a',
          description: 'Bind a custom filter to a column.',
        },
        {
          name: '',
          type: '',
          defaultValue: '',
          description: '',
        },
      ],
    },
    {
      name: 'ClrDatagridColumn',
      selector: 'clr-dg-column',
      props: [
        {
          name: '[clrDgColType]',
          type: 'string | number',
          defaultValue: 'string',
          description: 'Designates usage of the built in string or number filters for a column filter.',
        },
        {
          name: '[clrDgField]',
          type: 'string',
          defaultValue: 'undefined',
          description: 'Set the model property that represents data in the column.',
        },
        {
          name: '[(clrDgPinned)]',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'Pins the column to the left of the datagrid, so it stays visible while the remaining columns are scrolled horizontally. Pinned columns keep their declaration order and are rendered after the built-in row controls. The pinned columns cannot take more than 85% of the datagrid width - past that they shrink to fit. Pinning is suspended while the detail pane is open. Two-way, so a Pin Column action inside the datagrid writes the new state back.',
        },
        {
          name: '[clrDgPinnable]',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'Lets the user pin and unpin the column from within the datagrid, through a pin toggle in the column header - or through Pin Column in the column actions menu, when the column has a clr-dg-column-actions, which then replaces the toggle. It only adds the control - the pinned state itself stays on [clrDgPinned].',
        },
        {
          name: '[clrFilterNumberMaxPlaceholder]',
          type: 'string',
          defaultValue: 'undefined',
          description: 'Placeholder text for max filter',
        },
        {
          name: '[clrFilterNumberMinPlaceholder]',
          type: 'string',
          defaultValue: 'undefined',
          description: 'Placeholder text for min filter',
        },
        {
          name: '[clrFilterStringPlaceholder]',
          type: 'string',
          defaultValue: 'undefined',
          description: 'Placeholder text for string filter.',
        },
        {
          name: '[clrDgSortBy]',
          type: 'ClrDatagridComparatorInterface<T> | string',
          defaultValue: 'undefined',
          description:
            'Bind to a custom sorting comparator or designate a string to be used with the build in DatagridPropertyComparator.',
        },
        {
          name: '[(clrDgSortOrder)]',
          type: 'ClrDatagridSortOrder | string',
          defaultValue: 'undefined',
          description:
            'Set the sort order for the column. You can sort the column in either ascending or descending order.',
        },
        {
          name: '[(clrFilterValue)]',
          type: 'string | [number, number]',
          defaultValue: null,
          description: 'Preset the filter value on columns to initialize the datagrid to a specific filtered state.',
        },
        {
          name: '(clrDgColumnResize)',
          type: 'number',
          defaultValue: null,
          description: "Emits when the column is resized. The value is the column's size in pixels.",
        },
        {
          name: 'clrDgTreeToggle',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'Tree data: shows the expand toggle and the indentation in this column. Defaults to the first column.',
        },
        {
          name: '',
          type: '',
          defaultValue: '',
          description: '',
        },
      ],
    },
    {
      name: 'ClrDatagridColumnActions',
      selector: 'clr-dg-column-actions',
      props: [
        {
          name: '[clrDgKeepFilterInHeader]',
          type: 'boolean',
          defaultValue: 'false',
          description:
            "Keeps the filter's own toggle in the column header instead of moving it into the menu, and the menu drops its Filter Column action in exchange. A column offers one way to reach its filter at a time, never two.",
        },
        {
          name: 'repositionMenu()',
          type: 'void',
          defaultValue: 'n/a',
          description:
            'Method. Re-anchors the open menu to its trigger, for an action that moved the column the menu belongs to. Called for you by an item with [clrCanClosePopover]="false", so an application only needs it when it moves a column by some other means.',
        },
        {
          name: 'focusAction(item)',
          type: 'void',
          defaultValue: 'n/a',
          description:
            'Method. Moves focus to one of the projected actions, keeping the keyboard in step with it - space and enter act on the item the menu considers current, not on whatever the browser has focused. Called for you when a clrDgColumnAction takes focus, so focusing an item by any means, including a plain focus() from outside, stays consistent.',
        },
      ],
    },
    {
      name: 'ClrDatagridColumnAction',
      selector: '[clrDgColumnAction]',
      props: [
        {
          name: '[clrDisabled]',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'Disables the item. It stays in the menu, announced as disabled and skipped by activation, rather than being hidden.',
        },
        {
          name: '[clrCanClosePopover]',
          type: 'boolean',
          defaultValue: 'true',
          description:
            'Whether activating the item closes the menu. Set it to false for an action that moves the column the menu belongs to: the menu is anchored to a trigger that travels with the column, so it is re-anchored to the trigger in its new place instead of being left behind. This is what the built-in Pin Column action does.',
        },
      ],
    },
    {
      name: 'ClrDatagridHideableColumn',
      selector: '[clrDgHideableColumn]',
      props: [
        {
          name: '[clrDgHideableColumn]',
          type: '{hidden: boolean}',
          defaultValue: 'false',
          description: 'Designate a column to hide-able and pass its visibility state.',
        },
        {
          name: '[(clrDgHidden)]',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Input/Output for the hidden state of a column.',
        },
      ],
    },
    {
      name: 'ClrDatagridDetail',
      selector: 'clr-dg-detail',
      props: [
        {
          name: '[clrDetailWidth]',
          type: 'number',
          defaultValue: '66',
          description:
            'Sets the width of the detail pane as a percentage of the datagrid width. Accepts values from 0 to 100 (inclusive). Values outside this range are clamped to the nearest boundary and a warning is emitted in development mode. Setting null or undefined restores the default of 66. At 100 the detail pane enters overlay mode and covers the entire datagrid.',
        },
        {
          name: '[clrDetailAriaLabel]',
          type: 'string',
          defaultValue: 'undefined',
          description: 'Sets aria-label on the detail pane dialog. Use when no visible header title is present.',
        },
        {
          name: '[clrDetailAriaLabelledBy]',
          type: 'string',
          defaultValue: 'undefined',
          description:
            'One or more space-separated element IDs to append to the auto-generated aria-labelledby on the detail pane dialog.',
        },
      ],
    },
    {
      name: 'ClrIfDetail',
      selector: '[clrIfDetail]',
      props: [
        {
          name: '[(clrIfDetail)]',
          type: 'T',
          defaultValue: 'Row model <T>',
          description:
            'Use this to pass the row model context to the structural directive that toggles the detail pane for a row.',
        },
        {
          name: '',
          type: '',
          defaultValue: '',
          description: '',
        },
      ],
    },
    {
      name: 'ClrDatagridItems',
      selector: '[clrDgItems][clrDgItemsOf]',
      props: [
        {
          name: '[clrDgItemsOf]',
          type: 'T[]',
          defaultValue: 'undefined',
          description:
            'A structural directive / iterator that uses a list of item models for each of the visible rows in a datagrid.',
        },
        {
          name: '[clrDgItemsIdentityFn]',
          type: 'TrackByFunction<T>',
          defaultValue: 'undefined',
          description: 'Use this to pass a TrackBy function for each row item.',
        },
      ],
    },
    {
      name: 'ClrDatagridTreeItems',
      selector: '[clrDgTreeItems][clrDgTreeItemsOf]',
      props: [
        {
          name: '[clrDgTreeItemsOf]',
          type: 'T[]',
          defaultValue: 'undefined',
          description:
            'A structural directive that renders a tree as rows: the top-level items, and below each expanded row its children. Used as *clrDgTreeItems="let item of items; getChildren: getChildren".',
        },
        {
          name: '[clrDgTreeItemsGetChildren]',
          type: 'ClrDatagridTreeChildrenFunction<T>',
          defaultValue: 'undefined',
          description:
            'Returns the children of an item: an array, or a Promise or an Observable of one. Called the first time the row is expanded.',
        },
        {
          name: '[clrDgTreeItemsCascadeSelection]',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'In multi-selection, selecting a row also selects its loaded descendants, and a row is selected when all of its children are.',
        },
      ],
    },
    {
      name: 'ClrDatagridPageSize',
      selector: 'clr-dg-page-size',
      props: [
        {
          name: '[clrPageSizeOptions]',
          type: 'number',
          defaultValue: '0',
          description: 'Set the size of items for a page.',
        },
        {
          name: '[clrPageSizeOptionsId]',
          type: 'string',
          defaultValue: '[unique id]',
          description: 'Set the id of the page size select element.',
        },
      ],
    },
    {
      name: 'ClrDatagridPagination',
      selector: 'clr-dg-pagination',
      props: [
        {
          name: '[clrDgPageInputDisabled]',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Disable user input for the text input element.',
        },
        {
          name: '[clrDgPageSize]',
          type: 'number',
          defaultValue: '0',
          description: 'Sets the number of row items per page.',
        },
        {
          name: '[clrDgTotalItems]',
          type: 'number',
          defaultValue: 'undefined',
          description: 'A value representing the total number of items in the full dataset.',
        },
        {
          name: '[clrDgLastPage]',
          type: 'number',
          defaultValue: 'undefined',
          description: 'Designate a specific page number as the last page for a dataset.',
        },
        {
          name: '[clrDgPage]',
          type: 'number',
          defaultValue: '1',
          description: 'Sets the current page for a paginated dataset.',
        },
      ],
    },
    {
      name: 'ClrVirtualScroll',
      selector: 'clrVirtualScroll',
      props: [
        {
          name: '[clrVirtualRowsOf]',
          type: 'T[]',
          defaultValue: '[]',
          description:
            'A structural directive / iterator that uses a list of item models for each of the visible rows in a datagrid. Similar to [clrDgItemsOf]. Should not be used in combination with [clrVirtualDataRange].',
        },
        {
          name: '[clrVirtualDataRange]',
          type: '{ total: number, skip: number,  data: T[], }',
          defaultValue: 'undefined',
          description:
            'Users provide only `total` count, start position `skip` and amount of `data` that will be inserted at the start position. Should not be used in combination with [clrVirtualRowsOf].',
        },
        {
          name: '[clrVirtualPersistItems]',
          type: 'Boolean',
          defaultValue: 'true',
          description: 'Allowing [clrVirtualDataRange] to keep already loaded items.',
        },
        {
          name: '[clrVirtualRowsTrackBy]',
          type: 'TrackByFunction<T>',
          defaultValue: 'undefined',
          description: 'Use this to pass a TrackBy function for each row item.',
        },
        {
          name: '[clrVirtualRowsItemSize]',
          type: 'number',
          defaultValue: '32 | 24',
          description: 'Theoretical minimum row height in pixels. In compact datagrid is set to 24.',
        },
        {
          name: '[clrVirtualRowsMinBufferPx]',
          type: 'number',
          defaultValue: '200',
          description: 'Theoretical minimum buffered items height in pixels.',
        },
        {
          name: '[clrVirtualRowsMaxBufferPx]',
          type: 'number',
          defaultValue: '400',
          description: 'Theoretical maximum buffered items height in pixels.',
        },
        {
          name: '(renderedRangeChange)',
          type: 'ListRange',
          defaultValue: 'undefined',
          description: 'Emits currently rendered amount of rows.',
        },
        {
          name: '[clrVirtualRowsTemplate]',
          type: 'TemplateRef<CdkVirtualForOfContext<T>>',
          defaultValue: 'undefined',
          description: 'The template used to stamp out new elements.',
        },
        {
          name: '[clrVirtualRowsTemplateCacheSize]',
          type: 'number',
          defaultValue: '20',
          description:
            'The size of the cache used to store templates that are not being used for re-use later. Setting the cache size to 0 will disable caching. Defaults to 20 templates.',
        },
        {
          name: '[clrVirtualTreeOf]',
          type: 'T[]',
          defaultValue: 'undefined',
          description:
            'Tree data: the top-level items, rendered with their expanded children. Use it instead of [clrVirtualRowsOf].',
        },
        {
          name: '[clrVirtualTreeGetChildren]',
          type: 'ClrDatagridTreeChildrenFunction<T>',
          defaultValue: 'undefined',
          description: 'Tree data: returns the children of an item, as an array, or a Promise or an Observable of one.',
        },
        {
          name: '[clrVirtualTreeCascadeSelection]',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Tree data: selecting a row also selects its loaded descendants.',
        },
        {
          name: '[clrVirtualTreeDataRange]',
          type: 'ClrDatagridVirtualScrollRangeInterface<T>',
          defaultValue: 'undefined',
          description:
            'Tree data loaded by range: total, skip and data count the top-level items. Use it instead of [clrVirtualTreeOf]; items not loaded yet render as rows without an item.',
        },
        {
          name: '(clrVirtualTreeRenderedRootsChange)',
          type: 'ListRange',
          defaultValue: 'undefined',
          description: 'Tree data loaded by range: emits the range of top-level items in view, to load them.',
        },
      ],
    },
  ];

  pokemonComparator = new PokemonComparator();
  sortOrder: ClrDatagridSortOrder = ClrDatagridSortOrder.DESC;
  exampleData1: User[];
  exampleData2: User[];
  exampleData3: User[];
  exampleData4: User[];
  selected: User[] = [];
  detailExampleData: User[] | undefined;
  detailState: User | undefined;
  detailStateSelected: User[] = [];
  dateFilter = new DateFilter();
  detail = 'default';
  replace = false;

  private _subscriptions: Subscription[] = [];
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private inventory: Inventory
  ) {
    super('datagrid');

    inventory.size = 3;
    inventory.reset();
    this.exampleData1 = inventory.all;

    inventory.size = 4;
    inventory.reset();
    this.exampleData2 = inventory.all;
    this.exampleData2[0].expanded = true;

    inventory.size = 103;
    inventory.reset();
    this.exampleData3 = inventory.all;

    inventory.size = 10;
    inventory.reset();
    this.exampleData4 = inventory.all;
    this.selected.push(this.exampleData4[0]);
    this.selected.push(this.exampleData4[1]);

    ClarityIcons.addIcons(angleIcon, plusIcon, pencilIcon, userIcon, infoCircleIcon, trashIcon);
  }

  ngOnInit() {
    const tempArr = this.route.routeConfig?.children as DemoRoute[] | undefined;
    if (tempArr && tempArr.length > 1) {
      this.childRoutes = tempArr;
    }
    this._subscriptions.push(
      this.router.events.subscribe((change: any) => {
        if (change instanceof NavigationEnd) {
          if (change.url.includes('datagrid')) {
            this.initializePagination(change.url);
          }
        }
        this.changeDetectorRef.markForCheck();
      })
    );
    this.initializePagination('/documentation/datagrid/code/' + this.route.children[0].routeConfig?.path);
  }

  ngOnDestroy() {
    this._subscriptions.forEach((sub: Subscription) => sub.unsubscribe());
  }

  initializePagination(url: string): void {
    const tempArr: string[] = url.split('/');
    this.parentRoute = url.substr(0, url.indexOf('datagrid/code')) + 'datagrid/code/';
    if (tempArr.length > 1 && this.childRoutes) {
      const subRoute: string = tempArr[tempArr.length - 1];
      if (subRoute === 'datagrid') {
        this.nextRoute = this.childRoutes[1];
        this.next = true;
      } else {
        for (let i = 0; i < this.childRoutes.length; i++) {
          if (this.childRoutes[i].path === subRoute) {
            if (i === 0) {
              this.previous = false;
            } else {
              this.previousRoute = this.childRoutes[i - 1];
              this.previous = true;
            }

            if (i < this.childRoutes.length - 1) {
              this.nextRoute = this.childRoutes[i + 1];
              this.next = true;
            } else {
              this.next = false;
            }
            break;
          }
        }
      }
    }
  }

  scrollToDemoView() {
    const demoView = this.demoView();
    if (demoView) {
      demoView.nativeElement.scrollIntoView();
    }
  }

  moveNext() {
    if (this.nextRoute) {
      const tempPath = this.parentRoute + this.nextRoute.path;
      this.router.navigate(['./' + tempPath]);
      this.scrollToDemoView();
    }
  }

  movePrevious() {
    if (this.previousRoute) {
      const tempPath = this.parentRoute + this.previousRoute.path;
      this.router.navigate([tempPath]);
      this.scrollToDemoView();
    }
  }
}
