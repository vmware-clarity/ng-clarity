/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Injectable } from '@angular/core';

import { ClrContextSnapshotOptions } from '../interfaces/context.interface';
import { ResolvedSnapshotOptions, resolveSnapshotOptions, withCallOptions } from '../snapshot-options';

/** The scope the application configured; snapshots are read in it, and the mutation engine writes in the same one. */
@Injectable({ providedIn: 'root' })
export class ContextScopeService {
  private scope: ClrContextSnapshotOptions = {};

  /** What the application configured. */
  get configured(): ClrContextSnapshotOptions {
    return this.scope;
  }

  set(scope: ClrContextSnapshotOptions | undefined): void {
    this.scope = { ...scope };
  }

  /** The configured scope, with a call's `scope` over it. */
  resolve(scope?: ClrContextSnapshotOptions): ResolvedSnapshotOptions {
    return resolveSnapshotOptions(withCallOptions(this.scope, scope));
  }
}
