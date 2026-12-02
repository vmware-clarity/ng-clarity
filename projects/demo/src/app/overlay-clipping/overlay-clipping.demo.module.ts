/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrAccordionModule } from '@clr/angular/accordion';
import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClrStackViewModule } from '@clr/angular/data/stack-view';
import { ClrModalModule } from '@clr/angular/modal';
import { ClrSignpostModule } from '@clr/angular/popover/signpost';
import { ClrTooltipModule } from '@clr/angular/popover/tooltip';
import { ClrWizardModule } from '@clr/angular/wizard';

import { OverlayClippingDemo } from './overlay-clipping.demo';
import { ROUTING } from './overlay-clipping.routing';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ClrAccordionModule,
    ClrDatagridModule,
    ClrModalModule,
    ClrSignpostModule,
    ClrStackViewModule,
    ClrTooltipModule,
    ClrWizardModule,
    ROUTING,
  ],
  declarations: [OverlayClippingDemo],
  exports: [OverlayClippingDemo],
})
export class OverlayClippingDemoModule {}
