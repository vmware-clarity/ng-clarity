/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

/**
 * The context of each view rendered by `*clrDgItems`, `*clrDgTreeItems` and `*clrOptionItems`.
 * It has the same shape as the context of `*ngFor`, so `let i = index`, `let last = last`, etc. work the same.
 */
export class ClrIterableContext<T> {
  constructor(
    public $implicit: T,
    /** The items being rendered. Named like the one of `*ngFor` so that existing templates keep compiling. */
    public ngForOf: T[],
    public index: number,
    public count: number
  ) {}

  get first() {
    return this.index === 0;
  }

  get last() {
    return this.index === this.count - 1;
  }

  get even() {
    return this.index % 2 === 0;
  }

  get odd() {
    return !this.even;
  }
}
