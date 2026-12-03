/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, EventEmitter, forwardRef, Input, Output, signal } from '@angular/core';

import { MenuItem, MenuItemType } from './menu-item.token';

@Component({
  selector: 'appfx-menu-action',
  standalone: false,
  template: '',
  providers: [
    {
      provide: MenuItem,
      useExisting: forwardRef(() => MenuActionComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuActionComponent extends MenuItem {
  override type = MenuItemType.action;

  @Output() handle: EventEmitter<void> = new EventEmitter<void>(true);

  // The menu renders this item, so the inputs are signals: a change renders also when it is written from code.
  readonly #iconClass = signal<string | undefined>(undefined);
  readonly #text = signal<string | undefined>(undefined);
  readonly #shortcut = signal<string | undefined>(undefined);
  readonly #enabled = signal<boolean | undefined>(true);

  @Input()
  get iconClass(): string | undefined {
    return this.#iconClass();
  }

  set iconClass(iconClass: string | undefined) {
    this.#iconClass.set(iconClass);
  }

  @Input()
  get text(): string | undefined {
    return this.#text();
  }

  set text(text: string | undefined) {
    this.#text.set(text);
  }

  @Input()
  get shortcut(): string | undefined {
    return this.#shortcut();
  }

  set shortcut(shortcut: string | undefined) {
    this.#shortcut.set(shortcut);
  }

  @Input()
  get enabled(): boolean | undefined {
    return this.#enabled();
  }

  set enabled(enabled: boolean | undefined) {
    this.#enabled.set(enabled);
  }
}
