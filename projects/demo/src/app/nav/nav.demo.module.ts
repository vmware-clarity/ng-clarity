/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { ClrDropdownModule } from '@clr/angular/popover/dropdown';

import { HeaderColorsDemo } from './header-colors';
import { HeaderTypesDemo } from './header-types';
import { HeadersDemo } from './headers';
import { NavDemo } from './nav.demo';
import { ROUTING } from './nav.demo.routing';
import { NavsDemo } from './navs';
import { SubNavDemo } from './sub-nav';

@NgModule({
  imports: [CommonModule, ClrCommonFormsModule, ClrDropdownModule, ROUTING],
  declarations: [NavDemo, HeadersDemo, NavsDemo, HeaderColorsDemo, HeaderTypesDemo, SubNavDemo],
  exports: [NavDemo, HeadersDemo, NavsDemo, HeaderColorsDemo, HeaderTypesDemo, SubNavDemo],
})
export class NavDemoModule {}
