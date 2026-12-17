/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, EventEmitter, Input, linkedSignal, Output, signal } from '@angular/core';
import { ClrCommonStringsService } from '@clr/angular/utils';

import { MAX_DISPLAY_ITEMS } from './breadcrumbs.constants';
import { BreadcrumbItem } from './model/breadcrumbs.model';

@Component({
  selector: 'clr-breadcrumbs',
  templateUrl: './breadcrumbs.html',
  styleUrls: ['./_breadcrumbs.clarity.scss'],
  host: {
    class: 'clr-breadcrumb',
    '[attr.aria-label]': 'commonStrings.keys.breadcrumbsLabel',
    '[attr.role]': '"navigation"',
  },
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrBreadcrumbs {
  @Output() clrBreadcrumbItemClick: EventEmitter<BreadcrumbItem> = new EventEmitter<BreadcrumbItem>();
  protected max: number = MAX_DISPLAY_ITEMS;

  // Signals, so that writes from code (e.g. through a ViewChild) also render under OnPush.
  // A new `items` array collapses the trail again, so a longer trail after navigation shows the ellipsis.
  private readonly _items = signal<BreadcrumbItem[]>([]);
  private readonly expanded = linkedSignal({ source: this._items, computation: () => false });

  constructor(protected commonStrings: ClrCommonStringsService) {}

  /**
   * Assign a new array to update the trail. Changes made in place (`push`, `splice`) are not rendered.
   */
  @Input()
  get items(): BreadcrumbItem[] {
    return this._items();
  }
  set items(value: BreadcrumbItem[]) {
    this._items.set(value);
  }

  get isExpanded(): boolean {
    return this.expanded();
  }
  set isExpanded(value: boolean) {
    this.expanded.set(value);
  }

  protected expand() {
    this.isExpanded = true;
  }

  protected handleItemClick(breadcrumb: BreadcrumbItem) {
    this.clrBreadcrumbItemClick.emit(breadcrumb);
  }
}
