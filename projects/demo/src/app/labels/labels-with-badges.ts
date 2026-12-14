/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrLabelColors } from '@clr/angular/emphasis/label';

@Component({
  selector: 'clr-labels-with-badges-demo',
  templateUrl: './labels-with-badges.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LabelsWithBadgesDemo {
  protected readonly ClrLabelColors = ClrLabelColors;
}
