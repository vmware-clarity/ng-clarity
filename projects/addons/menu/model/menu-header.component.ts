/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, forwardRef, Input, signal } from '@angular/core';

import { MenuItem, MenuItemType } from './menu-item.token';

@Component({
  selector: 'appfx-menu-header',
  standalone: false,
  template: '',
  providers: [
    {
      provide: MenuItem,
      useExisting: forwardRef(() => MenuHeaderComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuHeaderComponent extends MenuItem {
  override type = MenuItemType.header;

  // The menu renders this item, so the inputs are signals: a change renders also when it is written from code.
  // Both are undefined until bound; the `string` type is kept from the plain fields they replace.
  readonly #iconClass = signal<string>(undefined as unknown as string);
  readonly #text = signal<string>(undefined as unknown as string);

  @Input()
  get iconClass(): string {
    return this.#iconClass();
  }

  set iconClass(iconClass: string) {
    this.#iconClass.set(iconClass);
  }

  @Input()
  get text(): string {
    return this.#text();
  }

  set text(text: string) {
    this.#text.set(text);
  }
}
