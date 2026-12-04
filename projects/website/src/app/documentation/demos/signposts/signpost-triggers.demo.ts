/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrIcon, ClrIconModule } from '@clr/angular/icon';
import {
  ClrIfOpen,
  ClrPopoverContent,
  ClrPopoverHostDirective,
  ClrStopEscapePropagationDirective,
} from '@clr/angular/popover/common';
import { ClrSignpostModule } from '@clr/angular/popover/signpost';

import { StackblitzExampleComponent } from '../../../shared/stackblitz-example/stackblitz-example.component';

const html = `
<div class="signpost-triggers-wrapper">
  <div class="signpost-trigger-demo">
    <div class="signpost-item">
      <h6>Clarity Icon</h6>
      <clr-signpost>
        <button class="btn btn-link btn-icon" aria-label="Icon Button Trigger" clrSignpostTrigger>
          <clr-icon shape="user" class="is-solid has-badge-info"></clr-icon>
        </button>
        <clr-signpost-content [clrPosition]="'bottom-middle'" *clrIfOpen>
          Lorem ipsum...
        </clr-signpost-content>
      </clr-signpost>
    </div>
    <div class="signpost-item">
      <h6>Button Link</h6>
      <div class="trigger-item">
        <clr-signpost>
          <button class="btn btn-link" clrSignpostTrigger>Button Link Trigger</button>
          <clr-signpost-content [clrPosition]="'top-middle'" *clrIfOpen>
            Lorem ipsum...
          </clr-signpost-content>
        </clr-signpost>
      </div>
    </div>
    <div class="signpost-item">
      <h6>Button Link w/ Clarity Icon</h6>
      <div class="trigger-item">
        <clr-signpost>
          <button class="btn btn-link" clrSignpostTrigger>
            Button Link
            <clr-icon shape="help-info"></clr-icon>
          </button>
          <clr-signpost-content [clrPosition]="'bottom-middle'" *clrIfOpen>
            Lorem ipsum...
          </clr-signpost-content>
        </clr-signpost>
      </div>
    </div>
  </div>
</div>
`;

@Component({
  selector: 'clr-signpost-triggers-demo',
  templateUrl: './signpost-triggers.demo.html',
  styleUrl: './signpost.demo.scss',
  host: {
    '[class.content-area]': 'true',
    '[class.dox-content-panel]': 'true',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    ClrSignpostModule,
    ClrIcon,
    ClrIconModule,
    ClrIfOpen,
    ClrPopoverContent,
    StackblitzExampleComponent,
  ],
})
export class SignpostTriggersDemo {
  html = html;
}
