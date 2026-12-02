/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';
import { ClrIcon } from '@clr/angular/icon';

import { ClrStepButton } from './step-button';
import { ClrStepContent } from './step-content';
import { ClrStepDescription } from './step-description';
import { ClrStepTitle } from './step-title';
import { ClrStepper } from './stepper';
import { ClrStepperPanel } from './stepper-panel';

const CLR_STEPPER_DIRECTIVES = [
  ClrStepper,
  ClrStepButton,
  ClrStepTitle,
  ClrStepDescription,
  ClrStepContent,
  ClrStepperPanel,
];

@NgModule({
  imports: [...CLR_STEPPER_DIRECTIVES, ClrIcon],
  exports: [...CLR_STEPPER_DIRECTIVES, ClrIcon],
})
export class ClrStepperModule {}
