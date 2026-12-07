/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectorRef, getDebugNode } from '@angular/core';
import { NgControl, ValidationErrors } from '@angular/forms';
import {
  ClrElementMutation,
  ClrElementMutator,
  isContextWithheld,
  normalizeContextText,
  usableSelectors,
} from '@clr/angular/utils';

import { ContextRefTarget } from './context-ref-registry.service';
import { ClrElementMutationResult, ClrMutationRefusal } from './mutation.interface';
import { writeObstacle } from './writability';
import { attempt } from '../attempt';
import { accessibleName } from '../dom/accessible-name';
import { readClrElementContext } from '../dom/element-context';
import { readElementMutator } from '../dom/element-mutator';
import { resolveRole } from '../dom/roles';
import { isRedactedWithin } from '../dom/visibility';
import { jsonSafe, STATE_DEPTH } from '../json-safe';
import { MAX_TEXT_LENGTH, ResolvedSnapshotOptions, resolveSnapshotOptions } from '../snapshot-options';

const MAX_LABEL_LENGTH = MAX_TEXT_LENGTH;
const NATIVE_CONTROLS: ReadonlySet<string> = new Set(['input', 'select', 'textarea']);

/**
 * How a control takes a value: written by the component (`custom`), chosen by an option's or a radio's label,
 * or set on the form control as it is (`checkbox`, `number`, `text`).
 */
type ControlKind = 'custom' | 'select' | 'radiogroup' | 'radio' | 'choice' | 'checkbox' | 'number' | 'text';

export interface WriteTarget {
  element: Element;
  /** The element with the role: what the user sees and what is checked for obstacles. */
  control: Element;
  label: string;
  type: string;
  kind: ControlKind;
  ngControl: NgControl | null;
  mutator: ClrElementMutator | null;
  options?: ResolvedSnapshotOptions;
}

export type TargetResolution = { target: WriteTarget } | { refused: ClrMutationRefusal; detail: string };

/** What the form control is given, or why not. */
export type Coerced = { value: unknown; refused?: never } | { refused: string; value?: never };

/** A `setValue` result without the operation and ref it names. */
export type WriteOutcome = DistributiveOmit<ClrElementMutationResult, 'operation' | 'ref'>;

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

const UNBOUND_DETAIL =
  'The control has no Angular form binding (formControlName, formControl or ngModel), which is required.';

const KEPT_CHOICE_DETAIL = 'The current choice is kept from agents, and cannot be changed by one.';

const STRUCTURED_VALUE_DETAIL =
  'The control holds an object or a list, which the value its role suggests would replace.';

const CHOICE_VALUE_DETAIL =
  'The group holds something other than one of its radios’ labels, so choosing one by its label would store the wrong thing.';

const OBSTACLE_DETAILS = {
  hidden: 'The control is not currently shown to the user, or sits behind an open modal dialog.',
  redacted: 'The control is in a region the application keeps from agents.',
  disabled: 'The control is disabled.',
  readOnly: 'The control is read-only.',
} as const;

/** The node's whole name as the page gives it now, to tell whether it changed since a snapshot. */
export function nameOf(elements: Element[]): string {
  return labelOf(elements, '', Infinity);
}

