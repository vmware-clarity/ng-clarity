/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ContentChild, OnInit } from '@angular/core';
import { ClrControlLabel, ControlIdService } from '@clr/angular/forms/common';

@Component({
  selector: 'clr-radio-wrapper',
  template: `
    <ng-content select="[clrRadio]"></ng-content>
    <ng-content select="label"></ng-content>
    @if (!label) {
      <label></label>
    }
  `,
  host: {
    '[class.clr-radio-wrapper]': 'true',
  },
  providers: [ControlIdService],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrControlLabel],
})
export class ClrRadioWrapper implements OnInit {
  @ContentChild(ClrControlLabel, { static: true }) label!: ClrControlLabel;

  ngOnInit() {
    if (this.label) {
      this.label.disableGrid();
    }
  }
}
