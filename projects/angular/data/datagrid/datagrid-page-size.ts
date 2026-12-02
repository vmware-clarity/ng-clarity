/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, Input, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrControlLabel } from '@clr/angular/forms/common';
import { uniqueIdFactory } from '@clr/angular/utils';

import { Page } from './providers/page';

@Component({
  selector: 'clr-dg-page-size',
  template: `
    <label [for]="pageSizeOptionsId"><ng-content></ng-content></label>
    <div class="clr-select-wrapper">
      <select [id]="pageSizeOptionsId" [class.clr-page-size-select]="true" [(ngModel)]="page.size">
        @for (option of pageSizeOptions; track option) {
          <option [ngValue]="option">{{ option }}</option>
        }
      </select>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrControlLabel, FormsModule],
})
export class ClrDatagridPageSize {
  @Input('clrPageSizeOptions') pageSizeOptions: number[] = [];
  @Input('clrPageSizeOptionsId') pageSizeOptionsId = uniqueIdFactory();

  constructor(public page: Page) {}

  @ViewChild(ClrControlLabel, { static: true })
  set label(label: ClrControlLabel) {
    if (label) {
      label.disableGrid();
    }
  }

  ngOnInit() {
    if (!this.pageSizeOptions || this.pageSizeOptions.length === 0) {
      this.pageSizeOptions = [this.page.size];
    }
  }
}
