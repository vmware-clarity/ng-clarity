/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ClrLoadingButtonModule } from '@clr/angular/button';
import { ClrAlertModule } from '@clr/angular/emphasis/alert';
import { ClrIcon } from '@clr/angular/icon';
import { ClrLoadingModule } from '@clr/angular/utils/loading';

import { ButtonLoadingDemo } from './button-loading';
import { ButtonSizesDemo } from './button-sizes';
import { ButtonStatesDemo } from './button-states';
import { ButtonsIconsDemo } from './buttons-icons';
import { ButtonsIconsSmallDemo } from './buttons-icons-sm';
import { ButtonsTestDemo } from './buttons-test';
import { ButtonsDemo } from './buttons.demo';
import { ROUTING } from './buttons.demo.routing';
import { IconButtonsDemo } from './icon-buttons';
import { InverseButtonDemo } from './inverse-button';
import { PrimaryButtonDemo } from './primary-button';
import { RealButtonDemo } from './real-button';
import { SecondaryButtonDemo } from './secondary-button';
import { TertiaryButtonDemo } from './tertiary-button';

@NgModule({
  imports: [CommonModule, ClrAlertModule, ClrIcon, ClrLoadingButtonModule, ClrLoadingModule, ROUTING],
  declarations: [
    ButtonsDemo,
    RealButtonDemo,
    PrimaryButtonDemo,
    SecondaryButtonDemo,
    TertiaryButtonDemo,
    InverseButtonDemo,
    ButtonStatesDemo,
    ButtonLoadingDemo,
    ButtonSizesDemo,
    ButtonsTestDemo,
    ButtonsIconsDemo,
    IconButtonsDemo,
    ButtonsIconsSmallDemo,
  ],
  exports: [
    ButtonsDemo,
    RealButtonDemo,
    PrimaryButtonDemo,
    SecondaryButtonDemo,
    TertiaryButtonDemo,
    InverseButtonDemo,
    ButtonStatesDemo,
    ButtonLoadingDemo,
    ButtonSizesDemo,
    ButtonsTestDemo,
    ButtonsIconsDemo,
    IconButtonsDemo,
    ButtonsIconsSmallDemo,
  ],
})
export class ButtonsDemoModule {}
