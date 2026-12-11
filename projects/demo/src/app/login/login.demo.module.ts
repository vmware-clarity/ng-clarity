/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrCheckboxModule } from '@clr/angular/forms/checkbox';
import { ClrInputModule } from '@clr/angular/forms/input';
import { ClrPasswordModule } from '@clr/angular/forms/password';
import { ClrSelectModule } from '@clr/angular/forms/select';

import { LoginDemo } from './login.demo';
import { ROUTING } from './login.demo.routing';

@NgModule({
  imports: [CommonModule, FormsModule, ClrCheckboxModule, ClrInputModule, ClrPasswordModule, ClrSelectModule, ROUTING],
  declarations: [LoginDemo],
  exports: [LoginDemo],
})
export class LoginDemoModule {}
