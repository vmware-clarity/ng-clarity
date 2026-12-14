/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';

import { StackblitzExampleComponent } from '../../../shared/stackblitz-example/stackblitz-example.component';

const HTML_EXAMPLE = `
<div class="btn-group">
  <div class="radio btn">
    <input type="radio" name="btn-group-demo-radios" id="btn-demo-radio-1" />
    <label for="btn-demo-radio-1">Apples</label>
  </div>
  <div class="radio btn">
    <input type="radio" name="btn-group-demo-radios" id="btn-demo-radio-2" />
    <label for="btn-demo-radio-2">Oranges</label>
  </div>
  <div class="radio btn">
    <input type="radio" name="btn-group-demo-radios" id="btn-demo-radio-3" />
    <label for="btn-demo-radio-3">Kiwis</label>
  </div>
  <div class="radio btn">
    <input type="radio" name="btn-group-demo-radios" id="btn-demo-radio-4" checked />
    <label for="btn-demo-radio-4">Pears</label>
  </div>
</div>
`;

@Component({
  selector: 'clr-button-group-radio-demo',
  templateUrl: './radio.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrCommonFormsModule, StackblitzExampleComponent],
})
export class ButtonGroupRadioDemo {
  htmlExample = HTML_EXAMPLE;
}
