/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClarityIcons, ClrIcon, ClrIconModule, resizeIcon } from '@clr/angular/icon';
import { ClrModalModule } from '@clr/angular/modal';

@Component({
  selector: 'clr-modal-size-design-demo',
  templateUrl: './modal-size-design.demo.html',
  styleUrl: './modal-size-design-demo.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrIcon, ClrIconModule, ClrModalModule],
})
export class ModalSizeDesignDemo {
  // Booleans to open each example modal
  small = false;
  medium = false;
  large = false;
  extraLarge = false;
  fullScreen = false;

  constructor() {
    ClarityIcons.addIcons(resizeIcon);
  }
}
