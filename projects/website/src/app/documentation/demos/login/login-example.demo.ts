/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrCheckboxModule } from '@clr/angular/forms/checkbox';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { ClrInputModule } from '@clr/angular/forms/input';
import { ClrPasswordModule } from '@clr/angular/forms/password';
import { ClrSelectModule } from '@clr/angular/forms/select';
import { angleIcon, ClarityIcons, ClrIcon, ClrIconModule } from '@clr/angular/icon';
import {
  ClrPopoverContent,
  ClrPopoverHostDirective,
  ClrStopEscapePropagationDirective,
} from '@clr/angular/popover/common';
import { ClrDropdownModule } from '@clr/angular/popover/dropdown';

@Component({
  selector: 'clr-login-example-demo',
  templateUrl: './login-example.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    FormsModule,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    ClrDropdownModule,
    ClrIcon,
    ClrIconModule,
    ClrPopoverContent,
    ClrSelectModule,
    ClrCommonFormsModule,
    ClrInputModule,
    ClrPasswordModule,
    ClrCheckboxModule,
  ],
})
export class LoginExampleDemo {
  form = {
    type: 'local',
    username: '',
    password: '',
    rememberMe: false,
  };
  constructor() {
    ClarityIcons.addIcons(angleIcon);
  }
}
