/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { getAriaReferenceIds } from '@angular/cdk/a11y';

import {
  ENUM_ATTRIBUTES,
  FLAG_ATTRIBUTES,
  NUMBER_ATTRIBUTES,
  REDACTED_AUTOCOMPLETE_TOKENS,
  REDACTED_INPUT_TYPES,
  REDACTED_STATE_KEYS,
  TEXT_ATTRIBUTES,
  TRISTATE_ATTRIBUTES,
  VALUE_STATE_KEYS,
  VALUELESS_INPUT_TYPES,
} from './tables/aria';
import { CONTENT_ROLES } from './tables/roles';
import { accessibleText, referencedText, truncate, withoutQueryAndFragment } from './text';
import { isHiddenFromContext, isRedactedWithin } from './visibility';
import { ClrComponentContext } from '../interfaces/context.interface';
import { MAX_TEXT_LENGTH } from '../snapshot-options';
import { mapTree } from '../tree';

export function ariaEnumValue(element: Element, attribute: string): string | null {
  const definition = ENUM_ATTRIBUTES.find(candidate => candidate.attribute === attribute);
  const raw = element.getAttribute(attribute)?.trim().toLowerCase();
  // `false` is the default of every attribute whose unknown values count as `true`.
  if (!definition || !raw || raw === 'false') {
    return null;
  }
  return definition.values.includes(raw) ? raw : definition.other;
}

/** The element's ARIA and native state as a flat, JSON-safe object. */
export function ariaState(
  element: Element,
  insideRedactedRegion: boolean,
  excludeSelector = ''
): Record<string, unknown> {
  const state: Record<string, unknown> = {};

  for (const key of TRISTATE_ATTRIBUTES) {
    const raw = element.getAttribute(`aria-${key}`);
    if (raw === 'true' || raw === 'false') {
      state[key] = raw === 'true';
    } else if (raw === 'mixed') {
      state[key] = 'mixed';
    }
  }

  for (const key of FLAG_ATTRIBUTES) {
    if (element.getAttribute(`aria-${key}`) === 'true') {
      state[key] = true;
    }
  }

  for (const { attribute, key } of ENUM_ATTRIBUTES) {
    const value = ariaEnumValue(element, attribute);
    if (value !== null) {
      // `aria-invalid` keeps its `grammar` and `spelling` tokens; any other invalid value is `true`.
      state[key] = key === 'invalid' && value === 'true' ? true : value;
    }
  }

  for (const attribute of NUMBER_ATTRIBUTES) {
    const value = numberAttribute(element, `aria-${attribute}`);
    if (value !== undefined) {
      state[attribute] = value;
    }
  }

  for (const attribute of TEXT_ATTRIBUTES) {
    const value = element.getAttribute(`aria-${attribute}`)?.trim();
    if (value) {
      state[attribute] = truncate(value, MAX_TEXT_LENGTH);
    }
  }

  // Messages wired by `aria-describedby` are read there, so they do not show up as stray nodes;
  // `aria-errormessage` becomes `error` and only while the field is invalid.
  const errorIds = state.invalid ? getAriaReferenceIds(element, 'aria-errormessage') : [];
  // As in AccName, `aria-describedby` comes before `aria-description`; the walk falls back to `title` after both.
  const description = truncate(
    referencedText(element, 'aria-describedby', excludeSelector, errorIds) ||
      element.getAttribute('aria-description')?.trim() ||
      '',
    MAX_TEXT_LENGTH
  );
  if (description) {
    state.description = description;
  }
  const error = errorIds.length
    ? truncate(referencedText(element, 'aria-errormessage', excludeSelector), MAX_TEXT_LENGTH)
    : '';
  if (error) {
    state.error = error;
  }

  assignNativeState(element, state);
  assignValueState(element, state, insideRedactedRegion, excludeSelector);

  return state;
}

function assignNativeState(element: Element, state: Record<string, unknown>): void {
  const tagName = element.tagName.toLowerCase();

  if ((tagName === 'details' || tagName === 'dialog') && element.hasAttribute('open')) {
    state.open = true;
  }
  // `:disabled` also covers a control inside a disabled fieldset, which the property does not.
  if ('disabled' in element && ((element as HTMLInputElement).disabled || element.matches(':disabled'))) {
    state.disabled = true;
  }
  if ('required' in element && (element as HTMLInputElement).required) {
    state.required = true;
  }

  for (const attribute of ['min', 'max', 'step'] as const) {
    const value = numberAttribute(element, attribute);
    if (value !== undefined) {
      state[attribute] = value;
    }
  }
  const pattern = element.getAttribute('pattern');
  if (pattern) {
    state.pattern = truncate(pattern, MAX_TEXT_LENGTH);
  }
  const maxLength = numberAttribute(element, 'maxlength');
  if (maxLength !== undefined) {
    state.maxlength = maxLength;
  }

  const href = withoutQueryAndFragment(element.getAttribute('href') ?? '');
  if (href) {
    state.href = truncate(href, MAX_TEXT_LENGTH);
  }
}

