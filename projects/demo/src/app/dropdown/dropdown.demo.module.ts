/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ClrAlertModule } from '@clr/angular/emphasis/alert';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { ClrDropdownModule } from '@clr/angular/popover/dropdown';

import { DropdownAngularCloseItemFalseDemo } from './dropdown-angular-close-item-false';
import { DropdownAngularContextMenuDemo } from './dropdown-angular-context-menu';
import { DropdownAngularDestroySubtreeDemo, DropdownDestroySubtreeLeafDemo } from './dropdown-angular-destroy-subtree';
import { DropdownAngularNestedDemo } from './dropdown-angular-nested';
import { DropdownAngularPositioningDemo } from './dropdown-angular-positioning';
import { DropdownAngularShadowRootDemo } from './dropdown-angular-shadow-root';
import { DropdownHeaderDemo } from './dropdown-header';
import { DropdownStaticButtonLinkToggleDemo } from './dropdown-static-buttonlink-toggle';
import { DropdownStaticDefaultDemo } from './dropdown-static-default';
import { DropdownStaticIconToggleDemo } from './dropdown-static-icon-toggle';
import { DropdownStaticPositioningDemo } from './dropdown-static-positioning';
import { DropdownDemo } from './dropdown.demo';
import { ROUTING } from './dropdown.demo.routing';

@NgModule({
  imports: [CommonModule, ClrAlertModule, ClrCommonFormsModule, ClrDropdownModule, ROUTING],
  declarations: [
    DropdownDemo,
    DropdownStaticDefaultDemo,
    DropdownStaticPositioningDemo,
    DropdownStaticIconToggleDemo,
    DropdownStaticButtonLinkToggleDemo,
    DropdownAngularPositioningDemo,
    DropdownAngularShadowRootDemo,
    DropdownAngularNestedDemo,
    DropdownAngularCloseItemFalseDemo,
    DropdownHeaderDemo,
    DropdownAngularContextMenuDemo,
    DropdownAngularDestroySubtreeDemo,
    DropdownDestroySubtreeLeafDemo,
  ],
  exports: [
    DropdownDemo,
    DropdownStaticDefaultDemo,
    DropdownStaticPositioningDemo,
    DropdownStaticIconToggleDemo,
    DropdownStaticButtonLinkToggleDemo,
    DropdownAngularPositioningDemo,
    DropdownAngularShadowRootDemo,
    DropdownAngularNestedDemo,
    DropdownAngularCloseItemFalseDemo,
    DropdownHeaderDemo,
    DropdownAngularContextMenuDemo,
    DropdownAngularDestroySubtreeDemo,
    DropdownDestroySubtreeLeafDemo,
  ],
})
export class DropdownDemoModule {}
