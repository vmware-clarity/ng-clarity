/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CLR_CONTEXT_EDITING_HOST_SELECTOR, CLR_CONTEXT_REDACT_ATTRIBUTE } from '@clr/angular/utils';

import { readScope } from './read-scope';
import { isNameFromContents } from './roles';
import { idScope } from './shadow';
import { MESSAGE_ROLES } from './tables/roles';
import { ACTION_SELECTOR } from './tables/selectors';
import { LABELABLE_TAGS } from './tables/tags';
import { accessibleText, isUnrendered, referencedText, truncate } from './text';
import { isHiddenFromContext, isRedactedWithin } from './visibility';

/**
 * The element's accessible name, budgeted: a pragmatic subset of the ARIA name computation.
 * Only roles named from contents use their own text, so a region does not take the page's prose.
 */
export function accessibleName(element: Element, role: string | null, maxTextLength: number, withheld = ''): string {
  const referenced = referencedText(element, 'aria-labelledby', withheld);
  if (referenced) {
    return truncate(referenced, maxTextLength);
  }

  const label = element.getAttribute('aria-label');
  if (label?.trim()) {
    return truncate(label, maxTextLength);
  }

  const native = nativeName(element, withheld);
  if (native?.trim()) {
    return truncate(native, maxTextLength);
  }

  // Content names before `title`, as in HTML-AAM; the walk then reports a differing title as a description.
  if (role && isNameFromContents(role)) {
    const unread = MESSAGE_ROLES.has(role)
      ? withheld
        ? `${withheld}, ${ACTION_SELECTOR}`
        : ACTION_SELECTOR
      : withheld;
    const text = truncate(accessibleText(element, undefined, unread), maxTextLength);
    if (text) {
      return text;
    }
  }

  const title = element.getAttribute('title');
  if (title?.trim()) {
    return truncate(title, maxTextLength);
  }

  if (inputType(element) === 'image') {
    return 'Submit';
  }

  const placeholder = element.getAttribute('aria-placeholder') || element.getAttribute('placeholder');
  if (placeholder?.trim()) {
    return truncate(placeholder, maxTextLength);
  }

  return '';
}

function nativeName(element: Element, withheld: string): string | null {
  const tagName = element.tagName.toLowerCase();

  if (tagName === 'img' || tagName === 'area') {
    return element.getAttribute('alt');
  }
  if (tagName === 'fieldset') {
    return scopedText(element, 'legend', withheld);
  }
  if (tagName === 'table') {
    return scopedText(element, 'caption', withheld);
  }
  if (tagName === 'figure') {
    return scopedText(element, 'figcaption', withheld);
  }
  if (LABELABLE_TAGS.has(tagName)) {
    return labelText(element, withheld) || inputCaption(element);
  }
  return null;
}

function inputType(element: Element): string | null {
  return element.tagName.toLowerCase() === 'input' ? (element as HTMLInputElement).type : null;
}

/** The caption an input button shows; any other input's value is user input, never its name. */
function inputCaption(element: Element): string | null {
  const type = inputType(element);
  const value = element.getAttribute('value');
  switch (type) {
    case 'submit':
      return value ?? 'Submit';
    case 'reset':
      return value ?? 'Reset';
    case 'button':
      return value;
    case 'image':
      return element.getAttribute('alt')?.trim() ? element.getAttribute('alt') : value;
    default:
      return null;
  }
}

function scopedText(element: Element, selector: string, withheld: string): string | null {
  const child = element.querySelector(`:scope > ${selector}`);
  return child && readableNameSource(child, element, withheld) ? accessibleText(child, undefined, withheld) : null;
}

/** Whether a label, legend or caption may name `named`: not when hidden, unreadable, or itself redacted. */
function readableNameSource(source: Element, named: Element, withheld: string): boolean {
  return (
    !isHiddenFromContext(source, withheld) &&
    !source.closest(CLR_CONTEXT_EDITING_HOST_SELECTOR) &&
    // Like the control it names, a transparent label is still read by assistive technology.
    !isUnrendered(source, false) &&
    !source.hasAttribute(CLR_CONTEXT_REDACT_ATTRIBUTE) &&
    !isRedactedWithin(source, named)
  );
}

/** Every label of the control, joined in document order, as HTML-AAM names it. */
function labelText(control: Element, withheld: string): string | null {
  const texts = labelsOf(control)
    .filter(label => readableNameSource(label, control, withheld))
    .map(label => accessibleText(label, control, withheld))
    .filter(text => !!text);
  return texts.length ? texts.join(' ') : null;
}

/** `labels` searches the document on every read, which makes a walk quadratic; the walk maps labels once. */
function labelsOf(control: Element): Element[] {
  if (!('labels' in control) || !(control as HTMLInputElement).labels) {
    const label = control.closest('label');
    return label ? [label] : [];
  }
  const scope = readScope();
  if (!scope) {
    return Array.from((control as HTMLInputElement).labels ?? []);
  }
  const root = idScope(control);
  let labels = scope.labels.get(root);
  if (!labels) {
    labels = new Map();
    for (const label of Array.from(root.querySelectorAll('label'))) {
      const labelled = label.control;
      if (labelled) {
        labels.set(labelled, [...(labels.get(labelled) ?? []), label]);
      }
    }
    scope.labels.set(root, labels);
  }
  return labels.get(control) ?? [];
}
