/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isDevMode } from '@angular/core';

import { truncate } from './text';
import { ClrComponentContext, ClrPublishedContext } from '../interfaces/context.interface';
import { defineOwn, jsonSafe, STATE_DEPTH } from '../json-safe';
import type { ResolvedSnapshotOptions } from '../snapshot-options';

/** Reads what `[clrContext]` or `publish()` says about an element, when a snapshot is taken. */
export type ClrAnnotationReader = () => Partial<ClrPublishedContext> | null;

/** The annotations of a page, by element; `ClrContextService` keeps them. */
export type ClrAnnotations = ReadonlyMap<Element, ClrAnnotationReader>;

/** What the reader says: its label, type and state, or `null` when it says nothing or throws. */
export function readAnnotation(read: ClrAnnotationReader | undefined): Partial<ClrPublishedContext> | null {
  if (!read) {
    return null;
  }
  let context: Partial<ClrPublishedContext> | null | undefined;
  try {
    context = read();
  } catch {
    return null;
  }
  return context && typeof context === 'object' && saysSomething(context) ? context : null;
}

function saysSomething({ label, type, state }: Partial<ClrPublishedContext>): boolean {
  return !!label || !!type || (!!state && typeof state === 'object' && Object.keys(state).length > 0);
}

/** Merges the element's annotation over the DOM-extracted context; annotated values win. */
export function mergeElementContext(
  base: ClrComponentContext,
  element: Element,
  options: ResolvedSnapshotOptions,
  annotation: Partial<ClrPublishedContext> | null
): ClrComponentContext {
  if (!annotation) {
    return base;
  }
  let own: Partial<ClrComponentContext>;
  try {
    own = publishedParts(annotation, options, PUBLISHED_DEPTH);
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

const PUBLISHED_DEPTH = 4;

/**
 * A node as application code published it, reduced to plain, budgeted, serialisable data.
 * A snapshot is data other code serialises and sends, so anything else is dropped.
 */
function publishedNode(
  value: unknown,
  options: ResolvedSnapshotOptions,
  depth = PUBLISHED_DEPTH
): ClrComponentContext | null {
  let parts: Partial<ClrComponentContext>;
  try {
    parts = publishedParts(value, options, depth);
  } catch {
    return null;
  }
  if (!parts.type) {
    return null;
  }
  const node: ClrComponentContext = { type: parts.type };
  if (parts.element) {
    node.element = parts.element;
  }
  if (parts.label !== undefined) {
    node.label = parts.label;
  }
  if (parts.state && Object.keys(parts.state).length) {
    node.state = parts.state;
  }
  if (parts.children) {
    node.children = parts.children;
  }
  return node;
}

function publishedParts(value: unknown, options: ResolvedSnapshotOptions, depth: number): Partial<ClrComponentContext> {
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
    parts.label = truncate(source['label'], options.maxTextLength);
  }
  const state = source['state'];
  if (state && typeof state === 'object' && !Array.isArray(state)) {
    for (const [key, entry] of Object.entries(state)) {
      const safe = jsonSafe(entry, STATE_DEPTH, true, options);
      if (safe !== undefined) {
        defineOwn(ownState, key, safe);
      }
    }
  }
  if (depth > 0 && Array.isArray(source['children'])) {
    parts.children = source['children']
      .map(child => publishedNode(child, options, depth - 1))
      .filter((child): child is ClrComponentContext => child !== null);
  }
  return parts;
}
