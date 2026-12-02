/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';

import { ClrInput } from './input';
import { ClrInputContainer } from './input-container';

@NgModule({
  imports: [ClrInput, ClrInputContainer],
  exports: [ClrCommonFormsModule, ClrInput, ClrInputContainer],
})
export class ClrInputModule {}