/** The outermost bound element is written to; the innermost is what the user sees. */
export function resolveWriteTarget(ref: ContextRefTarget, options?: ResolvedSnapshotOptions): TargetResolution {
  const { elements, type } = ref;
  const control = elements[elements.length - 1];
  const obstacle = writeObstacle(control);
  if (obstacle) {
    return { refused: 'unavailable', detail: OBSTACLE_DETAILS[obstacle] };
  }
  const label = ref.label ?? labelOf(elements, withheldBy(control, options));
  const targetOf = (
    element: Element,
    kind: ControlKind,
    ngControl: NgControl | null,
    mutator: ClrElementMutator | null
  ): TargetResolution => ({
    target: { element, control, label, type, kind, ngControl, mutator, options },
  });

  const element = boundElementOf(elements);
  if (element) {
    const mutator = readElementMutator(element);
    const ngControl = formControlOn(element);
    const bound = ngControl?.control;
    if (!mutator?.write && bound?.disabled) {
      return { refused: 'unavailable', detail: OBSTACLE_DETAILS.disabled };
    }
    if (mutator?.write) {
      return targetOf(element, 'custom', ngControl, mutator);
    }
    const kind = kindFor(element, control, type) ?? (mutator?.coerce ? 'text' : null);
    if (!kind) {
      return {
        refused: 'unsupported',
        detail:
          'This custom control renders no role the engine can write, such as a textbox, a checkbox or a radio group.',
      };
    }
    // A custom control judged by its role holds text; one whose model holds an object would get a string.
    if (!NATIVE_CONTROLS.has(element.tagName.toLowerCase()) && !mutator?.coerce && isStructured(bound?.value)) {
      return { refused: 'unsupported', detail: STRUCTURED_VALUE_DETAIL };
    }
    if (kind === 'choice' && !holdsChoiceLabel(control, bound?.value)) {
      return { refused: 'unsupported', detail: CHOICE_VALUE_DETAIL };
    }
    return targetOf(element, kind, ngControl, mutator);
  }
  const radio = boundRadioOf(control);
  if (radio) {
    const ngControl = formControlOn(radio);
    return ngControl?.control?.disabled
      ? { refused: 'unavailable', detail: OBSTACLE_DETAILS.disabled }
      : targetOf(control, 'radiogroup', ngControl, null);
  }
  return { refused: 'unsupported', detail: UNBOUND_DETAIL };
}

/** Whether a node could be written to at all; disabled and similar states are judged at write time. */
export function offersWrite(ref: ContextRefTarget): boolean {
  return !!boundElementOf(ref.elements) || !!boundRadioOf(ref.elements[ref.elements.length - 1]);
}

function boundElementOf(elements: Element[]): Element | undefined {
  return elements.find(element => readElementMutator(element)?.write || formControlOn(element)?.control);
}

/** A radio group is summarised, so its ref is the group's while the binding is on the radios. */
function boundRadioOf(control: Element): HTMLInputElement | undefined {
  return resolveRole(control) === 'radiogroup'
    ? radiosOf(control).find(each => formControlOn(each)?.control)
    : undefined;
}

/** What the form control is given for the agent's value; `null` clears. */
export function coerceValue(target: WriteTarget, proposed: unknown): Coerced {
  const mutator = target.mutator;
  if (mutator?.coerce) {
    const coerced = safely(() => mutator.coerce?.(proposed, target.options));
    return coerced.refused !== undefined ? { refused: coerced.refused } : { value: coerced.value };
  }
  switch (target.kind) {
    case 'custom':
      return { value: proposed };
    case 'checkbox':
      if (proposed === null) {
        return { value: false };
      }
      return typeof proposed === 'boolean' ? { value: proposed } : { refused: 'A checkbox takes true or false.' };
    case 'radio':
      if (proposed === false || proposed === null) {
        return { refused: 'A radio cannot be unchecked on its own; set another radio in the group instead.' };
      }
      return { value: radioValue(target.element as HTMLInputElement) };
    case 'radiogroup':
      return coerceRadio(target, proposed);
    case 'choice':
      return coerceChoice(target, proposed);
    case 'select':
      return coerceSelect(target, proposed);
    case 'number':
      if (proposed === null) {
        return { value: null };
      }
      return typeof proposed === 'number' ? { value: proposed } : { refused: 'A number is expected.' };
    default:
      if (proposed === null) {
        return { value: '' };
      }
      if (typeof proposed === 'string' || typeof proposed === 'number' || typeof proposed === 'boolean') {
        return { value: String(proposed) };
      }
      return { refused: 'Text is expected.' };
  }
}

/**
 * Sets the value on the form control, marked dirty and touched first so the change is validated, shown and emitted
 * once. The result carries the control's own status and errors.
 */
