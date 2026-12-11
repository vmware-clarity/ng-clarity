/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrTreeViewModule } from '@clr/angular/data/tree-view';

@Component({
  selector: 'clr-tree-basic-demo',
  styleUrl: '../tree-view.demo.scss',
  templateUrl: './tree-basic.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrTreeViewModule],
})
export class TreeBasicDemo {}
