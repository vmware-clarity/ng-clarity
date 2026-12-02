/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isDevMode } from '@angular/core';

import { ClrContextSnapshotOptions } from './interfaces/context.interface';

/** Default snapshot options. */
export const CLR_CONTEXT_DEFAULT_OPTIONS: Readonly<Required<ClrContextSnapshotOptions>> = deepFreeze({
  root: 'page',
  excludeSelectors: [],
  excludeTypes: [],
  depth: Infinity,
});

/** Longest text value in a snapshot; longer text is truncated. */
export const MAX_TEXT_LENGTH = 100;

/** The options as the walk reads them: the public ones resolved, and what they imply. */
export interface ResolvedSnapshotOptions extends Required<ClrContextSnapshotOptions> {
  /** `'modal'` when `root` is `'modal'`. */
  focus: 'page' | 'modal';
  /** The selector `root` names, or empty for the page and the modal. */
  rootSelector: string;
  /** `false` when `text` is excluded. */
  includeText: boolean;
  /** `false` when `frame` is excluded. */
  includeFrames: boolean;
  maxTextLength: number;
}

const EXCLUSION_KEYS = ['excludeTypes', 'excludeSelectors'] as const;

function isExclusionKey(key: string): key is (typeof EXCLUSION_KEYS)[number] {
  return (EXCLUSION_KEYS as readonly string[]).includes(key);
}

/** Whether a call's value can replace the application's: the type `resolveSnapshotOptions` would accept. */
function isUsable(key: string, value: unknown): boolean {
  if (isExclusionKey(key)) {
    return Array.isArray(value);
  }
  if (key === 'depth') {
    return typeof value === 'number' && value >= 1;
  }
  if (key === 'root') {
    return typeof value === 'string' && !!value.trim();
  }
  return value !== undefined;
}

function listOrNothing(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : [];
}

function union<T>(first: readonly T[], second: readonly T[]): T[] {
  return [...new Set([...first, ...second])];
}

/** In development, warns that a non-list exclusion (`excludeSelectors: '.secret'`) was ignored. */
function warnIfNotAList(key: string, value: unknown): void {
  if (value !== undefined && !Array.isArray(value) && isDevMode()) {
    console.warn(`Clarity context options: ${key} must be a list, so ${describeValue(value)} was ignored.`);
  }
}

export function warnIfExclusionsAreNotLists(options: ClrContextSnapshotOptions | null | undefined): void {
  for (const key of EXCLUSION_KEYS) {
    warnIfNotAList(key, options?.[key]);
  }
}

/** A warning must not throw on a circular object or a BigInt. */
function describeValue(value: unknown): string {
  if (typeof value === 'string') {
    return JSON.stringify(value);
  }
  if (value === null) {
    return 'null';
  }
  return typeof value === 'object' ? 'an object' : `a ${typeof value}`;
}

/**
 * One call's options over the application's: a call's root and depth replace the application's, and its exclusion
 * lists add to them, so a call can only leave out more. A call value of the wrong type is ignored, keeping the
 * application's value rather than falling back to the default.
 */
export function withCallOptions(
  application: ClrContextSnapshotOptions | null | undefined,
  call: ClrContextSnapshotOptions | undefined
): ClrContextSnapshotOptions {
  const effective: ClrContextSnapshotOptions = { ...application };
  for (const [key, value] of Object.entries(call ?? {})) {
    if (isExclusionKey(key)) {
      warnIfNotAList(key, value);
    }
    if (isUsable(key, value)) {
      (effective as Record<string, unknown>)[key] = value;
    }
  }
  for (const key of EXCLUSION_KEYS) {
    const added = call?.[key];
    if (Array.isArray(added)) {
      (effective as Record<string, unknown>)[key] = union(listOrNothing(application?.[key]), added);
    }
  }
  return effective;
}

/** Most entries in an untrusted caller's category list; the application's own lists are never cut. */
export const MAX_LIST_ENTRIES = 50;

/** The caller's options over the defaults, each held to its type and range or else defaulted. */
export function resolveSnapshotOptions(options?: ClrContextSnapshotOptions): ResolvedSnapshotOptions {
  const resolved: Required<ClrContextSnapshotOptions> = { ...CLR_CONTEXT_DEFAULT_OPTIONS };
  if (typeof options?.depth === 'number' && options.depth >= 1) {
    resolved.depth = Math.floor(options.depth);
  }
  if (Array.isArray(options?.excludeSelectors)) {
    resolved.excludeSelectors = stringList(options.excludeSelectors);
  }
  if (Array.isArray(options?.excludeTypes)) {
    resolved.excludeTypes = stringList(options.excludeTypes);
  }
  if (typeof options?.root === 'string' && options.root.trim()) {
    resolved.root = options.root.trim();
  }
  const isSelector = resolved.root !== 'page' && resolved.root !== 'modal';
  return {
    ...resolved,
    focus: resolved.root === 'modal' ? 'modal' : 'page',
    rootSelector: isSelector ? resolved.root : '',
    includeText: !resolved.excludeTypes.includes('text'),
    includeFrames: !resolved.excludeTypes.includes('frame'),
    maxTextLength: MAX_TEXT_LENGTH,
  };
}

/** Options asked by one party capped by another's ceiling: the shallower depth wins and exclusions add up. */
export function capSnapshotOptions(
  requested: ClrContextSnapshotOptions | undefined,
  ceiling: ClrContextSnapshotOptions | undefined
): ClrContextSnapshotOptions {
  const capped: ClrContextSnapshotOptions = { ...requested };
  if (!ceiling) {
    return capped;
  }
  if (typeof ceiling.depth === 'number' && Number.isFinite(ceiling.depth)) {
    const asked = capped.depth;
    capped.depth = typeof asked === 'number' && asked >= 1 ? Math.min(asked, ceiling.depth) : ceiling.depth;
  }
  for (const key of EXCLUSION_KEYS) {
    const limit = ceiling[key];
    if (Array.isArray(limit) && limit.length) {
      (capped as Record<string, unknown>)[key] = union(stringList(limit), stringList(listOrNothing(capped[key])));
    }
  }
  // The ceiling's scope wins, unless it is the whole page.
  if (ceiling.root && ceiling.root !== 'page') {
    capped.root = ceiling.root;
  }
  return capped;
}

function stringList(value: readonly unknown[]): string[] {
  return value
    .filter((entry): entry is string => typeof entry === 'string')
    .map(entry => entry.trim())
    .filter(entry => entry.length > 0);
}

/** The exported option constants feed the untrusted allow-list, so they must not be mutable. */
function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const entry of Object.values(value as Record<string, unknown>)) {
      deepFreeze(entry);
    }
  }
  return value;
}
