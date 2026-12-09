/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { truncate } from './dom/text';
import { MAX_TEXT_LENGTH } from './snapshot-options';

/**
 * Keeps strings (cut to {@link MAX_TEXT_LENGTH}), numbers, booleans, `null`, arrays and plain objects; anything else,
 * such as a function, `undefined` or a `Date`, becomes `undefined` and is left out of arrays and objects.
 */
export function jsonSafe(value: unknown): unknown {
  if (typeof value === 'string') {
    return truncate(value, MAX_TEXT_LENGTH);
  }
  if (value === null || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  if (typeof value !== 'object') {
    return undefined;
  }
  if (Array.isArray(value)) {
    return value.map(jsonSafe).filter(item => item !== undefined);
  }
  if (!isPlainObject(value)) {
    return undefined;
  }
  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    const serializable = jsonSafe(entry);
    if (serializable !== undefined) {
      defineOwn(result, key, serializable);
    }
  }
  return result;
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
