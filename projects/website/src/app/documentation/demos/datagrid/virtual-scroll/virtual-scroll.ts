/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ListRange } from '@angular/cdk/collections';
import { AsyncPipe, DatePipe, JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ClrDatagrid,
  ClrDatagridItemsIdentityFunction,
  ClrDatagridModule,
  ClrDatagridStateInterface,
} from '@clr/angular/data/datagrid';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { ClrNumberInputModule } from '@clr/angular/forms/number-input';
import { ClrRadioModule } from '@clr/angular/forms/radio';
import { ClarityIcons, ClrIcon, ClrIconModule, noteIcon } from '@clr/angular/icon';
import {
  ClrIfOpen,
  ClrPopoverContent,
  ClrPopoverHostDirective,
  ClrStopEscapePropagationDirective,
} from '@clr/angular/popover/common';
import { ClrDropdownModule } from '@clr/angular/popover/dropdown';
import { ClrIfExpanded } from '@clr/angular/utils/conditional';
import { Observable, Subscription } from 'rxjs';

import { Examples } from './examples';
import { StackblitzExampleComponent } from '../../../../shared/stackblitz-example/stackblitz-example.component';
import { FetchResult, Inventory } from '../inventory/inventory';
import { User } from '../inventory/user';
import { ColorFilter } from '../utils/color-filter';
import { CommonFiles } from '../utils/stackblitz-common-data';

@Component({
  selector: 'clr-datagrid-virtual-scroll-demo',
  providers: [Inventory],
  templateUrl: './virtual-scroll.html',
  styleUrl: '../datagrid.demo.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ClrRadioModule,
    ClrCommonFormsModule,
    FormsModule,
    ClrNumberInputModule,
    ClrDatagridModule,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    ColorFilter,
    ClrIcon,
    ClrIconModule,
    ClrIfExpanded,
    ClrDropdownModule,
    ClrIfOpen,
    ClrPopoverContent,
    StackblitzExampleComponent,
    AsyncPipe,
    JsonPipe,
    DatePipe,
  ],
})
export class DatagridVirtualScrollDemo implements OnInit, OnDestroy {
  examples = Examples;
  commonFiles = CommonFiles;

  additionalFiles = {
    ...CommonFiles.additionalFiles,
    'utils/color-filter.ts': require('!raw-loader!../utils/color-filter').default,
  };

  // server side
  currentPageSize = 100;
  loadingMoreItems = false;

  // client side
  totalRows = 10000;
  loading = false;

  // data driven
  _totalDataDrivenRows = 10000;
  persistItems = false;
  dataDrivenState: ClrDatagridStateInterface | undefined;
  dataRange: {
    total: number;
    skip: number;
    data: User[];
  };

  // other
  userRange: ListRange = {
    start: 0,
    end: 100,
  };
  users: Observable<User[]>;
  loadingMethod = 'server';
  rowSize = 'default';
  selected: User[] = [];
  readonly datagrid = viewChild<ClrDatagrid>('datagrid');

  private subscribe: Subscription | undefined;

  constructor(
    public inventory: Inventory,
    private cdr: ChangeDetectorRef
  ) {
    ClarityIcons.addIcons(noteIcon);
    // server side at beginning
    inventory.size = this.currentPageSize * 3;
    inventory.latency = 500;
    inventory.lazyLoadUsers(inventory.size);
    this.users = inventory.getAllUsersSubject().asObservable();

    this.dataRange = {
      total: this.totalDataDrivenRows,
      skip: 0,
      data: [],
    };
  }

  get totalDataDrivenRows() {
    return this._totalDataDrivenRows;
  }

  set totalDataDrivenRows(totalRows) {
    console.log(totalRows);

    this._totalDataDrivenRows = totalRows;
    this.inventory.size = totalRows;
    this.inventory.generatedCount = 0;
    this.inventory.reset(false);
    this.renderUserRangeChange(this.userRange).then(() => {
      // this.cdr.detectChanges();
    });
  }

  trackItemById: ClrDatagridItemsIdentityFunction<User> = (item: User) => item?.id;

