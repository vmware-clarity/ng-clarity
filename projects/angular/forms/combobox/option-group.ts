/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ContentChild, Input, signal } from '@angular/core';
import { uniqueIdFactory } from '@clr/angular/utils';

import { ClrOptionItems } from './option-items.directive';

@Component({
  selector: 'clr-option-group',
  host: {
    '[attr.role]': '"group"',
    '[attr.aria-labelledby]': 'labelId',
    '[style.display]': 'clrOptionItems.hasResults ? undefined : "none"',
  },
  template: `
    <span [id]="labelId" class="clr-option-group-label" role="presentation">{{ label }}</span>
    <ng-content></ng-content>
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrOptionGroup<T> {
  @ContentChild(ClrOptionItems) protected clrOptionItems!: ClrOptionItems<T>;

  protected labelId = uniqueIdFactory();

  private readonly _label = signal<string>(undefined);

  @Input('clrOptionGroupLabel')
  get label(): string {
    return this._label();
  }
  set label(label: string) {
    this._label.set(label);
  }
}
