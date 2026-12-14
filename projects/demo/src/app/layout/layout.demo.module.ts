/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ClrAlertModule } from '@clr/angular/emphasis/alert';
import { ClrCheckboxModule } from '@clr/angular/forms/checkbox';
import { ClrRadioModule } from '@clr/angular/forms/radio';
import { ClrTextareaModule } from '@clr/angular/forms/textarea';
import { ClrVerticalNavModule } from '@clr/angular/layout/vertical-nav';
import { ClrDropdownModule } from '@clr/angular/popover/dropdown';

import { LayoutAdditionalSectionsDemo } from './layout-additional-sections';
import { LayoutAllDemo } from './layout-all';
import { LayoutNoSubnavDemo } from './layout-no-subnav';
import { LayoutNoVerticalNavDemo } from './layout-no-vertical-nav';
import { LayoutOnlyHeaderDemo } from './layout-only-header';
import { LayoutSizeDemo } from './layout-size';
import { LayoutSubnavPrimaryDemo } from './layout-subnav-primary';
import { LayoutVerticalNavPrimaryDemo } from './layout-vertical-nav-primary';
import { LayoutDemo } from './layout.demo';
import { ROUTING } from './layout.demo.routing';

@NgModule({
  imports: [
    CommonModule,
    ClrAlertModule,
    ClrCheckboxModule,
    ClrDropdownModule,
    ClrRadioModule,
    ClrTextareaModule,
    ClrVerticalNavModule,
    ROUTING,
  ],
  declarations: [
    LayoutDemo,
    LayoutAllDemo,
    LayoutNoSubnavDemo,
    LayoutNoVerticalNavDemo,
    LayoutOnlyHeaderDemo,
    LayoutSubnavPrimaryDemo,
    LayoutVerticalNavPrimaryDemo,
    LayoutAdditionalSectionsDemo,
    LayoutSizeDemo,
  ],
  exports: [
    LayoutDemo,
    LayoutAllDemo,
    LayoutNoSubnavDemo,
    LayoutNoVerticalNavDemo,
    LayoutOnlyHeaderDemo,
    LayoutSubnavPrimaryDemo,
    LayoutVerticalNavPrimaryDemo,
    LayoutAdditionalSectionsDemo,
    LayoutSizeDemo,
  ],
})
export class LayoutDemoModule {}
