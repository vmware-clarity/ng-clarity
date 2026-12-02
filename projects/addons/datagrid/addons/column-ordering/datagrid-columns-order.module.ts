/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';

import { ColumnMoveActionDirective } from './column-move-action.directive';
import { ColumnOrderDirective } from './column-order.directive';
import { DatagridColumnsOrderDirective } from './datagrid-columns-order.directive';

@NgModule({
  imports: [ColumnMoveActionDirective, ColumnOrderDirective, DatagridColumnsOrderDirective],
  exports: [ColumnMoveActionDirective, ColumnOrderDirective, DatagridColumnsOrderDirective],
})
export class DatagridColumnsOrderModule {}
