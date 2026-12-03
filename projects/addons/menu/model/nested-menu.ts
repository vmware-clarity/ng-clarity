/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { signal } from '@angular/core';

import { MenuItem, MenuItemType } from './menu-item.token';

/**
 * A MenuItem where multiple menuItems can be nested.
 */
export class NestedMenu extends MenuItem {
  override type = MenuItemType.menu;

  menuItems!: Iterable<MenuItem>;

  readonly #text = signal<string | undefined>(undefined);
  readonly #iconClass = signal<string | undefined>(undefined);

  get text(): string | undefined {
    return this.#text();
  }

  set text(text: string | undefined) {
    this.#text.set(text);
  }

  get iconClass(): string | undefined {
    return this.#iconClass();
  }

  set iconClass(iconClass: string | undefined) {
    this.#iconClass.set(iconClass);
  }
}