/** Native checked state uses `checked`, like `aria-checked`, and is withheld with the other values. */
function assignValueState(
  element: Element,
  state: Record<string, unknown>,
  insideRedactedRegion: boolean,
  excludeSelector: string
): void {
  // Reported as withheld so an agent can tell a hidden field from an empty one.
  if (isRedacted(element, insideRedactedRegion)) {
    state.redacted = true;
    return;
  }

  const valueText = element.getAttribute('aria-valuetext')?.trim();
  if (valueText) {
    state.value = truncate(valueText, MAX_TEXT_LENGTH);
    return;
  }
  const ariaValue = numberAttribute(element, 'aria-valuenow');
  if (ariaValue !== undefined) {
    state.value = ariaValue;
    return;
  }

  const tagName = element.tagName.toLowerCase();
  if (tagName === 'progress' || tagName === 'meter') {
    if (tagName === 'meter' || element.hasAttribute('value')) {
      state.value = (element as HTMLProgressElement | HTMLMeterElement).value;
    }
    return;
  }
  if (tagName === 'input') {
    const input = element as HTMLInputElement;
    const type = input.type;
    if (type === 'checkbox' || type === 'radio') {
      state.checked = type === 'checkbox' && input.indeterminate ? 'mixed' : input.checked;
      return;
    }
    if (type === 'number' || type === 'range') {
      state.value = Number.isNaN(input.valueAsNumber) ? null : input.valueAsNumber;
    } else if (!VALUELESS_INPUT_TYPES.has(type)) {
      state.value = truncate(input.value, MAX_TEXT_LENGTH);
    }
    return;
  }
  if (tagName === 'textarea') {
    state.value = truncate((element as HTMLTextAreaElement).value, MAX_TEXT_LENGTH);
    return;
  }
  if (isContentEditable(element)) {
    state.value = truncate(accessibleText(element, undefined, excludeSelector), MAX_TEXT_LENGTH);
    return;
  }
  if (tagName === 'select') {
    // An option's `value` may be an internal key (`[ngValue]` renders "3: Object"), so its text is used.
    const chosen = Array.from((element as HTMLSelectElement).selectedOptions)
      .filter(option => !isHiddenFromContext(option, excludeSelector) && !isRedactedWithin(option, element))
      .map(option => truncate(option.label, MAX_TEXT_LENGTH));
    if ((element as HTMLSelectElement).multiple) {
      state.value = chosen;
    } else if (chosen.length) {
      state.value = chosen[0];
    }
  }
}

/** Whether this control's value must be withheld, whatever the caller asked for. */
export function isRedacted(element: Element, insideRedactedRegion: boolean): boolean {
  // ClrPassword switches `type` to `text` while the user shows the password.
  if (insideRedactedRegion || element.hasAttribute('clrpassword')) {
    return true;
  }
  const type = element.getAttribute('type')?.toLowerCase();
  if (type && REDACTED_INPUT_TYPES.has(type)) {
    return true;
  }
  const autocomplete = element.getAttribute('autocomplete')?.toLowerCase().trim();
  if (!autocomplete) {
    return false;
  }
  return autocomplete.split(/\s+/).some(token => REDACTED_AUTOCOMPLETE_TOKENS.has(token));
}

function numberAttribute(element: Element, attribute: string): number | undefined {
  const raw = element.getAttribute(attribute);
  if (raw === null || raw.trim() === '') {
    return undefined;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
}

const OUTPUT_VALUE_ROLES = new Set(['progressbar', 'meter']);

export function isContentEditable(element: Element): boolean {
  const editable = element.getAttribute('contenteditable');
  return editable !== null && editable.trim().toLowerCase() !== 'false';
}

const OUTPUT_WITHHELD_KEYS = VALUE_STATE_KEYS.filter(key => key !== 'value');

/** Removes every value key from the node and its descendants; see {@link withoutStateKeys}. */
export function withoutValues(node: ClrComponentContext): ClrComponentContext {
  return withoutStateKeys(node, ({ type }) => (OUTPUT_VALUE_ROLES.has(type) ? OUTPUT_WITHHELD_KEYS : VALUE_STATE_KEYS));
}

/** Removes the keys `keysFor` names, recursively. */
function withoutStateKeys(
  node: ClrComponentContext,
  keysFor: (node: ClrComponentContext) => readonly string[]
): ClrComponentContext {
  return mapTree([node], each => withoutOwnStateKeys(each, keysFor(each)))[0];
}

function withoutOwnStateKeys(node: ClrComponentContext, keys: readonly string[]): ClrComponentContext {
  let result = node;
  const state = node.state;
  if (state && keys.some(key => key in state)) {
    const kept: Record<string, unknown> = { ...state };
    for (const key of keys) {
      delete kept[key];
    }
    result = { ...result };
    if (Object.keys(kept).length) {
      result.state = kept;
    } else {
      delete result.state;
    }
  }
  return result;
}

/**
 * Keeps only the state in {@link REDACTED_STATE_KEYS} (and the reading of a progress bar or meter), drops content
 * labels, and marks the node `redacted: true`; descendants are reduced the same way.
 */
export function redactNode(node: ClrComponentContext): ClrComponentContext {
  const reduced = withoutContentLabels(mapTree([node], withRedactedState)[0]);
  return { ...reduced, state: { ...reduced.state, redacted: true } };
}

function withRedactedState(node: ClrComponentContext): ClrComponentContext {
  const withheld = Object.keys(node.state ?? {}).filter(
    key => !REDACTED_STATE_KEYS.has(key) && !(key === 'value' && OUTPUT_VALUE_ROLES.has(node.type))
  );
  return withoutOwnStateKeys(node, withheld);
}

function withoutContentLabels(node: ClrComponentContext): ClrComponentContext {
  return mapTree([node], withoutOwnContentLabel)[0];
}

function withoutOwnContentLabel(node: ClrComponentContext): ClrComponentContext {
  if (!CONTENT_ROLES.has(node.type)) {
    return node;
  }
  const result: ClrComponentContext = { ...node };
  delete result.label;
  return result;
}
