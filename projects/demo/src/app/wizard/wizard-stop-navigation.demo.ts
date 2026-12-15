/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, ViewChild } from '@angular/core';
import { ClrWizard } from '@clr/angular/wizard';

@Component({
  selector: 'clr-wizard-stop-navigation',
  templateUrl: './wizard-stop-navigation.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class WizardStopNavigation {
  @ViewChild('wizard') wizard!: ClrWizard;

  open = false;
  untouched = true;
  loading = false;
  progress = 0;
  model = { won: '', too: '', tree: '' };
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  get readyToFinish() {
    return !this.untouched && !this.loading;
  }

  // have to define doCancel because page will prevent doCancel from working
  // if the page had a previous button, you would need to call
  // this.wizard.previous() manually as well...
  doCancel() {
    this.wizard.close();
    this.resetWizard();
  }

  resetWizard() {
    this.wizard.reset();
    this.model.won = '';
    this.model.too = '';
    this.model.tree = '';
    this.progress = 0;
  }

  onCommit() {
    if (this.untouched) {
      this.untouched = false;
      this.loading = true;
      const timer = setInterval(() => {
        this.progress = this.progress + 14;

        if (this.progress > 99) {
          this.progress = 100;
          this.loading = false;
          clearInterval(timer);
        }
        this.changeDetectorRef.markForCheck();
      }, 1000);
    } else {
      this.wizard.forceFinish();
      this.resetWizard();
    }
  }
}
