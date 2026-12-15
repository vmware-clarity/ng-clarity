/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { ClrWizard } from '@clr/angular/wizard';

@Component({
  selector: 'clr-wizard-step-error',
  templateUrl: './wizard-step-error.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class WizardStepErrorDemo {
  @ViewChild('wizard') wizard!: ClrWizard;
  open = false;
}
