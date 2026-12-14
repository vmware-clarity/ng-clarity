/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isDevMode } from '@angular/core';

import { truncate } from './text';
import { ClrComponentContext } from '../interfaces/context.interface';
import { defineOwn, jsonSafe } from '../json-safe';
import { MAX_TEXT_LENGTH } from '../snapshot-options';

/** Reads what `[clrContext]` or `publish()` says about an element, when a snapshot is taken. */
export type ClrAnnotationReader = () => Partial<ClrComponentContext> | null;

/** The annotations of a page, by element; `ClrContextService` keeps them. */
export type ClrAnnotations = ReadonlyMap<Element, ClrAnnotationReader>;

/** What the reader says, or `null` when it returns nothing or throws. */
export function readAnnotation(read: ClrAnnotationReader | undefined): Partial<ClrComponentContext> | null {
  if (!read) {
    return null;
  }
  let context: Partial<ClrComponentContext> | null | undefined;
  try {
    context = read();
  } catch {
    return null;
  }
  return context ?? null;
}

/** Merges the element's annotation over the DOM-extracted context; annotated values win. */
export function mergeElementContext(
  base: ClrComponentContext,
  element: Element,
  annotation: Partial<ClrComponentContext> | null
): ClrComponentContext {
  if (!annotation) {
    return base;
  }
  let own: Partial<ClrComponentContext>;
  try {
    own = publishedParts(annotation);
  } catch (error) {
    if (isDevMode()) {
      console.warn(
        `The context of <${element.tagName.toLowerCase()}> could not be read and was left out of the snapshot.`,
        error
      );
    }
    return base;
  }
  const merged: ClrComponentContext = { ...base, state: { ...base.state, ...own.state } };
  if (own.type) {
    merged.type = own.type;
  }
  if (own.element) {
    merged.element = own.element;
  }
  if (own.label !== undefined) {
    merged.label = own.label;
  }
  if (own.children) {
    merged.children = own.children;
  }
  return merged;
}

/** A node as application code published it, reduced to the JSON a snapshot carries; the walk prunes what is empty. */
function publishedParts(value: unknown): Partial<ClrComponentContext> {
  if (!value || typeof value !== 'object') {
    return {};
  }
  const source = value as Record<string, unknown>;
  const ownState: Record<string, unknown> = {};
  const parts: Partial<ClrComponentContext> = { state: ownState };
  if (typeof source['type'] === 'string' && source['type']) {
    parts.type = source['type'];
  }
  if (typeof source['element'] === 'string' && source['element']) {
    parts.element = source['element'];
  }
  if (typeof source['label'] === 'string') {
    parts.label = truncate(source['label'], MAX_TEXT_LENGTH);
  }
  const state = source['state'];
  if (state && typeof state === 'object' && !Array.isArray(state)) {
    for (const [key, entry] of Object.entries(state)) {
      const safe = jsonSafe(entry);
      if (safe !== undefined) {
        defineOwn(ownState, key, safe);
      }
    }
  }
  if (Array.isArray(source['children'])) {
    parts.children = source['children'].map(child => publishedParts(child) as ClrComponentContext);
  }
  return parts;
}