  ngOnInit(): void {
    this.subscribe = this.users.subscribe(() => {
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy(): void {
    this.subscribe?.unsubscribe();
  }

  setExpanded($event: boolean, user: User) {
    user.expanded = $event;
  }

  loadMore($event: ListRange) {
    if (this.loadingMoreItems || $event.end + this.currentPageSize < this.inventory.size - this.currentPageSize / 2) {
      return;
    }

    this.loadingMoreItems = true;

    setTimeout(() => {
      this.inventory.size += this.currentPageSize;
      this.inventory.lazyLoadUsers(this.currentPageSize);
      this.loadingMoreItems = false;
      this.cdr.detectChanges();
    }, 2000);
  }

  renderRangeChange($event: ListRange) {
    if (this.loadingMethod === 'server') {
      this.loadMore($event);
    }
  }

  clrDgActionOverflowOpenChangeFn($event: boolean) {
    console.log('clrDgActionOverflowOpenChange event', $event);
  }

  refreshPage() {
    if (this.loadingMethod === 'data-driven') {
      this.totalDataDrivenRows = this._totalDataDrivenRows;

      return;
    }

    this.loading = true;
    this.inventory.all = [];
    this.inventory.generatedCount = 0;

    // imitate back end call
    setTimeout(() => {
      this.inventory.size = this.loadingMethod === 'server' ? this.currentPageSize * 3 : this.totalRows;

      this.inventory.lazyLoadUsers(this.inventory.size);

      this.loading = false;

      this.cdr.detectChanges();
    }, 2000);
  }

  refresh(state: ClrDatagridStateInterface) {
    const filters: { [key: string]: any[] } = {};
    this.loading = true;

    if (state.filters) {
      for (const filter of state.filters) {
        if (filter instanceof ColorFilter) {
          filters.color = filter.listSelected();
        } else {
          const { property, value } = filter;
          filters[property] = [value];
        }
      }
    }

    this.inventory
      .filter(filters)
      .sort(state.sort as { by: string; reverse: boolean })
      .fetch()
      .then((result: FetchResult) => {
        this.inventory.getAllUsersSubject().next(result.users);
        this.loading = false;

        this.cdr.detectChanges();
      });
  }

  async refreshDataDriven(state: ClrDatagridStateInterface<User>) {
    console.log('refreshDataDriven', state);
    this.dataDrivenState = state;
    const filters: { [prop: string]: any[] } = {};

    if (state.filters) {
      for (const filter of state.filters) {
        const { property, value } = filter;
        filters[property] = [value];
      }
    }

    const start = this.userRange.start;

    const result = await this.inventory
      .filter(filters)
      .sort(state.sort as { by: string; reverse: boolean })
      .fetch(start, this.userRange.end - start);

    this.dataRange = {
      total: result.length,
      data: result.users,
      skip: start,
    };

    this.cdr.detectChanges();
  }

  jumpTo(index: number, behaviour: 'auto' | 'smooth' = 'auto') {
    this.datagrid()?.virtualScroll?.scrollToIndex(index, behaviour);
  }

  scrollDown(offset: number, behaviour: 'auto' | 'smooth' = 'smooth') {
    this.datagrid()?.virtualScroll?.scrollDown(offset, behaviour);
  }

  scrollUp(offset: number, behaviour: 'auto' | 'smooth' = 'smooth') {
    this.datagrid()?.virtualScroll?.scrollUp(offset, behaviour);
  }

  rowByIndex(index: number, user: User) {
    return user?.id;
  }

  async renderUserRangeChange($event: ListRange) {
    console.log($event);

    this.userRange = {
      start: $event.start,
      end: $event.end,
    };

    if (this.dataDrivenState?.sort || this.dataDrivenState?.filters) {
      await this.refreshDataDriven(this.dataDrivenState);
    } else {
      await this.getData($event);
    }

    this.cdr.markForCheck();
  }

  getIndexes(count: number) {
    const result = [];

    for (let i = 0; i < count; i++) {
      if (i % 1000 === 0) {
        result.push(i);
      }
    }

    return result;
  }

  private async getData($event: ListRange) {
    const result = await this.inventory.fetch($event.start, $event.end - $event.start);

    this.dataRange = {
      total: result.length,
      data: result.users,
      skip: $event.start,
    };

    this.cdr.detectChanges();
  }
}
