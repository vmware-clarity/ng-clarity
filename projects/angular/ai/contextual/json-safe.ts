/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { truncate } from './dom/text';

export const STATE_DEPTH = 3;

/** The text length applied while reducing a value. */
export interface JsonSafeLimits {
  maxTextLength: number;
}

/**
 * Reduces a value to its JSON-serializable subset, at most `depth` levels deep, with strings and arrays
 * strings cut to `limits` when given. Empty arrays and objects are dropped unless `keepEmpty` is set.
 */
export function jsonSafe(value: unknown, depth: number, keepEmpty = false, limits?: JsonSafeLimits): unknown {
  if (typeof value === 'string') {
    return limits ? truncate(value, limits.maxTextLength) : value;
  }
  if (value === null || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  if (depth <= 0 || typeof value !== 'object') {
    return undefined;
  }
  if (Array.isArray(value)) {
    const items = value
      .map(item => jsonSafe(item, depth - 1, keepEmpty, limits))
      .filter(item => item !== undefined);
    return items.length || keepEmpty ? items : undefined;
  }
  if (!isPlainObject(value)) {
    return undefined;
  }
  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    const serializable = jsonSafe(entry, depth - 1, keepEmpty, limits);
    if (serializable !== undefined) {
      defineOwn(result, key, serializable);
    }
  }
  return Object.keys(result).length || keepEmpty ? result : undefined;
}

/** An object literal, `Object.create(null)` or one from another window (a frame); not a class instance. */
function isPlainObject(value: object): boolean {
  const prototype = Object.getPrototypeOf(value);
  return prototype === null || Object.getPrototypeOf(prototype) === null;
}

/** Defined rather than assigned: an own `__proto__` key from `JSON.parse` would otherwise set the prototype. */
export function defineOwn(target: object, key: string, value: unknown): void {
  Object.defineProperty(target, key, { value, enumerable: true, writable: true, configurable: true });
}
