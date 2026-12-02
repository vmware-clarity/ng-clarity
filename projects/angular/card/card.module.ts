/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';

import { ClrCard } from './card';
import { ClrCardBody } from './card-body';
import { ClrCardBodyText } from './card-body-text';
import { ClrCardBodyTitle } from './card-body-title';
import { ClrCardDivider } from './card-divider';
import { ClrCardFooter } from './card-footer';
import { ClrCardHeader } from './card-header';
import { ClrCardImage } from './card-image';
import { ClrCardMediaBlock } from './card-media-block';
import { ClrCardMediaDescription } from './card-media-description';
import { ClrCardMediaImage } from './card-media-image.directive';
import { ClrCardMediaText } from './card-media-text.directive';
import { ClrCardMediaTitle } from './card-media-title.directive';

const CLR_CARD_DIRECTIVES = [
  ClrCard,
  ClrCardHeader,
  ClrCardBody,
  ClrCardBodyTitle,
  ClrCardBodyText,
  ClrCardFooter,
  ClrCardImage,
  ClrCardDivider,
  ClrCardMediaBlock,
  ClrCardMediaDescription,
  ClrCardMediaImage,
  ClrCardMediaTitle,
  ClrCardMediaText,
];

@NgModule({
  imports: [...CLR_CARD_DIRECTIVES],
  exports: [...CLR_CARD_DIRECTIVES],
})
export class ClrCardModule {}
