/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ClrContextSnapshotOptions } from './interfaces/context.interface';

/** Default snapshot options. */
const DEFAULT_OPTIONS: Required<ClrContextSnapshotOptions> = {
  root: '',
  excludeSelectors: [],
  excludeTypes: [],
  depth: Infinity,
  annotatedOnly: false,
};

/** Longest text value in a snapshot; longer text is truncated. */
const MAX_TEXT_LENGTH = 100;

/** The options as the walk reads them: the public ones resolved, and what they imply. */
export interface ResolvedSnapshotOptions extends Required<ClrContextSnapshotOptions> {
  /** `false` when `text` is excluded. */
  includeText: boolean;
  /** `false` when `frame` is excluded. */
  includeFrames: boolean;
  maxTextLength: number;
}

/**
 * One call's options over the application's: a call's root, depth and annotatedOnly replace the application's,
 * and its exclusion lists add to them, so a call can only leave out more.
 */
export function withCallOptions(
  application: ClrContextSnapshotOptions | undefined,
  call: ClrContextSnapshotOptions | undefined
): ClrContextSnapshotOptions {
  const effective: ClrContextSnapshotOptions = { ...application, ...definedOnly(call) };
  if (call?.excludeSelectors) {
    effective.excludeSelectors = union(application?.excludeSelectors, call.excludeSelectors);
  }
  if (call?.excludeTypes) {
    effective.excludeTypes = union(application?.excludeTypes, call.excludeTypes);
  }
  return effective;
}

/** The options over the defaults. */
export function resolveSnapshotOptions(options?: ClrContextSnapshotOptions): ResolvedSnapshotOptions {
  const resolved: Required<ClrContextSnapshotOptions> = { ...DEFAULT_OPTIONS, ...definedOnly(options) };
  return {
    ...resolved,
    includeText: !resolved.excludeTypes.includes('text'),
    includeFrames: !resolved.excludeTypes.includes('frame'),
    maxTextLength: MAX_TEXT_LENGTH,
  };
}

/** `{ root: undefined }` keeps the value underneath instead of erasing it. */
function definedOnly(options: ClrContextSnapshotOptions | undefined): ClrContextSnapshotOptions {
  return Object.fromEntries(Object.entries(options ?? {}).filter(([, value]) => value !== undefined));
}

function union<T>(first: readonly T[] | undefined, second: readonly T[]): T[] {
  return [...new Set([...(first ?? []), ...second])];
}
