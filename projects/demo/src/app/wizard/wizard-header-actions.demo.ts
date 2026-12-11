/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { ClrWizard } from '@clr/angular/wizard';

@Component({
  selector: 'clr-wizard-header-actions',
  templateUrl: './wizard-header-actions.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class WizardHeaderActionsDemo {
  @ViewChild('wizard') wizard!: ClrWizard;

  open = false;
  userActive = true;

  headerActionClicked(actionId: string) {
    switch (actionId) {
      case 'search':
        window.open('https://www.google.com?q=what+is+the+meaning+of+life', '_blank');
        break;
      case 'info':
        window.open('https://clarity.design', '_blank');
        break;
      case 'user':
        this.userActive = !this.userActive;
        break;
    }
  }
}
