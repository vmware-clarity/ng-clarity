/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, Input, signal, ViewChild } from '@angular/core';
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
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrDatagridPageSize {
  private readonly _pageSizeOptions = signal<number[]>([]);
  private readonly _pageSizeOptionsId = signal<string>(uniqueIdFactory());

  constructor(public page: Page) {}

  @ViewChild(ClrControlLabel, { static: true })
  set label(label: ClrControlLabel) {
    if (label) {
      label.disableGrid();
    }
  }

  @Input('clrPageSizeOptions')
  get pageSizeOptions(): number[] {
    return this._pageSizeOptions();
  }
  set pageSizeOptions(value: number[]) {
    this._pageSizeOptions.set(value);
  }

  @Input('clrPageSizeOptionsId')
  get pageSizeOptionsId(): string {
    return this._pageSizeOptionsId();
  }
  set pageSizeOptionsId(value: string) {
    this._pageSizeOptionsId.set(value);
  }

  ngOnInit() {
    if (!this.pageSizeOptions || this.pageSizeOptions.length === 0) {
      this.pageSizeOptions = [this.page.size];
    }
  }
}
