/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

/**
 * State keys are the ARIA or HTML attribute names without `aria-`, so a model can map them back without a table.
 * Flags are reported only when on: `aria-disabled="false"` says nothing.
 */
export const FLAG_ATTRIBUTES: readonly string[] = [
  'disabled',
  'readonly',
  'required',
  'modal',
  'multiselectable',
  'busy',
];

/** `false` is as meaningful as `true` here: a collapsed panel is real information. */
export const TRISTATE_ATTRIBUTES: readonly string[] = ['expanded', 'selected', 'checked', 'pressed'];

interface EnumAttribute {
  attribute: string;
  key: string;
  values: string[];
  other: string | null;
}

/** Values ARIA does not define are read as ARIA says: as `other` (`'true'`), or as absent when `other` is `null`. */
export const ENUM_ATTRIBUTES: readonly EnumAttribute[] = [
  { attribute: 'aria-sort', key: 'sort', values: ['ascending', 'descending', 'other'], other: null },
  {
    attribute: 'aria-current',
    key: 'current',
    values: ['page', 'step', 'location', 'date', 'time', 'true'],
    other: 'true',
  },
  { attribute: 'aria-live', key: 'live', values: ['polite', 'assertive'], other: null },
  {
    attribute: 'aria-haspopup',
    key: 'haspopup',
    values: ['true', 'menu', 'listbox', 'tree', 'grid', 'dialog'],
    other: 'true',
  },
  { attribute: 'aria-invalid', key: 'invalid', values: ['grammar', 'spelling'], other: 'true' },
  {
    attribute: 'aria-orientation',
    key: 'orientation',
    values: ['horizontal', 'vertical'],
    other: null,
  },
];

/** Numeric ARIA properties, reported under their names without `aria-`. */
export const NUMBER_ATTRIBUTES: readonly string[] = ['level', 'posinset', 'setsize'];

/** ARIA properties holding author text, reported under their names without `aria-`. */
export const TEXT_ATTRIBUTES: readonly string[] = ['roledescription', 'keyshortcuts'];

export const REDACTED_INPUT_TYPES: ReadonlySet<string> = new Set(['password', 'file']);

/** `autocomplete` tokens for credentials and payment details, which are never reported. */
export const REDACTED_AUTOCOMPLETE_TOKENS: ReadonlySet<string> = new Set([
  'current-password',
  'new-password',
  'one-time-code',
  'cc-number',
  'cc-exp',
  'cc-exp-month',
  'cc-exp-year',
  'cc-csc',
  'cc-name',
  'cc-given-name',
  'cc-additional-name',
  'cc-family-name',
  'cc-type',
]);

export const VALUELESS_INPUT_TYPES: ReadonlySet<string> = new Set(['button', 'submit', 'reset', 'image', 'hidden']);

/** State keys holding what the user entered or chose; withheld together. */
export const VALUE_STATE_KEYS: readonly string[] = ['value', 'selected', 'checked', 'pressed'];

/**
 * The state a redacted node keeps: what the control is and how it can be used, never what it holds or says. Values,
 * addresses (a path can carry the account number the region withholds), descriptions and error messages are dropped.
 */
export const REDACTED_STATE_KEYS: ReadonlySet<string> = new Set([
  ...FLAG_ATTRIBUTES,
  ...ENUM_ATTRIBUTES.map(({ key }) => key),
  ...NUMBER_ATTRIBUTES,
  'expanded',
  'open',
  'min',
  'max',
  'step',
  'pattern',
  'maxlength',
  'focused',
  'loading',
  'crossOrigin',
  'redacted',
]);
