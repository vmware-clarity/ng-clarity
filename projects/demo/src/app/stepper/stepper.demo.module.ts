/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ClrAccordionModule } from '@clr/angular/accordion';
import { ClrLoadingButtonModule } from '@clr/angular/button';
import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClrInputModule } from '@clr/angular/forms/input';
import { ClrPasswordModule } from '@clr/angular/forms/password';
import { ClrStepperModule } from '@clr/angular/stepper';
import { ClrLoadingModule } from '@clr/angular/utils/loading';

import { StepperDemo } from './stepper.demo';
import { ROUTING } from './stepper.routing';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ClrAccordionModule,
    ClrDatagridModule,
    ClrInputModule,
    ClrLoadingButtonModule,
    ClrLoadingModule,
    ClrPasswordModule,
    ClrStepperModule,
    ROUTING,
  ],
  declarations: [StepperDemo],
  exports: [StepperDemo],
})
export class StepperDemoModule {}