export function writeValue(target: WriteTarget, value: unknown): WriteOutcome {
  const previous = readValue(target);
  const mutator = target.mutator;
  if (target.kind === 'custom') {
    const written = safely(() => mutator?.write?.(value, target.options));
    if (written.refused !== undefined) {
      return { applied: false, refused: 'invalid', detail: written.refused };
    }
    const published = publishedValue(target);
    return { applied: true, previous, value: published === undefined ? plain(written.value) : published };
  }

  let control = target.ngControl?.control ?? null;
  if (target.kind === 'radiogroup' && value !== null) {
    control = formControlOn(value as HTMLInputElement)?.control ?? null;
    value = radioValue(value as HTMLInputElement);
  }
  if (!control) {
    return { applied: false, refused: 'unsupported', detail: UNBOUND_DETAIL };
  }
  const valueBefore: unknown = control.value;
  // A throwing write leaves the control as the user left it.
  const wasDirty = control.dirty;
  const wasTouched = control.touched;
  control.markAsDirty();
  control.markAsTouched();
  try {
    control.setValue(value);
  } catch (error) {
    // `setValue` updates the view before validating, so a throw is undone quietly.
    try {
      control.setValue(valueBefore, { emitEvent: false });
    } catch {
      control.setValue(valueBefore, { emitModelToViewChange: false, emitEvent: false });
    }
    if (!wasDirty) {
      control.markAsPristine();
    }
    if (!wasTouched) {
      control.markAsUntouched();
    }
    throw error;
  }

  const outcome: WriteOutcome = { applied: true, value: readValue(target), previous, status: control.status };
  const errors = jsonSafe(control.errors, STATE_DEPTH);
  if (errors && typeof errors === 'object') {
    outcome.errors = errors as ValidationErrors;
  }
  return outcome;
}

export function readValue(target: WriteTarget): unknown {
  const published = publishedValue(target);
  if (published !== undefined) {
    return published;
  }
  switch (target.kind) {
    case 'select': {
      const select = target.element as HTMLSelectElement;
      const labels = Array.from(select.selectedOptions)
        .filter(option => choiceShown(option, target))
        .map(option => optionLabel(option));
      return select.multiple ? labels : (labels[0] ?? null);
    }
    case 'radio':
      return (target.element as HTMLInputElement).checked;
    case 'radiogroup': {
      const chosen = radiosOf(target.element).find(radio => radio.checked && choiceShown(radio, target));
      return chosen ? radioLabelWithin(chosen, withheldBy(target.element, target.options)) : null;
    }
    default:
      return plain(target.ngControl?.control?.value);
  }
}

/**
 * A component's value in agent terms, as its published context shows it: `undefined` when the element publishes no
 * `state.value`, as a native control does.
 */
function publishedValue(target: WriteTarget): unknown {
  const state = readClrElementContext(target.element, target.options ?? resolveSnapshotOptions())?.state;
  return state && Object.hasOwn(state, 'value') ? plain(state['value']) : undefined;
}

/** Marks the view for check, which an `OnPush` parent would otherwise skip. */
export function markViewForCheck(element: Element): void {
  // An element Angular does not render has no view to check.
  attempt(() => getDebugNode(element)?.injector.get(ChangeDetectorRef, null)?.markForCheck(), undefined);
}

function formControlOn(element: Element): NgControl | null {
  return attempt(() => getDebugNode(element)?.injector.get(NgControl, null, { self: true }) ?? null, null);
}

/** A custom element is judged by the role of what it renders; a role that says nothing is not guessed at. */
function kindFor(bound: Element, rendered: Element, type: string): ControlKind | null {
  const tag = bound.tagName.toLowerCase();
  if (tag === 'select') {
    return 'select';
  }
  if (tag === 'textarea') {
    return 'text';
  }
  if (tag === 'input') {
    const inputType = (bound.getAttribute('type') ?? 'text').toLowerCase();
    if (inputType === 'checkbox') {
      return 'checkbox';
    }
    if (inputType === 'radio') {
      return 'radio';
    }
    return inputType === 'number' || inputType === 'range' ? 'number' : 'text';
  }
  switch (resolveRole(rendered) ?? type) {
    case 'checkbox':
    case 'switch':
      return 'checkbox';
    case 'spinbutton':
    case 'slider':
      return 'number';
    case 'textbox':
    case 'searchbox':
      return 'text';
    case 'radiogroup':
      return 'choice';
    default:
      return null;
  }
}

