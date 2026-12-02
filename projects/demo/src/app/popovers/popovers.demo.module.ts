/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CdkTrapFocus } from '@angular/cdk/a11y';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ClarityModule, ClrPopoverCommonModule, ClrPopoverService } from '@clr/angular';

import { DatagridContextMenuDemo } from './datagrid-context-menu.demo';
import { DropdownContextMenuDemo } from './dropdown-context-menu.demo';
import { PopoverContextMenuDemo } from './popover-context-menu.demo';
import { PopoversDemo } from './popovers.demo';
import { ROUTING } from './popovers.demo.routing';
import { ShadowDomCrashReproDemo } from './shadow-dom-crash-repro.demo';
import { SignpostContextMenuDemo } from './signpost-context-menu.demo';

@NgModule({
  imports: [
    CommonModule,
    ClarityModule,
    CdkTrapFocus,
    ClrPopoverCommonModule,
    ROUTING,
    FormsModule,
    ReactiveFormsModule,
    DatagridContextMenuDemo,
    DropdownContextMenuDemo,
    PopoverContextMenuDemo,
    SignpostContextMenuDemo,
    ShadowDomCrashReproDemo,
  ],
  providers: [ClrPopoverService],
  declarations: [PopoversDemo],
  exports: [PopoversDemo],
})
export class PopoversDemoModule {}
