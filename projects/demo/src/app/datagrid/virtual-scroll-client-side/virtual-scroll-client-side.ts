/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ListRange } from '@angular/cdk/collections';
import {
  AfterViewChecked,
  ApplicationRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
} from '@angular/core';
import { ClrDatagridItemsIdentityFunction, ClrDatagridSortOrder, SelectionType } from '@clr/angular/data/datagrid';
import { BehaviorSubject, Observable } from 'rxjs';

import { Column, DynamicData, Row } from '../inventory/dynamic-data';
import { Inventory } from '../inventory/inventory';
import { User } from '../inventory/user';
import { PokemonComparator } from '../utils/pokemon-comparator';

class ChangeDetectionPerfRecord {
  msPerTick!: number;
  numTicks!: number;
}

@Component({
  selector: 'clr-datagrid-virtual-scroll-client-side-demo',
  providers: [DynamicData, Inventory],
  templateUrl: './virtual-scroll-client-side.html',
  styleUrls: ['../datagrid.demo.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DatagridVirtualScrollClientSideDemo implements OnInit, AfterViewChecked {
  selectionType = SelectionType.Multi;
  range!: ListRange;
  userRange!: ListRange;
  totalRows = 10000;
  totalCols = 5;
  cols!: Column[];
  rows: Observable<Row[]>;
  users!: Observable<User[]>;

  selectedRows: Row[] = [];
  selectedUsers: User[] = [];
  timeCD: ChangeDetectionPerfRecord;
  sortOrder: ClrDatagridSortOrder = ClrDatagridSortOrder.UNSORTED;
  globalFilter = '';

  pokemonComparator = new PokemonComparator();

  protected selectionTypes = SelectionType;

  private allRows = new BehaviorSubject<Row[]>([]);

  constructor(
    public inventory: Inventory,
    private dynamicData: DynamicData,
    private cdr: ChangeDetectorRef,
    applicationRef: ApplicationRef
  ) {
    this.timeCD = new ChangeDetectionPerfRecord();

    this.rows = this.allRows;

    const originalTick = applicationRef.tick;
    applicationRef.tick = function () {
      const before = window.performance.now();
      const retValue = originalTick.apply(this);
      const after = window.performance.now();

      window.console.log('CHANGE DETECTION TIME', after - before);
      return retValue;
    };
  }

  identifyUserById: ClrDatagridItemsIdentityFunction<User> = item => item?.id;
  identifyRowByIndex: ClrDatagridItemsIdentityFunction<Row> = item => item?.index;

  ngAfterViewChecked(): void {
    this.cdr.detectChanges();
  }

  ngOnInit(): void {
    this.calculateDatagrid();

    this.rows.subscribe(() => {
      this.cdr.detectChanges();
    });
  }

  setGlobalFilter(value: string) {
    this.globalFilter = value;

    if (value) {
      this.users = new BehaviorSubject<User[]>(this.inventory.all.filter(user => user.name.includes(value)));
    } else {
      this.users = this.inventory.getAllUsersSubject();
    }
  }

  changeDatagridDimensions() {
    this.calculateDatagrid();
    this.showChangeDetection();
  }

  calculateDatagrid() {
    this.cols = this.dynamicData.createColumns(this.totalCols);

    this.allRows.next(this.dynamicData.createRows(this.cols, this.totalRows));

    this.loadUsers();
  }

  loadUsers() {
    this.inventory.size = this.totalRows;
    this.inventory.all = [];
    this.inventory.lazyLoadUsers(this.inventory.size);

    this.users = this.inventory.getAllUsersSubject();
  }

  showChangeDetection() {
    // @ts-ignore
    const profiler = ng.profiler;

    this.timeCD = profiler.timeChangeDetection({ record: true });
  }

  setExpanded($event: boolean, user: User | Row) {
    user.expanded = $event;
  }

  colByIndex(index: number, col: Column) {
    return col.index;
  }

  rowByIndex(index: number, row: Row) {
    return row.index;
  }

  renderRangeChange($event: ListRange) {
    this.range = $event;
    console.log($event);
    // this.loadMore($event);
  }

  renderUserRangeChange($event: ListRange) {
    this.userRange = $event;
    console.log($event);
    // this.loadMore($event);
  }

  getIndexes(rows: any[]) {
    const result = [];

    for (let i = 0; i < rows.length; i++) {
      if (i % 1000 === 0) {
        result.push(i);
      }
    }

    return result;
  }

  toggleSelectAllRows(selectAllChecked: boolean) {
    this.selectedRows = selectAllChecked ? [...this.allRows.value] : [];
  }
}