function coerceSelect(target: WriteTarget, proposed: unknown): Coerced {
  const select = target.element as HTMLSelectElement;
  // An option the snapshot left out that is selected stays selected.
  const kept = select.multiple
    ? Array.from(select.selectedOptions)
        .filter(option => !choiceShown(option, target))
        .map(option => boundValueOf(target, option))
    : [];
  // Replacing a choice the agent was never shown would change what it cannot see or undo.
  if (!select.multiple && Array.from(select.selectedOptions).some(option => choiceKept(option, target))) {
    return { refused: KEPT_CHOICE_DETAIL };
  }
  if (proposed === null) {
    return { value: select.multiple ? kept : null };
  }
  if (!select.multiple && Array.isArray(proposed)) {
    return { refused: 'The select takes one option.' };
  }
  const wanted = Array.isArray(proposed) ? proposed : [proposed];
  const all = Array.from(select.options).filter(option => choiceShown(option, target));
  const usable = all.filter(option => optionUsable(option));
  const options: HTMLOptionElement[] = [];
  for (const entry of wanted) {
    const matches = all.filter(candidate => optionMatches(candidate, entry));
    // Two options can read the same: only a value naming exactly one tells which.
    const byValue = matches.filter(
      candidate => typeof entry === 'string' && normalizeContextText(candidate.value) === normalizeContextText(entry)
    );
    const option = matches.length > 1 ? (byValue.length === 1 ? byValue[0] : undefined) : matches[0];
    if (matches.length > 1 && !option) {
      return {
        refused: `Several options read "${String(entry)}", and nothing tells which one is meant. Leave this choice to the user.`,
      };
    }
    if (!option) {
      return { refused: `No such option. The options are: ${listLabels(usable.map(optionLabel))}.` };
    }
    if (!optionUsable(option)) {
      return { refused: `The option "${optionLabel(option)}" cannot be chosen right now.` };
    }
    options.push(option);
  }
  const bound = options.map(option => boundValueOf(target, option));
  return { value: select.multiple ? [...kept, ...bound] : bound[0] };
}

/**
 * The value the select's form control holds for the option: its `ngValue`, looked up by Angular's select accessors
 * with `_getOptionValue`, or else the option's value. A bound `null` is a value, not a miss.
 */
function boundValueOf(target: WriteTarget, option: HTMLOptionElement): unknown {
  const accessor = target.ngControl?.valueAccessor as { _getOptionValue?: (id: string) => unknown } | null | undefined;
  const getOptionValue = accessor?._getOptionValue;
  if (typeof getOptionValue !== 'function') {
    return option.value;
  }
  return attempt(() => getOptionValue.call(accessor, option.value), option.value);
}

function coerceRadio(target: WriteTarget, proposed: unknown): Coerced {
  if (radiosOf(target.element).some(radio => radio.checked && choiceKept(radio, target))) {
    return { refused: KEPT_CHOICE_DETAIL };
  }
  if (proposed === null) {
    return { value: null };
  }
  const radios = radiosOf(target.element).filter(radio => choiceShown(radio, target));
  const withheld = withheldBy(target.element, target.options);
  const radioLabel = (radio: HTMLInputElement) => radioLabelWithin(radio, withheld);
  const usable = radios.filter(radio => !writeObstacle(radio));
  const chosen = radios.find(
    radio => typeof proposed === 'string' && normalizeContextText(radioLabel(radio)) === normalizeContextText(proposed)
  );
  if (!chosen) {
    return { refused: `No such option. The options are: ${listLabels(usable.map(radioLabel))}.` };
  }
  if (!usable.includes(chosen)) {
    return { refused: `The option "${radioLabel(chosen)}" cannot be chosen right now.` };
  }
  return { value: chosen };
}

