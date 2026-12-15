/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrCommonStringsService } from '@clr/angular/utils';

@Component({
  templateUrl: './input-group.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FormsInputGroupDemo {
  search = '';
  password = '';
  showPassword = false;
  focusInputGroup = false;
  focusSelectGroup = false;
  focusPasswordGroup = false;
  focusPrefixSuffixGroup = false;
  focusSearchGroup = false;

  constructor(public commonStrings: ClrCommonStringsService) {}
}
