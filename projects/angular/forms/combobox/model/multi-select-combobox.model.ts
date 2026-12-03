/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ComboboxModel } from './combobox.model';

export class MultiSelectComboboxModel<T> extends ComboboxModel<T, T[] | null | undefined> {
  override displayField?: string;

  containsItem(item: T): boolean {
    if (this.model === null || this.model === undefined) {
      return false;
    }
    return this.model.some(m => this.identityFn(m) === this.identityFn(item));
  }

  select(item: T): void {
    this.addItem(item);
  }

  unselect(item: T): void {
    this.removeItem(item);
  }

  isEmpty(): boolean {
    return !(this.model && this.model.length > 0);
  }

  pop(): T | undefined {
    let item: T | undefined;
    if (this.model && this.model.length > 0) {
      item = this.model[this.model.length - 1];
      this.removeItem(item);
    }
    return item;
  }

  toString(displayField?: string, index = -1): string {
    let displayString = '';

    if (this.model) {
      // If the model is array, we can use a specific item from it, to retrieve the display value.
      if (index > -1) {
        if (this.model[index]) {
          // If we have a defined display field, we'll use it's value as display value
          if (displayField && (this.model[index] as any)[displayField]) {
            displayString += (this.model[index] as any)[displayField];
          } else {
            // If we don't have a defined display field, we'll use the toString representation of the
            // item as display value.
            displayString += this.model[index].toString();
          }
        }
      } else {
        this.model.forEach((model: T) => {
          // If we have a defined display field, we'll use it's value as display value
          if (displayField && (model as any)[displayField]) {
            displayString += (model as any)[displayField];
          } else {
            // If we don't have a defined display field, we'll use the toString representation of the
            // model as display value.
            displayString += String(model);
          }
          displayString += ' ';
        });
      }
    }

    return displayString.trim();
  }

  // The model is never changed in place: every change is a new array, so consumers get a new value too.
  private addItem(item: T) {
    if (!this.containsItem(item)) {
      this.model = [...(this.model || []), item];
    }
  }

  private removeItem(item: T) {
    if (this.model === null || this.model === undefined) {
      return;
    }

    const index = this.model.findIndex(m => this.identityFn(m) === this.identityFn(item));
    const model = this.model.filter((_, i) => i !== index);

    // we intentionally set the model to null for form validation
    this.model = model.length ? model : null;
  }
}
