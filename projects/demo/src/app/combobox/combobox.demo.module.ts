/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ClrComboboxModule } from '@clr/angular/forms/combobox';
import { ClrLoadingModule } from '@clr/angular/utils/loading';

import { ComboboxDemo } from './combobox.demo';
import { ROUTING } from './combobox.demo.routing';

@NgModule({
  imports: [CommonModule, ClrComboboxModule, ClrLoadingModule, FormsModule, ReactiveFormsModule, ROUTING],
  declarations: [ComboboxDemo],
  exports: [ComboboxDemo],
})
export class ComboboxDemoModule {}
