/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Observable } from 'rxjs';

/**
 * A datagrid filter. The datagrid reads `accepts` and `isActive` again only after `changes` emits.
 */
export interface ClrDatagridFilterInterface<T, S = any> {
  readonly state?: S;

  /**
   * Emits whenever what `accepts` or `isActive` return changes. The datagrid filters the items and updates
   * the column's filter icon only then.
   */
  changes: Observable<any>;

  /** Whether the filter filters anything out. Emit `changes` when this result changes. */
  isActive(): boolean;

  /** Whether the item passes the filter. Emit `changes` when this result changes for any item. */
  accepts(item: T): boolean;

  equals?(other: ClrDatagridFilterInterface<T, any>): boolean;
}
