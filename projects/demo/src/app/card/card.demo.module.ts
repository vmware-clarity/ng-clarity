/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ClrCardModule } from '@clr/angular/card';
import { ClrAlertModule } from '@clr/angular/emphasis/alert';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';

import { CardAngularDemo } from './angular/card-angular';
import { CardClickableDemo } from './card-clickable';
import { CardDropdownDemo } from './card-dropdown';
import { CardGridDemo } from './card-grid';
import { CardImagesDemo } from './card-images';
import { CardLayoutDemo } from './card-layout';
import { CardListGroupDemo } from './card-list-group';
import { CardMasonryDemo } from './card-masonry';
import { CardMediaBlockDemo } from './card-media-block';
import { CardOldDemo } from './card-old';
import { CardDemo } from './card.demo';
import { ROUTING } from './card.demo.routing';

@NgModule({
  imports: [CommonModule, ClrAlertModule, ClrCardModule, ClrCommonFormsModule, ROUTING],
  declarations: [
    CardDemo,
    CardOldDemo,
    CardGridDemo,
    CardClickableDemo,
    CardImagesDemo,
    CardLayoutDemo,
    CardMasonryDemo,
    CardMediaBlockDemo,
    CardDropdownDemo,
    CardListGroupDemo,
    CardAngularDemo,
  ],
  exports: [
    CardDemo,
    CardGridDemo,
    CardClickableDemo,
    CardImagesDemo,
    CardLayoutDemo,
    CardMasonryDemo,
    CardMediaBlockDemo,
    CardDropdownDemo,
    CardListGroupDemo,
    CardAngularDemo,
  ],
})
export class CardDemoModule {}
