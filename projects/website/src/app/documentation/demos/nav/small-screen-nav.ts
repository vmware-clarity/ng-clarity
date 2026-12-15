/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { barsIcon, ClarityIcons, ClrIcon, ClrIconModule } from '@clr/angular/icon';

@Component({
  selector: 'clr-layout-small-screen-nav',
  templateUrl: './small-screen-nav.html',
  styleUrl: './layout.demo.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrIcon, ClrIconModule, ClrCommonFormsModule],
})
export class SmallScreenNavDemo {
  constructor() {
    ClarityIcons.addIcons(barsIcon);
  }
}
