/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { ClrWizard } from '@clr/angular/wizard';

@Component({
  selector: 'clr-wizard-skip-page',
  templateUrl: './wizard-skip-page.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class WizardSkipPageDemo {
  @ViewChild('wizard') wizard!: ClrWizard;
  skipStepTwo = true;
  _open = false;

  toggleStepTwo() {
    this.skipStepTwo = !this.skipStepTwo;
  }

  open() {
    this._open = !this.open;
  }
}
