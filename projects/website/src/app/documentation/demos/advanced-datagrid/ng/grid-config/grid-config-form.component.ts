/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, Input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrDatagridModule, SelectionType, selectionTypeAttribute } from '@clr/angular/data/datagrid';
import { ClrCheckboxModule } from '@clr/angular/forms/checkbox';
import { ClrInputModule } from '@clr/angular/forms/input';
import { ClrNumberInputModule } from '@clr/angular/forms/number-input';
import { ClrSelectModule } from '@clr/angular/forms/select';

export interface GridConfigDemoOptions {
  totalItems: number;
  selectionType: SelectionType;
  pageSize?: number; // not required for virtual scrolling
  pageSizeOptions?: number[]; // not required for virtual scrolling
  showColumnToggle: boolean;
  showFooter: boolean;
  enableRowSelection: boolean;
  compactDatagrid: boolean;
  disabled: boolean;
  loading: boolean;
  enableExport?: boolean;
  showFilter?: boolean;
}

@Component({
  selector: 'grid-confirm-form',
  imports: [ClrCheckboxModule, ClrDatagridModule, ClrInputModule, ClrNumberInputModule, ClrSelectModule, FormsModule],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: 'grid-config-form.component.html',
})
export class GridConfigFormComponent {
  @Input() options!: GridConfigDemoOptions;

  protected readonly optionsChange = output<GridConfigDemoOptions>();

  protected SelectionType = SelectionType;

  protected onSelectionTypeChange(selectionType: SelectionType | string) {
    this.options.selectionType = selectionTypeAttribute(selectionType);
    this.optionsChange.emit(this.options);
  }

  protected onPageSizeChange(pageSize: string): void {
    this.options.pageSize = Number(pageSize);
    this.optionsChange.emit(this.options);
  }

  protected onPageSizeOptionsChange(pageSizeOptions: string) {
    this.options.pageSizeOptions = pageSizeOptions.split(',').map(Number);
    this.optionsChange.emit(this.options);
  }
}
