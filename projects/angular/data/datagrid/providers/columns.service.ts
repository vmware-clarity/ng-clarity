/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Injectable, signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { ALL_COLUMN_CHANGES, DatagridColumnChanges } from '../enums/column-changes.enum';
import { ColumnState, ColumnStateDiff } from '../interfaces/column-state.interface';

@Injectable()
export class ColumnsService {
  /**
   * One subject per column, which the renderers of that column listen to. Set again when a column is added, removed,
   * moved, pinned or hidden, but not when one is resized, for the views that follow those changes.
   */
  readonly columns = signal<BehaviorSubject<ColumnState>[]>([], { equal: () => false });
  columnsStateChange = new BehaviorSubject<ColumnState | null>(null);

  private _cache: ColumnState[] = [];

  get columnStates(): ColumnState[] {
    return this.columns().map(column => column.value);
  }

  get hasHideableColumns(): boolean {
    return this.columnStates.some(state => state.hideable);
  }

  get visibleColumns(): ColumnState[] {
    return this.columnStates.filter(state => !state.hidden);
  }

  get hasPinnedColumns(): boolean {
    return this.columnStates.some(state => state.pinned);
  }

  /**
   * Tells whether the column at the given index is pinned (static). Columns and cells are
   * matched by their declaration index, so this is what the header, the rows and a column aligned
   * row detail use to decide which views belong in the static container.
   */
  isPinned(columnIndex: number): boolean {
    return !!this.columns()[columnIndex]?.value.pinned;
  }

  isHidden(columnIndex: number): boolean {
    return !!this.columns()[columnIndex]?.value.hidden;
  }

  /** The column at the given index, for the views that have to follow when the columns are reordered. */
  columnAt(columnIndex: number): BehaviorSubject<ColumnState> | undefined {
    return this.columns()[columnIndex];
  }

  setColumnAt(index: number, column: BehaviorSubject<ColumnState>) {
    this.columns.update(columns => {
      columns[index] = column;
      return columns;
    });
  }

  /** Drops the columns from `length` on. */
  trim(length: number) {
    this.columns.update(columns => {
      columns.splice(length);
      return columns;
    });
  }

  cache() {
    this._cache = this.columns().map(subject => {
      const value = { ...subject.value };
      delete value.changes;
      return value;
    });
  }

  hasCache() {
    return !!this._cache.length;
  }

  resetToLastCache() {
    this._cache.forEach((state, index) => {
      // Just emit the exact value from the cache
      const cachedState = { ...state, changes: ALL_COLUMN_CHANGES };
      this.columns()[index].next(cachedState);
      this.columns.update(columns => columns);
      this.columnsStateChange.next(cachedState);
    });
    this._cache = [];
  }

  // Helper method to emit a change to a column only when there is an actual diff to process for that column
  emitStateChangeAt(columnIndex: number | undefined, diff: ColumnStateDiff) {
    if (columnIndex === undefined || !this.columns()[columnIndex]) {
      return;
    }
    this.emitStateChange(this.columns()[columnIndex], diff);
  }

  emitStateChange(column: BehaviorSubject<ColumnState>, diff: ColumnStateDiff) {
    const changedState = { ...column.value, ...diff };
    column.next(changedState);
    if (!diff.changes?.every(change => change === DatagridColumnChanges.WIDTH)) {
      this.columns.update(columns => columns);
    }
    this.columnsStateChange.next(changedState);
  }
}