function coerceChoice(target: WriteTarget, proposed: unknown): Coerced {
  const radios = customRadiosOf(target.control);
  if (radios.some(radio => radio.getAttribute('aria-checked') === 'true' && choiceKept(radio, target))) {
    return { refused: KEPT_CHOICE_DETAIL };
  }
  if (proposed === null) {
    return { value: null };
  }
  const withheld = withheldBy(target.control, target.options);
  const shown = radios.filter(radio => choiceShown(radio, target));
  const usable = shown.filter(radio => !writeObstacle(radio));
  const labelOfRadio = (radio: Element) => accessibleName(radio, 'radio', MAX_LABEL_LENGTH, withheld);
  const chosen = shown.find(
    radio =>
      typeof proposed === 'string' && normalizeContextText(labelOfRadio(radio)) === normalizeContextText(proposed)
  );
  if (!chosen) {
    return { refused: `No such option. The options are: ${listLabels(usable.map(labelOfRadio))}.` };
  }
  const label = labelOfRadio(chosen);
  if (!usable.includes(chosen)) {
    return { refused: `The option "${label}" cannot be chosen right now.` };
  }
  return { value: label };
}

function holdsChoiceLabel(group: Element, value: unknown): boolean {
  if (value === null || value === undefined || value === '') {
    return true;
  }
  const labels = customRadiosOf(group).map(radio =>
    normalizeContextText(accessibleName(radio, 'radio', MAX_LABEL_LENGTH))
  );
  return typeof value === 'string' && labels.includes(normalizeContextText(value));
}

function customRadiosOf(group: Element): Element[] {
  return Array.from(group.querySelectorAll('[role="radio"]'));
}

function isStructured(value: unknown): boolean {
  return value !== null && typeof value === 'object';
}

/** Excluded or redacted, as opposed to merely hidden: a hidden "Choose…" placeholder may be replaced. */
function choiceKept(choice: Element, target: WriteTarget): boolean {
  const excluded = withheldBy(choice, target.options);
  if (excluded && choice.closest(excluded)) {
    return true;
  }
  return isRedactedWithin(choice, target.control);
}

function choiceShown(choice: Element, target: WriteTarget): boolean {
  return !choiceKept(choice, target) && !isContextWithheld(choice);
}

function optionUsable(option: HTMLOptionElement): boolean {
  return !option.disabled && !option.hidden && !option.closest('optgroup[disabled], [hidden]');
}

function radioValue(radio: HTMLInputElement): unknown {
  const accessor = formControlOn(radio)?.valueAccessor as { value?: unknown } | null | undefined;
  return accessor && 'value' in accessor && accessor.value !== undefined ? accessor.value : radio.value;
}

function radiosOf(group: Element): HTMLInputElement[] {
  return Array.from(group.querySelectorAll('input[type="radio"]'));
}

function radioLabelWithin(radio: HTMLInputElement, withheld = ''): string {
  return accessibleName(radio, 'radio', MAX_LABEL_LENGTH, withheld) || radio.value;
}

function withheldBy(element: Element, options?: ResolvedSnapshotOptions): string {
  return options ? usableSelectors(element.ownerDocument, options.excludeSelectors) : '';
}

function labelOf(elements: Element[], withheld: string, maxLength = MAX_LABEL_LENGTH): string {
  for (let index = elements.length - 1; index >= 0; index--) {
    const element = elements[index];
    const name = accessibleName(element, resolveRole(element), maxLength, withheld);
    if (name) {
      return name;
    }
  }
  return '';
}

function optionMatches(option: HTMLOptionElement, proposed: unknown): boolean {
  if (typeof proposed !== 'string') {
    return false;
  }
  const wanted = normalizeContextText(proposed);
  return normalizeContextText(optionLabel(option)) === wanted || normalizeContextText(option.value) === wanted;
}

function optionLabel(option: HTMLOptionElement): string {
  return (option.label || option.text).trim();
}

function listLabels(labels: string[]): string {
  return labels
    .filter(Boolean)
    .map(label => `"${label}"`)
    .join(', ');
}

function plain(value: unknown): unknown {
  if (value === undefined || value === null) {
    return null;
  }
  const safe = jsonSafe(value, STATE_DEPTH, true);
  return safe === undefined ? String(value) : safe;
}

function safely(operation: () => ClrElementMutation | undefined): ClrElementMutation {
  try {
    const outcome = operation();
    if (outcome && typeof outcome === 'object' && ('value' in outcome || 'refused' in outcome)) {
      return outcome;
    }
    return { refused: 'The component did not say what it would take.' };
  } catch (error) {
    return { refused: error instanceof Error ? error.message : 'The component refused the value.' };
  }
}
