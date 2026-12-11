/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrLabelColors } from '@clr/angular/emphasis/label';

@Component({
  selector: 'clr-labels-status-demo',
  templateUrl: './labels-status.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LabelsStatusDemo {
  protected readonly ClrLabelColors = ClrLabelColors;
}
