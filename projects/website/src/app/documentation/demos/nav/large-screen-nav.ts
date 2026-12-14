/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLinkActive } from '@angular/router';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { ClrIcon, ClrIconModule } from '@clr/angular/icon';
import { ClrVerticalNavModule } from '@clr/angular/layout/vertical-nav';

@Component({
  selector: 'clr-layout-large-screen-nav',
  templateUrl: './large-screen-nav.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrIcon, ClrIconModule, ClrCommonFormsModule, ClrVerticalNavModule, RouterLinkActive],
})
export class LargeScreenNavDemo {}
