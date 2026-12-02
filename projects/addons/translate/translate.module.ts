/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';

import { DateTimePipe } from './date-time.pipe';
import { TranslatePipe } from './translate.pipe';

@NgModule({
  imports: [DateTimePipe, TranslatePipe],
  exports: [DateTimePipe, TranslatePipe],
})
export class AppfxTranslateModule {}
