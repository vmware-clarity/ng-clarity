/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Type } from '@clr/angular/emphasis/common';

export enum ClrBadgeColors {
  None = '',
  Info = 'info',
  Warning = 'warning',
  Danger = 'danger',
  Success = 'success',
  Gray = 'gray',
  Blue = 'blue',
  LightBlue = 'light-blue',
  Orange = 'orange',
  Purple = 'purple',
}

@Component({
  selector: 'clr-badge',
  template: `<ng-content></ng-content>`,
  host: {
    class: 'badge',
    '[class.outlined]': 'isOutlined',
    '[class]': 'colorClass',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ClrBadge {
  @Input({
    alias: 'clrColor',
    transform: (value: ClrBadgeColors | string | null | undefined) => value ?? ClrBadgeColors.None,
  })
  color: ClrBadgeColors | string = ClrBadgeColors.None;
  @Input({ alias: 'clrType', transform: (value: Type | string | null | undefined) => value ?? Type.Solid }) type:
    Type | string = Type.Solid;

  get isOutlined() {
    return this.type === Type.Outlined;
  }

  get colorClass() {
    return this.color ? `badge-${this.color}` : '';
  }
}
