/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';
import { ClrIcon } from '@clr/angular/icon';

import { ClrControl } from './control';
import { ClrControlContainer } from './control-container';
import { ClrControlError } from './control-subtexts/error';
import { ClrControlHelper } from './control-subtexts/helper';
import { ClrControlSuccess } from './control-subtexts/success';
import { ClrForm } from './form';
import { ClrIfError } from './if-control-state/if-error';
import { ClrIfSuccess } from './if-control-state/if-success';
import { ClrControlLabel } from './label';
import { ClrLayout } from './layout';

@NgModule({
  imports: [
    ClrControlLabel,
    ClrControlError,
    ClrControlSuccess,
    ClrControlHelper,
    ClrIfError,
    ClrIfSuccess,
    ClrForm,
    ClrLayout,
    ClrControlContainer,
    ClrControl,
    ClrIcon,
  ],
  exports: [
    ClrControlLabel,
    ClrControlError,
    ClrControlSuccess,
    ClrControlHelper,
    ClrIfError,
    ClrIfSuccess,
    ClrForm,
    ClrLayout,
    ClrControlContainer,
    ClrControl,
    ClrIcon,
  ],
})
export class ClrCommonFormsModule {}
