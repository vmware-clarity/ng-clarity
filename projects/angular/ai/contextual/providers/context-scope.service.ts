/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { inject, Injectable } from '@angular/core';

import { CLR_CONTEXT_CONFIG } from './provide-context';
import { ClrContextSnapshotOptions } from '../interfaces/context.interface';
import {
  ResolvedSnapshotOptions,
  resolveSnapshotOptions,
  warnIfExclusionsAreNotLists,
  withCallOptions,
} from '../snapshot-options';

/** The scope the application configured; snapshots are read in it, and the mutation engine writes in the same one. */
@Injectable({ providedIn: 'root' })
export class ContextScopeService {
  private readonly scope: ClrContextSnapshotOptions = { ...inject(CLR_CONTEXT_CONFIG, { optional: true })?.scope };

  constructor() {
    warnIfExclusionsAreNotLists(this.scope);
  }

  /** What the application configured. */
  get configured(): ClrContextSnapshotOptions {
    return this.scope;
  }

  /** The configured scope, with a call's `scope` over it. */
  resolve(scope?: ClrContextSnapshotOptions): ResolvedSnapshotOptions {
    return resolveSnapshotOptions(withCallOptions(this.scope, scope));
  }
}
