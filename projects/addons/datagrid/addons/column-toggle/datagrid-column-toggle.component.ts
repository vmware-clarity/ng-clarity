/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CdkTrapFocus } from '@angular/cdk/a11y';
import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectionPositionPair } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  HostBinding,
  Input,
  OnDestroy,
  Output,
  signal,
  ViewChild,
} from '@angular/core';
import { ClrCheckbox, ClrCheckboxWrapper } from '@clr/angular/forms/checkbox';
import { ClrControlLabel } from '@clr/angular/forms/common';
import { ClarityIcons, ClrIcon, windowCloseIcon } from '@clr/angular/icon';

import { DatagridStrings } from '../../i18n/datagrid-strings.service';
import { ColumnHiddenState } from '../../interfaces/column-state';
import { ColumnDefinition } from '../../shared/column/column-definitions';

@Component({
  selector: 'appfx-dg-column-toggle',
  templateUrl: 'datagrid-column-toggle.component.html',
  styleUrls: ['datagrid-column-toggle.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CdkOverlayOrigin,
    CdkConnectedOverlay,
    CdkTrapFocus,
    ClrIcon,
    ClrCheckboxWrapper,
    ClrCheckbox,
    ClrControlLabel,
  ],
})
export class DatagridColumnToggleComponent implements OnDestroy {
  @HostBinding('class') layoutClass = 'column-switch-wrapper';

  @ViewChild('closeColumnButton', { read: ElementRef }) closeColumnButtonElement!: ElementRef;

  @Input() columns!: ColumnDefinition<any>[];
  @Output() columnsChange = new EventEmitter<ColumnDefinition<any>[]>();

  @Output() columnHiddenStateChange = new EventEmitter<ColumnHiddenState>();

  positions = [
    new ConnectionPositionPair(
      {
        originX: 'start',
        originY: 'top',
      },
      {
        overlayX: 'start',
        overlayY: 'bottom',
      }
    ),
  ];

  openState = false;
  overlay!: CdkConnectedOverlay;

  protected readonly viewId = signal<string | undefined>(undefined);

  constructor(public dgStrings: DatagridStrings) {
    ClarityIcons.addIcons(windowCloseIcon);
  }

  get hasOnlyOneVisibleColumn(): boolean {
    const hideableColumns = this.hideableColumns();
    const nonHideableColumns = this.columns.length - hideableColumns.length;
    return nonHideableColumns === 0 && hideableColumns.filter(column => !column.hidden).length === 1;
  }

  ngOnDestroy() {
    this.openState = false;
  }

  onAttach(overlay: CdkConnectedOverlay) {
    this.overlay = overlay;
    this.viewId.set(overlay?.overlayRef?.overlayElement.id);
  }

  onDetach(): void {
    this.openState = false;
    this.viewId.set(undefined);
  }

  showColumn(colUid: string) {
    this.showHideColumn(colUid, false);
  }

  hideColumn(colUid: string) {
    this.showHideColumn(colUid, true);
  }

  toggleColumnState(columnToToggle: ColumnDefinition<any>, event?: Event) {
    const shouldHide = !!event?.target && !(event.target as HTMLInputElement).checked;
    columnToToggle.hidden = shouldHide;
    this.columnsChange.emit([...this.columns]);
    this.columnHiddenStateChange.emit({
      hidden: shouldHide,
      column: columnToToggle,
    });
  }

  onSelectAll() {
    this.hideableColumns()
      .filter(column => column.hidden)
      .forEach(column => this.toggleColumnState(column));
  }

  allColumnsSelected(): boolean {
    return this.hideableColumns().filter(column => column.hidden).length === 0;
  }

  hideableColumns(): ColumnDefinition<any>[] {
    // If column.hideable is not set to false explicitly then column is considered visible
    return this.columns.filter(column => column.hideable !== false);
  }

  private showHideColumn(colUid: string, hide: boolean) {
    const columnToToggle: ColumnDefinition<any> | undefined = this.columns.find(col => col.uid === colUid);
    if (!columnToToggle) {
      return;
    }

    columnToToggle.hidden = hide;
    this.columnsChange.emit([...this.columns]);
    this.columnHiddenStateChange.emit({
      hidden: hide,
      column: columnToToggle,
    });
  }
}
