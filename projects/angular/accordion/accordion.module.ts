/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';

import { ClrAccordion } from './accordion';
import { ClrAccordionContent } from './accordion-content';
import { ClrAccordionDescription } from './accordion-description';
import { ClrAccordionPanel } from './accordion-panel';
import { ClrAccordionTitle } from './accordion-title';

const declarations = [ClrAccordion, ClrAccordionPanel, ClrAccordionTitle, ClrAccordionDescription, ClrAccordionContent];

@NgModule({
  imports: [...declarations],
  exports: [...declarations],
})
export class ClrAccordionModule {}
