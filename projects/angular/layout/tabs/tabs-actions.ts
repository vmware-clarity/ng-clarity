/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, HostBinding, Input, signal } from '@angular/core';

export type ClrTabsActionsPosition = 'left' | 'right';

@Component({
  selector: 'clr-tabs-actions',
  template: `
    <div class="tabs-actions-wrapper">
      <ng-content></ng-content>
    </div>
  `,
  host: {
    '[class.tabs-actions]': 'true',
  },
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrTabsActions {
  // A signal, so that a write from code renders: the host binding belongs to the consumer's view.
  private readonly _position = signal<ClrTabsActionsPosition>('right');

  @Input()
  @HostBinding('attr.position')
  get position(): ClrTabsActionsPosition {
    return this._position();
  }
  set position(position: ClrTabsActionsPosition) {
    this._position.set(position);
  }
}
