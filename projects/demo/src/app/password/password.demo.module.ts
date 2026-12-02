/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrCheckboxModule } from '@clr/angular/forms/checkbox';
import { ClrPasswordModule } from '@clr/angular/forms/password';

import { PasswordDemo } from './password.demo';
import { ROUTING } from './password.demo.routing';

@NgModule({
  imports: [ClrCheckboxModule, ClrPasswordModule, FormsModule, ROUTING],
  declarations: [PasswordDemo],
})
export class PasswordDemoModule {}
