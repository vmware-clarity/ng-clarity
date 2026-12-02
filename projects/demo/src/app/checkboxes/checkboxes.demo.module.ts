/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ClrCheckboxModule } from '@clr/angular/forms/checkbox';

import { CheckboxesDemo } from './checkboxes.demo';
import { ROUTING } from './checkboxes.demo.routing';

@NgModule({
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ClrCheckboxModule, ROUTING],
  declarations: [CheckboxesDemo],
  exports: [CheckboxesDemo],
})
export class CheckboxesDemoModule {}
