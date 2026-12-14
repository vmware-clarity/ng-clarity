/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrTextareaModule } from '@clr/angular/forms/textarea';

import { TextareaDemo } from './textarea.demo';
import { ROUTING } from './textarea.demo.routing';

@NgModule({
  imports: [ClrTextareaModule, FormsModule, ROUTING],
  declarations: [TextareaDemo],
})
export class TextareaDemoModule {}
