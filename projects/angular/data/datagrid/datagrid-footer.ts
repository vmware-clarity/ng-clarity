/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrCheckbox, ClrCheckboxWrapper } from '@clr/angular/forms/checkbox';
import { ClrControlLabel } from '@clr/angular/forms/common';
import { ClrPopoverHostDirective, ClrStopEscapePropagationDirective } from '@clr/angular/popover/common';
import { ClrCommonStringsService } from '@clr/angular/utils';

import { ClrDatagridColumnToggle } from './datagrid-column-toggle';
import { SelectionType } from './enums/selection-type';
import { ColumnsService } from './providers/columns.service';
import { DetailService } from './providers/detail.service';
import { Selection } from './providers/selection';

@Component({
  selector: 'clr-dg-footer',
  template: `
    @if (selection.selectionType === SELECTION_TYPE.Multi && selection.current.length > 0) {
      <div class="clr-form-control-disabled">
        <clr-checkbox-wrapper class="datagrid-footer-select">
          <input clrCheckbox type="checkbox" checked="checked" disabled />
          <label>{{ selection.current.length }}</label>
          <span class="clr-sr-only">{{ commonStrings.keys.selectedRows }}</span>
        </clr-checkbox-wrapper>
      </div>
    }
    @if (!detailService.isOpen) {
      @if (hasHideableColumns) {
        <clr-dg-column-toggle></clr-dg-column-toggle>
      }
      <div class="datagrid-footer-description">
        <ng-content></ng-content>
      </div>
    }
    <ng-content select="clr-dg-pagination"></ng-content>
  `,
  host: {
    '[class.datagrid-footer]': 'true',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ClrCheckboxWrapper,
    ClrCheckbox,
    ClrControlLabel,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    ClrDatagridColumnToggle,
  ],
})
export class ClrDatagridFooter<T = any> {
  /* reference to the enum so that template can access */
  SELECTION_TYPE = SelectionType;

  constructor(
    public selection: Selection<T>,
    public detailService: DetailService,
    private columnsService: ColumnsService,
    public commonStrings: ClrCommonStringsService
  ) {}

  get hasHideableColumns(): boolean {
    return this.columnsService.hasHideableColumns;
  }
}
