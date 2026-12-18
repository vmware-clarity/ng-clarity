/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { ClrCommonStringsService } from '@clr/angular/utils';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

import { DatagridColumnChanges } from './enums/column-changes.enum';
import { ColumnState } from './interfaces/column-state.interface';
import { ColumnsService } from './providers/columns.service';

@Component({
  selector: 'clr-dg-column-toggle-button',
  template: `
    <button
      class="btn btn-sm btn-link switch-button"
      (click)="selectAll()"
      [disabled]="allHideablesVisible"
      type="button"
    >
      {{ commonStrings.keys.selectAll }}
    </button>
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrDatagridColumnToggleButton {
  private allSelected: Subject<boolean> = new EventEmitter();

  constructor(
    public commonStrings: ClrCommonStringsService,
    private columnsService: ColumnsService
  ) {}

  @Output('clrAllSelected')
  get clrAllSelected(): Observable<boolean> {
    return this.allSelected.asObservable();
  }

  get allHideablesVisible() {
    return !this.columnsService.columnStates.some(state => state.hideable && state.hidden);
  }

  selectAll() {
    this.hideableColumns().forEach(hideableColumn =>
      this.columnsService.emitStateChange(hideableColumn, {
        hidden: false,
        changes: [DatagridColumnChanges.HIDDEN],
      })
    );
    this.allSelected.next(true);
  }

  private hideableColumns(): BehaviorSubject<ColumnState>[] {
    return this.columnsService.columns().filter(column => column.value.hideable);
  }
}
