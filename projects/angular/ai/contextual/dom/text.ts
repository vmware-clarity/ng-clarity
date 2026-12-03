/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { getAriaReferenceIds } from '@angular/cdk/a11y';
import { isContextHidden } from '@clr/angular/utils';

import { readScope } from './read-scope';
import { closestAcrossShadow, idScope, IdScope, renderedChildNodes } from './shadow';
import { ACTION_SELECTOR } from './tables/selectors';
import { SKIPPED_TAGS } from './tables/tags';
import { isHiddenFromContext, isUnreadable, isVisible } from './visibility';

/** Embeddings and overrides (closed by U+202C) and isolates (closed by U+2069). */
const OPENING_DIRECTION_MARKS = new Set(['\u202a', '\u202b', '\u202d', '\u202e', '\u2066', '\u2067', '\u2068']);

/**
 * Unicode tag characters, which a model reads but a person never sees, and direction overrides, which make text
 * read differently from how it shows.
 */
const INVISIBLE_TEXT = /[\u{e0000}-\u{e007f}\u202d\u202e]/gu;

/**
 * Drops text no one sees, normalizes whitespace and truncates to `maxLength` UTF-16 code units, ending shortened text
 * with an ellipsis.
 * The cut falls between graphemes, so an emoji, a flag or an accented letter is kept whole or left out.
 */
export function truncate(text: string, maxLength: number): string {
  const normalized = text.replace(INVISIBLE_TEXT, '').replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return `${withoutOpenDirections(graphemesWithin(normalized, maxLength - 1))}…`;
}

function graphemesWithin(text: string, maxLength: number): string {
  if (typeof Intl.Segmenter !== 'function') {
    // Without segmentation, at least don't cut a surrogate pair in half.
    return text.slice(0, maxLength).replace(/[\ud800-\udbff]$/, '');
  }
  let end = 0;
  for (const { index, segment } of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)) {
    if (index + segment.length > maxLength) {
      break;
    }
    end = index + segment.length;
  }
  return text.slice(0, end);
}

/** Drops direction marks the cut left without their closing mark, so they cannot reorder what follows the text. */
function withoutOpenDirections(text: string): string {
  const open: number[] = [];
  for (let index = 0; index < text.length; index++) {
    if (OPENING_DIRECTION_MARKS.has(text[index])) {
      open.push(index);
    } else if (text[index] === '\u202c' || text[index] === '\u2069') {
      open.pop();
    }
  }
  return open.length
    ? text
        .split('')
        .filter((_, index) => !open.includes(index))
        .join('')
    : text;
}

/** Whether an element is visually hidden but available to a screen reader (any library's sr-only idiom). */
export function isVisuallyHidden(element: Element): boolean {
  const style = computedStyle(element);
  return !!style && isClipped(element, style);
}

function computedStyle(element: Element): CSSStyleDeclaration | null {
  const styles = readScope()?.styles;
  const cached = styles?.get(element);
  if (cached) {
    return cached;
  }
  const style = element.ownerDocument.defaultView?.getComputedStyle(element);
  if (!style) {
    return null;
  }
  styles?.set(element, style);
  return style;
}

function isExcludedFromName(element: Element, style: CSSStyleDeclaration | null, includeClipped: boolean): boolean {
  if (isContextHidden(element)) {
    return true;
  }
  if (!style) {
    return false;
  }
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
    return true;
  }
  return !includeClipped && isClipped(element, style);
}

function isClipped(element: Element, style: CSSStyleDeclaration): boolean {
  // The sr-only idiom clips with `inset(...)`; other shapes still show what they clip.
  if (style.clipPath?.startsWith('inset(')) {
    return true;
  }
  if (style.clip && style.clip !== 'auto') {
    return true;
  }
  if (style.overflow !== 'hidden') {
    return false;
  }
  const rect = element.getBoundingClientRect();
  return rect.width <= 1 && rect.height <= 1;
}

/**
 * An element's text as read for a name, without hidden content; sr-only text counts only when it is all there is.
 * `withheld` selects descendants whose text is never read, and `withholds` picks more of them.
 */
export function accessibleText(
  element: Element,
  exclude?: Element,
  withheld = '',
  withholds?: (child: Element) => boolean
): string {
  const visible = textFor(element, exclude, false, withheld, withholds);
  return visible.trim() ? visible : textFor(element, exclude, true, withheld, withholds);
}

