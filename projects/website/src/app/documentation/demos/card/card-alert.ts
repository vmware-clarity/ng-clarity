/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrAlertModule } from '@clr/angular/emphasis/alert';
import { ClarityIcons, ClrIcon, ClrIconModule, exclamationTriangleIcon, timesIcon } from '@clr/angular/icon';

import { StackblitzExampleComponent } from '../../../shared/stackblitz-example/stackblitz-example.component';

const HTML_EXAMPLE = `
<div class="card">
  <div class="card-block">
    <div class="alert alert-warning alert-sm">
      <div class="alert-items">
        <div class="alert-item static">
          <div class="alert-icon-wrapper">
            <clr-icon class="alert-icon" shape="exclamation-triangle"></clr-icon>
          </div>
          <span class="alert-text">Use small alerts in a card.</span>
        </div>
      </div>
      <button type="button" class="close" aria-label="Close">
        <clr-icon shape="times" direction="down"></clr-icon>
      </button>
    </div>
    <div class="card-media-block wrap">
      <img
        class="card-media-image"
        src="/assets/images/documentation/cards/placeholder_60x60.png"
        alt="Example of Image in a Card"
      />
      <div class="card-media-description">
        <span class="card-media-title">Project B</span>
        <span class="card-media-text">Owner: Jane Doe</span>
      </div>
    </div>
    <p class="card-text">
      Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut
      labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris
      nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit
      esse cillum dolore eu fugiat nulla pariatur.
    </p>
  </div>
  <div class="card-footer">
    <a class="card-link">Button One</a>
    <a class="card-link">Button Two</a>
  </div>
</div>
`;

@Component({
  selector: 'clr-card-alert-demo',
  styleUrl: './card.demo.scss',
  templateUrl: './card-alert.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrIcon, ClrIconModule, ClrAlertModule, StackblitzExampleComponent],
})
export class CardAlertDemo {
  htmlExample = HTML_EXAMPLE;

  constructor() {
    ClarityIcons.addIcons(timesIcon, exclamationTriangleIcon);
  }
}
