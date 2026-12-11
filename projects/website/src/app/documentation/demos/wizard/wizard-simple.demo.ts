/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { ClrWizard, ClrWizardModule } from '@clr/angular/wizard';

import { StackblitzExampleComponent } from '../../../shared/stackblitz-example/stackblitz-example.component';

const code = `
import { Component, ViewChild } from '@angular/core';
import { ClrWizard, ClrWizardModule } from '@clr/angular/wizard';

@Component({
  selector: 'app-example',
  templateUrl: './example.component.html',
  styleUrl: './example.component.scss',

  imports: [ClrWizardModule],
})
export class ExampleComponent {
  @ViewChild('wizard') wizard: ClrWizard | undefined;
  skipStepTwo = true;
  _open = false;

  toggleStepTwo() {
    this.skipStepTwo = !this.skipStepTwo;
  }

  open() {
    this._open = true;
  }
}
`;

const html = `
<button class="btn btn-primary" (click)="open()">Skipping a Page in the Wizard</button>

<clr-wizard #wizard [(clrWizardOpen)]="_open">
  <clr-wizard-title>Skipping Page Two</clr-wizard-title>

  <clr-wizard-button [type]="'cancel'">Cancel</clr-wizard-button>
  <clr-wizard-button [type]="'previous'">Back</clr-wizard-button>
  <clr-wizard-button [type]="'next'">Next</clr-wizard-button>
  <clr-wizard-button [type]="'finish'">Finish</clr-wizard-button>

  <clr-wizard-page>
    <ng-template clrPageTitle>Title for page 1</ng-template>
    <ng-template clrPageNavTitle>Step 1</ng-template>
    <p>Content for step 1</p>
    <p>
      <button class="btn btn-secondary" (click)="toggleStepTwo()">
        @if (skipStepTwo) {
          <span>Show Page 2</span>
        } @else {
          <span>Hide Page 2</span>
        }
      </button>
    </p>
  </clr-wizard-page>

  @if (!skipStepTwo) {
    <clr-wizard-page>
      <ng-template clrPageTitle>Title for page 2</ng-template>
      <ng-template clrPageNavTitle>Step 2</ng-template>
      <p>Content for step 2</p>
    </clr-wizard-page>
  }

  <clr-wizard-page>
    <ng-template clrPageTitle>Title for page 3</ng-template>
    <ng-template clrPageNavTitle>Step 3</ng-template>
    @if (skipStepTwo) {
      <p>Page 3 is the last page because we skipped page 2.</p>
    } @else {
      <p>Now our wizard has three pages/steps.</p>
    }
  </clr-wizard-page>
</clr-wizard>
`;

@Component({
  selector: 'clr-wizard-simple',
  templateUrl: './wizard-simple.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrWizardModule, StackblitzExampleComponent],
})
export class WizardSimple {
  readonly wizard = viewChild<ClrWizard>('wizard');

  skipStepTwo = true;
  _open = false;

  code = code;
  html = html;

  open() {
    this._open = !this.open;
  }

  toggleStepTwo() {
    this.skipStepTwo = !this.skipStepTwo;
  }
}
