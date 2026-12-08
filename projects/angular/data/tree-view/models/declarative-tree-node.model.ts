/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { computed, signal, untracked } from '@angular/core';

import { TreeNodeModel } from './tree-node.model';

/*
 * A declarative model is built by traversing the Angular component tree.
 * Declarative = Tree node components dictate the model
 */
export class DeclarativeTreeNodeModel<T> extends TreeNodeModel<T> {
  // Override for a more precise type
  parent: DeclarativeTreeNodeModel<T> | null;

  // Adding and removing a child changes this array in place, so that adding or removing n siblings is not O(n^2).
  // `children` returns a copy, made again only when it is read after a change: an OnPush input or a `computed` that
  // receives it sees a new array, as with any immutable value.
  private readonly _children = signal<DeclarativeTreeNodeModel<T>[]>([], { equal: () => false });
  private readonly childrenCopy = computed(() => this._children()?.slice());

  constructor(parent: DeclarativeTreeNodeModel<T> | null) {
    super();
    this.parent = parent;
    if (parent) {
      parent._addChild(this);
    }
  }

  get children(): DeclarativeTreeNodeModel<T>[] {
    return this.childrenCopy();
  }
  set children(value: DeclarativeTreeNodeModel<T>[]) {
    this._children.set(value);
  }

  override destroy() {
    if (this.parent) {
      this.parent._removeChild(this);
    }
    super.destroy();
  }

  _addChild(child: DeclarativeTreeNodeModel<T>) {
    this._children.update(children => {
      children.push(child);
      return children;
    });
  }

  _removeChild(child: DeclarativeTreeNodeModel<T>) {
    const children = untracked(this._children);
    const index = children.indexOf(child);
    if (index > -1) {
      children.splice(index, 1);
      this._children.set(children);
    }
  }
}
