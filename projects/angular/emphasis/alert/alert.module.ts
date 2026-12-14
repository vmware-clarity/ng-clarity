/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule, Type } from '@angular/core';
import {
  angleIcon,
  ClarityIcons,
  ClrIcon,
  errorStandardIcon,
  helpIcon,
  infoStandardIcon,
  noteIcon,
  successStandardIcon,
  timesIcon,
  warningStandardIcon,
  windowCloseIcon,
} from '@clr/angular/icon';
import { ClrDropdownModule } from '@clr/angular/popover/dropdown';
import { ClrSpinnerModule } from '@clr/angular/progress/spinner';

import { ClrAlert } from './alert';
import { ClrAlertItem } from './alert-item';
import { ClrAlertText } from './alert-text';
import { ClrAlerts } from './alerts';
import { ClrAlertsPager } from './alerts-pager';

export const CLR_ALERT_DIRECTIVES: Type<any>[] = [ClrAlert, ClrAlertItem, ClrAlerts, ClrAlertsPager, ClrAlertText];

@NgModule({
  imports: [CommonModule, ClrIcon, ClrDropdownModule, ClrSpinnerModule],
  declarations: [CLR_ALERT_DIRECTIVES],
  exports: [CLR_ALERT_DIRECTIVES],
})
export class ClrAlertModule {
  constructor() {
    ClarityIcons.addIcons(
      angleIcon,
      errorStandardIcon,
      helpIcon,
      infoStandardIcon,
      noteIcon,
      successStandardIcon,
      timesIcon,
      warningStandardIcon,
      windowCloseIcon
    );
  }
}
