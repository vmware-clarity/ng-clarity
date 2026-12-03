/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Directive, Input } from '@angular/core';

import { ClrFormLayout, LayoutService } from './providers/layout.service';

@Directive({
  selector: '[clrForm][clrLayout]',
  standalone: false,
})
export class ClrLayout {
  constructor(public layoutService: LayoutService) {}

  /**
   * The form layout. The service keeps it, so later changes reach every container. Invalid values are ignored.
   */
  @Input('clrLayout')
  get layout(): ClrFormLayout | string {
    return this.layoutService.layout;
  }
  set layout(layout: ClrFormLayout | string) {
    if (layout && this.layoutService.isValid(layout)) {
      this.layoutService.layout = layout;
    }
  }
}
