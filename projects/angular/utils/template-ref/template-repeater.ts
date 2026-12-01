/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  EmbeddedViewRef,
  IterableChangeRecord,
  IterableChanges,
  IterableDiffer,
  IterableDiffers,
  TemplateRef,
  TrackByFunction,
  ViewContainerRef,
} from '@angular/core';

import { ClrIterableContext } from './iterable-context';

/**
 * Renders a template once per item in a view container, like `NgForOf` (deprecated since Angular 20),
 * for the structural directives that compute their items themselves and so can't use `@for`.
 *
 * Set `items` (and optionally `trackBy`), then call `render()` from the host directive's `ngDoCheck()`
 * or whenever the items change.
 */
export class TemplateRepeater<T> {
  /** Used to tell items apart. Only read when the first items are rendered, like the one of `*ngFor`. */
  trackBy?: TrackByFunction<T>;

  private _items: ReadonlyArray<T> = [];
  private differ: IterableDiffer<T> | null = null;

  constructor(
    private viewContainer: ViewContainerRef,
    private template: TemplateRef<ClrIterableContext<T>>,
    private differs: IterableDiffers
  ) {}

  get items(): ReadonlyArray<T> {
    return this._items;
  }

  set items(items: ReadonlyArray<T> | null | undefined) {
    this._items = items || [];
  }

  /** The items as typed in the context: a plain array, like the `ngForOf` of `NgForOfContext`. */
  private get contextItems() {
    return this._items as T[];
  }

  /** Updates the views to match the items: creates, removes and moves only the views that changed. */
  render() {
    if (!this.differ) {
      this.differ = this.differs.find(this.items).create(this.trackBy);
    }
    const changes = this.differ.diff(this.items);
    if (changes) {
      this.applyChanges(changes);
    }
  }

  private applyChanges(changes: IterableChanges<T>) {
    const container = this.viewContainer;
    changes.forEachOperation(
      (record: IterableChangeRecord<T>, adjustedPreviousIndex: number | null, currentIndex: number | null) => {
        if (record.previousIndex === null) {
          container.createEmbeddedView(
            this.template,
            new ClrIterableContext<T>(record.item, this.contextItems, -1, -1),
            currentIndex === null ? undefined : currentIndex
          );
        } else if (currentIndex === null) {
          container.remove(adjustedPreviousIndex === null ? undefined : adjustedPreviousIndex);
        } else if (adjustedPreviousIndex !== null) {
          const view = this.viewAt(adjustedPreviousIndex);
          container.move(view, currentIndex);
          view.context.$implicit = record.item;
        }
      }
    );

    for (let i = 0, count = container.length; i < count; i++) {
      const context = this.viewAt(i).context;
      context.index = i;
      context.count = count;
      context.ngForOf = this.contextItems;
    }

    changes.forEachIdentityChange((record: IterableChangeRecord<T>) => {
      if (record.currentIndex !== null) {
        this.viewAt(record.currentIndex).context.$implicit = record.item;
      }
    });
  }

  private viewAt(index: number) {
    return this.viewContainer.get(index) as EmbeddedViewRef<ClrIterableContext<T>>;
  }
}
