/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, ViewChild } from '@angular/core';
import { ClrWizard } from '@clr/angular/wizard';

@Component({
  selector: 'clr-wizard-async-validation',
  templateUrl: './wizard-async-validation.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class WizardAsyncValidation {
  @ViewChild('wizard') wizard!: ClrWizard;
  @ViewChild('myForm') formData: any;

  open = false;
  answer = '';
  loadingFlag = false;
  errorFlag = false;
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  // have to define doCancel because page will prevent doCancel from working
  // if the page had a previous button, you would need to call
  // this.wizard.previous() manually as well...
  doCancel() {
    this.wizard.close();
  }

  onCommit() {
    const value: any = this.formData.value;
    this.loadingFlag = true;
    this.errorFlag = false;

    setTimeout(() => {
      if (value.answer === '42') {
        this.wizard.forceNext();
      } else {
        this.errorFlag = true;
      }
      this.loadingFlag = false;
      this.changeDetectorRef.markForCheck();
    }, 1000);
  }
}
