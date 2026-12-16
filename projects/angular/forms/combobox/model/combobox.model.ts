/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { signal } from '@angular/core';

export type ClrComboboxIdentityFunction<T> = (item: T) => any;

export type ClrComboboxResolverFunction<T> = (input: string) => T;

export abstract class ComboboxModel<T, M = T | T[] | null | undefined> {
  displayField?: string;
  // Every write notifies, because the multi-select model changes its array in place.
  private readonly _model = signal<M | undefined>(undefined, { equal: () => false });
  private readonly _identityFn = signal<ClrComboboxIdentityFunction<T>>(item => item);

  get model(): M {
    return this._model() as M;
  }
  set model(model: M) {
    this._model.set(model);
  }

  // A signal, so views that compare items render again when the function changes.
  get identityFn(): ClrComboboxIdentityFunction<T> {
    return this._identityFn();
  }
  set identityFn(identityFn: ClrComboboxIdentityFunction<T>) {
    this._identityFn.set(identityFn);
  }

  abstract containsItem(item: T): boolean;
  abstract select(item: T): void;
  abstract unselect(item: T): void;
  abstract toString(displayField?: string, index?: number): string;
  abstract isEmpty(): boolean;
  abstract pop(): T | null | undefined; // pops the last item
}