/** Embedded choice lists name by their chosen value, which is user input, so they add nothing to a name. */
const CHOICE_LIST_SELECTOR = 'select, [role="listbox" i]';

/** Script can nest deeper than the parser's 512; deeper content is dropped rather than overflow the stack. */
export const MAX_NESTING_DEPTH = 512;

function textFor(
  element: Element,
  exclude: Element | undefined,
  includeClipped: boolean,
  withheld: string,
  withholds: ((child: Element) => boolean) | undefined,
  depth = 0,
  embedding = true
): string {
  if (depth >= MAX_NESTING_DEPTH) {
    return '';
  }
  let text = '';
  for (const node of renderedChildNodes(element)) {
    if (node.nodeType === Node.TEXT_NODE) {
      text += node.textContent ?? '';
      continue;
    }
    // A node in a frame is an instance of that window's Element, so `instanceof` would fail.
    if (node.nodeType !== Node.ELEMENT_NODE || node === exclude) {
      continue;
    }
    const child = node as Element;
    // A shadow root's `<style>` is text in the DOM, never on screen.
    if (
      SKIPPED_TAGS.has(child.tagName.toLowerCase()) ||
      isUnreadable(child) ||
      child.matches(CHOICE_LIST_SELECTOR) ||
      (withheld && child.matches(withheld)) ||
      withholds?.(child)
    ) {
      continue;
    }
    // Judged before reading, so a hidden subtree is never walked.
    const style = computedStyle(child);
    if (isExcludedFromName(child, style, includeClipped)) {
      continue;
    }
    const embeds = embedding && !child.matches(ACTION_SELECTOR);
    const inner =
      (embeds ? embeddedName(child, withheld) : null) ??
      textFor(child, exclude, includeClipped, withheld, withholds, depth + 1, embeds);
    if (!inner.trim()) {
      continue;
    }
    // Block-level content reads as separate words.
    text += style && !style.display.startsWith('inline') && style.display !== 'contents' ? ` ${inner} ` : inner;
  }
  return text;
}

/**
 * The name a descendant gives itself (`aria-label`, an image's `alt`), or `null` to read its content.
 * `aria-labelledby` is not followed recursively, as in the ARIA name computation.
 */
function embeddedName(element: Element, withheld: string): string | null {
  const referenced = followingReference ? '' : referencedText(element, 'aria-labelledby', withheld);
  if (referenced) {
    return referenced;
  }
  const label = element.getAttribute('aria-label')?.trim();
  if (label) {
    return label;
  }
  const tagName = element.tagName.toLowerCase();
  const nativeImage = tagName === 'img' || tagName === 'area';
  if (!nativeImage && element.getAttribute('role')?.trim().split(/\s+/)[0] !== 'img') {
    return null;
  }
  return (nativeImage && element.getAttribute('alt')?.trim()) || element.getAttribute('title')?.trim() || '';
}

let followingReference = false;

export function referencedText(
  element: Element,
  attribute: string,
  withheld = '',
  skip: readonly string[] = []
): string {
  const ids = getAriaReferenceIds(element, attribute);
  if (!ids.length) {
    return '';
  }
  const following = followingReference;
  followingReference = true;
  try {
    return textOfReferences(idScope(element), ids, withheld, skip);
  } finally {
    followingReference = following;
  }
}

function textOfReferences(scope: IdScope, ids: string[], withheld: string, skip: readonly string[]): string {
  return (
    ids
      .filter(id => !skip.includes(id))
      .map(id => scope.getElementById(id))
      // Page content can point `aria-describedby` at anything, so hidden or unreadable targets are
      // skipped (ARIA would include them, which would smuggle in text nobody sees).
      .filter(
        (referenced): referenced is HTMLElement =>
          !!referenced &&
          !closestAcrossShadow(referenced, isUnreadable) &&
          !isHiddenFromContext(referenced, withheld) &&
          !isUnrendered(referenced)
      )
      .map(referenced => accessibleText(referenced, undefined, withheld).trim())
      .filter(text => text)
      .join(' ')
  );
}

export function isUnrendered(element: Element, judgeOpacity = true): boolean {
  return !!closestAcrossShadow(element, '[hidden]') || !isVisible(element, judgeOpacity);
}
