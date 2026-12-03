/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { getAriaReferenceIds } from '@angular/cdk/a11y';
import {
  CLR_CONTEXT_IGNORE_ATTRIBUTE,
  CLR_CONTEXT_REDACT_ATTRIBUTE,
  ClrComponentContext,
  ClrContextSnapshotOptions,
  ClrPublishedContext,
  usableSelectors,
} from '@clr/angular/utils';

import { accessibleName } from './accessible-name';
import { annotationContext, hasAnnotation } from './annotations';
import { ariaEnumValue, ariaState, isContentEditable, isRedacted, redactNode } from './aria-state';
import { hasElementContext, mergeElementContext, publishedNode, readClrElementContext } from './element-context';
import { readElementMutator } from './element-mutator';
import { withinReadScope } from './read-scope';
import {
  isLeafRole,
  isNameFromContents,
  isPresentationalRole,
  mayContainControls,
  resolveRole,
  roleCandidateSelector,
} from './roles';
import {
  closestAcrossShadow,
  containsAcrossShadow,
  hasRendered,
  idScope,
  IdScope,
  parentAcrossShadow,
  queryRendered,
  renderedChildNodes,
} from './shadow';
import { summarizeRole } from './summarizers';
import type { ResolvedSnapshotOptions } from '../snapshot-options';
import { mapTree } from '../tree';
import { WRITABLE_ROLES } from './tables/roles';
import {
  CELL_SELECTOR,
  CONTROL_SELECTOR,
  DESCRIBABLE_SELECTOR,
  LEGACY_MODAL_SELECTOR,
  MODAL_SELECTOR,
  VALUE_CONTROL_SELECTOR,
} from './tables/selectors';
import { NAMING_TAGS, PHRASING_TAGS, SKIPPED_TAGS } from './tables/tags';
import { accessibleText, isVisuallyHidden, truncate } from './text';
import { hidesFromContext, isHiddenFromContext, isVisible } from './visibility';
import { attempt } from '../attempt';
import { withoutTypes } from '../budget';
import { stripQueryAndFragment } from '../url';

const EMPTY_CONTAINER_ROLES = new Set(['group', 'region', 'generic']);
/**
 * Describes markup that has neither a role nor an accessible name, such as a bare `<div class="card">`.
 */
export interface ClrContextDomExtractor {
  /** CSS selector matching the elements this extractor understands. */
  selector: string;
  /** Describes the element's current state, or returns `null` when there is nothing to report. */
  extract(element: HTMLElement, options: Required<ClrContextSnapshotOptions>): ClrPublishedContext | null;
}

/**
 * Receives each described node with its element, innermost first, so a host carrying the
 * form binding is reachable from a node attributed to an element inside it.
 */
export interface ClrContextRefSink {
  note(node: ClrComponentContext, element: Element): void;
}

/** Caps the elements one walk reads, so a page of empty wrappers is not read end to end. */
const MAX_ELEMENTS_VISITED = 25_000;

interface Walk {
  readonly options: ResolvedSnapshotOptions;
  readonly extractors: ClrContextDomExtractor[];
  readonly excludeTypes: ReadonlySet<string>;
  readonly excludeRoleCandidates: string;
  readonly excludeSelector: string;
  /** Ids that `aria-describedby` and `aria-labelledby` point at, per document or shadow root. */
  referencedIds: Map<IdScope, ReferencedIds>;
  truncated: boolean;
  redactedDepth: number;
  summarizedListDepth: number;
  /** Inside a node whose label already carries the text below it. */
  textDepth: number;
  /** Levels of described nodes above the one being described. */
  depth: number;
  /** Shared across the whole walk, probes included. */
  visited: { count: number };
  frameDepth: number;
  /** Inside a component that publishes its own writing, so its rendered controls get no refs. */
  mutatorDepth: number;
  readonly refs: ClrContextRefSink | null;
  /** Where the view starts; an annotation on these and their ancestors describes the view, not a node. */
  viewRoots: Element[];
  /** Where assistive technology puts focus: the active descendant, else the focused element. */
  readonly focused: Element | null;
}

/** The result of a walk, and whether it ran out of budget before it ran out of page. */
export interface ClrContextTreeResult {
  /** What was described, as a tree. */
  components: ClrComponentContext[];
  /** Whether a budget ran out before the page did. */
  truncated: boolean;
  /** `true` when the walk was narrowed to the open modal dialog. */
  modal?: true;
}

export function collectContextTreeWithin(
  root: ParentNode,
  options: ResolvedSnapshotOptions,
  extractors: ClrContextDomExtractor[] = [],
  refs: ClrContextRefSink | null = null
): ClrContextTreeResult {
  const excludeTypes = new Set(options.excludeTypes);
  const walk: Walk = {
    options,
    extractors: extractors.filter(extractor => usableSelectors(root, [extractor.selector])),
    excludeTypes,
    excludeRoleCandidates: roleCandidateSelector(excludeTypes),
    excludeSelector: usableSelectors(root, options.excludeSelectors),
    referencedIds: new Map(),
    truncated: false,
    redactedDepth: 0,
    summarizedListDepth: 0,
    textDepth: 0,
    depth: 0,
    visited: { count: 0 },
    frameDepth: 0,
    mutatorDepth: 0,
    refs,
    viewRoots: [],
    focused: focusedElement(root),
  };
  return withinReadScope(() => {
    const rootScope = root.nodeType === Node.ELEMENT_NODE ? idScope(root as Element) : (root as IdScope);
    walk.referencedIds.set(rootScope, collectReferencedIds(root, walk));
    const scope = engineScope(root, walk.options);
    walk.viewRoots = scope.roots ?? topOf(root);
    const components = run(describeScope(root, scope.roots, walk));
    const result: ClrContextTreeResult = { components, truncated: walk.truncated };
    if (scope.modal) {
      result.modal = true;
    }
    return result;
  });
}

/** The focused element through open shadow roots, or the element its `aria-activedescendant` names. */
function focusedElement(root: ParentNode): Element | null {
  const document = root.nodeType === Node.DOCUMENT_NODE ? (root as Document) : (root as Element).ownerDocument;
  let focused = document?.activeElement ?? null;
  while (focused?.shadowRoot?.activeElement) {
    focused = focused.shadowRoot.activeElement;
  }
  const activeId = focused?.getAttribute('aria-activedescendant')?.trim();
  const scope = focused?.getRootNode() as Document | ShadowRoot | undefined;
  return (activeId && scope?.getElementById?.(activeId)) || focused;
}

/** Whether the walk would leave this element out, judged from the element and its ancestry. */
export function isHiddenFromEngine(element: Element, excludeSelector = ''): boolean {
  return !element.isConnected || isHiddenFromContext(element, excludeSelector) || !isVisible(element);
}

/**
 * Whether a snapshot with these options leaves the element out on purpose (excluded selector or role,
 * or outside the roots), so the mutation engine never writes what such a snapshot would not show.
 */
export function isOutsideSnapshot(element: Element, options: ResolvedSnapshotOptions): boolean {
  const excludeSelector = usableSelectors(element.ownerDocument, options.excludeSelectors);
  // Along the rendered tree, so an excluded shadow host keeps what it renders out of reach too.
  if (excludeSelector && closestAcrossShadow(element, excludeSelector)) {
    return true;
  }
  if (options.excludeTypes.length) {
    const excludeTypes = new Set(options.excludeTypes);
    const excluding = { excludeTypes, excludeRoleCandidates: roleCandidateSelector(excludeTypes), excludeSelector };
    if (hasExcludedRole(element, excludeTypes) || holdsExcludedRole(element, excluding, true)) {
      return true;
    }
  }
  if (options.rootSelector) {
    const { roots } = engineScope(element.ownerDocument, { ...options, focus: 'page' });
    if (roots && !roots.some(root => containsAcrossShadow(root, element))) {
      return true;
    }
  }
  return false;
}

export interface ClrContextScope {
  roots: Element[] | null;
  modal?: true;
}

/** The whole page, the `rootSelector` roots, or with modal focus the topmost open dialog inside them. */
export function engineScope(root: ParentNode, options: ResolvedSnapshotOptions): ClrContextScope {
  const excludeSelector = usableSelectors(root, options.excludeSelectors);
  const excludedRoles = new Set(options.excludeTypes);
  const roots = options.rootSelector ? selectedRoots(root, options.rootSelector, excludeSelector, excludedRoles) : null;
  if (options.focus === 'modal') {
    const dialogs = openModalDialogs(root, excludeSelector).filter(
      dialog =>
        !hasExcludedRole(dialog, excludedRoles) && (!roots || roots.some(scope => containsAcrossShadow(scope, dialog)))
    );
    if (dialogs.length) {
      return { roots: [modalRoot(dialogs[dialogs.length - 1], roots, excludeSelector)], modal: true };
    }
  }
  return { roots };
}

/** A selector the document rejects matches nothing; it must not widen the snapshot to the whole page. */
function selectedRoots(
  root: ParentNode,
  rootSelector: string,
  excludeSelector: string,
  excludedRoles: ReadonlySet<string>
): Element[] {
  const selector = usableSelectors(root, [rootSelector]);
  const roots = selector ? queryRendered(root, selector) : [];
  // What keeps a region from the engine holds however the walk is pointed at it.
  return roots.filter(
    element =>
      !isHiddenFromEngine(element, excludeSelector) &&
      !hasExcludedRole(element, excludedRoles) &&
      !roots.some(other => other !== element && containsAcrossShadow(other, element))
  );
}

function hasExcludedRole(element: Element, excludedRoles: ReadonlySet<string>): boolean {
  if (!excludedRoles.size) {
    return false;
  }
  for (let current: Element | null = element; current; current = parentAcrossShadow(current)) {
    const role = resolveRole(current);
    if (role && excludedRoles.has(role)) {
      return true;
    }
  }
  return false;
}

/** The dialog, or the anonymous custom element (e.g. a wizard) that renders nothing but it. */
function modalRoot(dialog: Element, roots: Element[] | null, excludeSelector: string): Element {
  let root = dialog;
  const body = dialog.ownerDocument.body;
  for (
    let part = dialog, parent = parentAcrossShadow(dialog);
    parent && parent !== body;
    parent = parentAcrossShadow(parent)
  ) {
    if (roots && !roots.some(scope => containsAcrossShadow(scope, parent))) {
      break;
    }
    if (resolveRole(parent) || accessibleName(parent, null, 1) || !rendersOnly(parent, part, excludeSelector)) {
      break;
    }
    if (isCustomElementTag(parent)) {
      root = parent;
    }
    part = parent;
  }
  return root;
}

function rendersOnly(parent: Element, part: Element, excludeSelector: string): boolean {
  return renderedChildNodes(parent).every(node => {
    if (node === part) {
      return true;
    }
    if (node.nodeType === Node.TEXT_NODE) {
      return !MEANINGFUL_TEXT.test(node.textContent ?? '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return true;
    }
    const element = node as Element;
    if (SKIPPED_TAGS.has(element.tagName.toLowerCase()) || isHiddenFromEngine(element, excludeSelector)) {
      return true;
    }
    if (
      hasElementContext(element) ||
      hasAnnotation(element) ||
      element.matches(DESCRIBABLE_SELECTOR) ||
      hasRendered(element, DESCRIBABLE_SELECTOR)
    ) {
      return false;
    }
    // A screen reader's "end of dialog" marker is not content.
    return !MEANINGFUL_TEXT.test(element.textContent ?? '') || isVisuallyHidden(element);
  });
}

export function openModalDialogs(root: ParentNode, excludeSelector = ''): Element[] {
  return Array.from(modalDialogs(root)).filter(dialog => !isHiddenFromEngine(dialog, excludeSelector));
}

function modalDialogs(root: ParentNode): Element[] {
  try {
    return queryRendered(root, MODAL_SELECTOR);
  } catch {
    return queryRendered(root, LEGACY_MODAL_SELECTOR);
  }
}

/** Checks each root's ancestry for redaction, which a walk starting at the root cannot see. */
function* describeScope(root: ParentNode, roots: Element[] | null, walk: Walk): Step {
  if (!roots) {
    return yield* withinRedactedAncestry(root, walk, describeChildren(root, walk, null));
  }
  const nodes: ClrComponentContext[] = [];
  for (const element of roots) {
    nodes.push(...(yield* withinRedactedAncestry(element, walk, describeElement(element, walk, null))));
  }
  return nodes;
}

function withinRedactedAncestry<T>(node: ParentNode, walk: Walk, step: Step<T>): Step<T> {
  // A walk started at a shadow root continues past it to its host's ancestry.
  const ancestor =
    node.nodeType === Node.ELEMENT_NODE ? parentAcrossShadow(node as Element) : ((node as ShadowRoot).host ?? null);
  const redacted = !!ancestor && !!closestAcrossShadow(ancestor, `[${CLR_CONTEXT_REDACT_ATTRIBUTE}]`);
  return within(walk, redacted ? ['redactedDepth'] : [], step);
}

/**
 * One element's part of the walk. It yields the steps it waits on to `run`, which keeps them on a stack of its own,
 * so a page nested thousands of levels deep never reaches the call stack.
 */
type Step<T = ClrComponentContext[]> = Generator<Step<unknown>, T, unknown>;

/** Waits for a nested step. Steps reach each other only through this, never with a direct `yield*`. */
function* descend<T>(step: Step<T>): Step<T> {
  return (yield step) as T;
}

function run<T>(step: Step<T>): T {
  const stack: Step<unknown>[] = [step];
  let value: unknown;
  let error: { thrown: unknown } | null = null;
  while (stack.length) {
    const top = stack[stack.length - 1];
    let next: IteratorResult<Step<unknown>, unknown>;
    try {
      next = error ? top.throw(error.thrown) : top.next(value);
      error = null;
    } catch (thrown) {
      stack.pop();
      error = { thrown };
      continue;
    }
    if (next.done === true) {
      stack.pop();
      value = next.value;
    } else {
      stack.push(next.value);
      value = undefined;
    }
  }
  if (error) {
    throw error.thrown;
  }
  return value as T;
}

type DepthCounter = 'depth' | 'frameDepth' | 'mutatorDepth' | 'redactedDepth' | 'summarizedListDepth' | 'textDepth';

function* within<T>(walk: Walk, counters: readonly DepthCounter[], step: Step<T>): Step<T> {
  for (const counter of counters) {
    walk[counter]++;
  }
  try {
    return yield* descend(step);
  } finally {
    for (const counter of counters) {
      walk[counter]--;
    }
  }
}

/** Notes a component that owns what it renders, so nothing inside is offered for writing on its own. */
function withinComponent<T>(element: Element, walk: Walk, step: Step<T>): Step<T> {
  return within(walk, ownsContents(element) ? ['mutatorDepth'] : [], step);
}

interface ReferencedIds {
  describedBy: Set<string>;
  labels: Set<string>;
}

/**
 * `aria-describedby` targets are reported as their control's description, not again on their own;
 * `aria-labelledby` targets are still described, but not as free-standing text.
 */
function collectReferencedIds(root: ParentNode, walk: Walk): ReferencedIds {
  const ids: ReferencedIds = { describedBy: new Set(), labels: new Set() };
  const collect = (attribute: string, into: Set<string>, reports: (element: Element) => boolean) => {
    for (const element of Array.from(root.querySelectorAll(`[${attribute}]`))) {
      if (isHiddenFromEngine(element, walk.excludeSelector) || !reports(element)) {
        continue;
      }
      for (const id of getAriaReferenceIds(element, attribute)) {
        into.add(id);
      }
    }
  };
  const describes = (element: Element) => !!resolveRole(element) || isCustomElementTag(element);
  collect('aria-describedby', ids.describedBy, describes);
  collect(
    'aria-errormessage',
    ids.describedBy,
    element => describes(element) && ariaEnumValue(element, 'aria-invalid') !== null
  );
  collect('aria-labelledby', ids.labels, () => true);
  return ids;
}

/** Ids are scoped to a document or shadow root, so each gets its own sets, collected when first reached. */
function referencedIds(element: Element, walk: Walk): ReferencedIds {
  const scope = idScope(element);
  let ids = walk.referencedIds.get(scope);
  if (!ids) {
    ids = collectReferencedIds(scope, walk);
    walk.referencedIds.set(scope, ids);
  }
  return ids;
}

function isDescription(element: Element, walk: Walk): boolean {
  return !!element.id && referencedIds(element, walk).describedBy.has(element.id);
}

function isLabel(element: Element, walk: Walk): boolean {
  return !!element.id && referencedIds(element, walk).labels.has(element.id);
}

function isCustomElementTag(element: Element): boolean {
  return element.tagName.includes('-');
}

/**
 * `owner` is the nearest role-less custom element above; it becomes the `element` of the
 * next role-bearing node, so `<div role="grid">` reports itself as rendered by `clr-datagrid`.
 */
function* describeElement(element: Element, walk: Walk, owner: Element | null): Step {
  // Past the cap nothing is read, not even visibility, which would cost a style read per element.
  if (walk.visited.count >= MAX_ELEMENTS_VISITED) {
    walk.truncated = true;
    return [];
  }
  if (shouldSkipSubtree(element, walk)) {
    return [];
  }
  walk.visited.count++;
  const counters: DepthCounter[] = [];
  if (element.hasAttribute(CLR_CONTEXT_REDACT_ATTRIBUTE)) {
    counters.push('redactedDepth');
  }
  if (isDescription(element, walk)) {
    counters.push('textDepth');
  }
  return yield* within(walk, counters, describeVisible(element, walk, owner));
}

function* describeVisible(element: Element, walk: Walk, owner: Element | null): Step {
  // An excluded role is left out before an extractor could describe the element as something else.
  const role = resolveRole(element);
  if (role && walk.excludeTypes.has(role)) {
    return [];
  }
  // Like published context, an extractor's state is not read inside a redacted region.
  const extractor =
    walk.redactedDepth > 0 ? undefined : walk.extractors.find(candidate => element.matches(candidate.selector));
  if (extractor) {
    const extracted = attempt(() => extractor.extract(element as HTMLElement, walk.options), null);
    // Only the walk hands out refs: an extractor's node cannot claim another node's.
    const described = extracted ? publishedNode(extracted, walk.options) : null;
    if (!described) {
      return yield* descend(describeChildren(element, walk, owner));
    }
    return listOf(finish(described, element, walk, { foreign: true }));
  }

  const tagName = element.tagName.toLowerCase();
  if (tagName === 'iframe' || tagName === 'frame') {
    return yield* descend(describeFrame(element as HTMLIFrameElement, walk));
  }

  if (role && isPresentationalRole(role)) {
    return yield* descend(describeChildren(element, walk, owner));
  }
  // A summarised list's item with nothing to act on adds no node, so a huge list costs only its controls.
  if (
    role === 'listitem' &&
    walk.summarizedListDepth > 0 &&
    !hasElementContext(element) &&
    !hasAnnotation(element) &&
    !Array.from(element.attributes).some(attribute => attribute.name.startsWith('aria-')) &&
    !hasRendered(element, CONTROL_SELECTOR)
  ) {
    return [];
  }

  const isCustomElement = isCustomElementTag(element);
  // In a redacted region only an author-given name is used: a name from content is that content.
  const redacted = walk.redactedDepth > 0;
  const label = nameSafely(element, redacted ? null : role, walk);

  // An annotation on a custom element merges onto what it renders, so it never turns the content into a name.
  if (!role && !label && isCustomElement) {
    const parts = yield* descend(describeAnonymousCustomElement(element, tagName, walk));
    if (parts) {
      return parts;
    }
  } else if ((!role || role === 'paragraph') && !label && !annotationOf(element, walk)) {
    return yield* descend(
      isTextBlock(element, walk)
        ? describeTextBlock(element, walk, owner, role === 'paragraph' ? role : 'text')
        : describeChildren(element, walk, owner)
    );
  }

  const fallbackLabel =
    !role && !label && isCustomElement && !redacted
      ? truncate(
          accessibleText(element, undefined, walk.excludeSelector, child => isExcludedRole(child, walk)),
          walk.options.maxTextLength
        )
      : label;

  const node: ClrComponentContext = { type: role ?? 'generic' };
  const attribution = isCustomElement ? tagName : owner?.tagName.toLowerCase();
  if (attribution) {
    node.element = attribution;
  }
  if (fallbackLabel) {
    node.label = fallbackLabel;
  }
  // Summarising collections keeps a ten-thousand-row grid from producing ten thousand nodes.
  const summary = attempt(() => summarizeRole(element, role, walk.options, walk.excludeSelector), null);
  const state = { ...ariaState(element, walk.options, redacted, walk.excludeSelector), ...summary };
  const title = element.getAttribute('title')?.trim();
  if (title && !redacted && !state['description'] && title !== label) {
    state['description'] = truncate(title, walk.options.maxTextLength);
  }
  if (element === walk.focused) {
    state['focused'] = true;
  }
  if (Object.keys(state).length) {
    node.state = state;
  }

  // Leaf widgets and summarised collections are not descended into; a summarised list still is, for its links.
  const summarised = summary !== null;
  const summarisedList = summarised && role === 'list';
  const terminal = !!role && ((isLeafRole(role) && !mayContainControls(role)) || (summarised && !summarisedList));
  if (!terminal) {
    const counters: DepthCounter[] = [];
    if (summarisedList) {
      counters.push('summarizedListDepth');
    }
    if (role && isNameFromContents(role)) {
      counters.push('textDepth');
    }
    const looseText = (role && WRITABLE_ROLES.has(role)) || (!role && !label) ? undefined : { label };
    const children = yield* within(
      walk,
      counters,
      withinComponent(element, walk, describeNested(element, walk, null, looseText))
    );
    if (children.length) {
      node.children = children;
    }
  } else if (summarised) {
    const controls = yield* descend(describeCellControls(element, walk));
    if (controls.length) {
      node.children = controls;
    }
  }

  const described = finish(node, element, walk);
  if (!described) {
    return [];
  }

  if (role === 'listitem' && walk.summarizedListDepth > 0 && !described.state) {
    return described.children ?? [];
  }
  return [described];
}

/**
 * Returns the single rendered part attributed to this element, a wrapper node for several parts,
 * or `null` when the element is described as a node of its own.
 */
function* describeAnonymousCustomElement(
  element: Element,
  tagName: string,
  walk: Walk
): Step<ClrComponentContext[] | null> {
  const rendered = yield* withinComponent(element, walk, describeChildren(element, walk, element));
  const published = !rendered.length || !holdsExcludedRole(element, walk, true);
  if (rendered.length === 1) {
    const only = rendered[0];
    if (only.type === 'text' && !only.children && !only.state) {
      return listOf(finish({ type: 'generic', element: tagName, label: only.label }, element, walk, { published }));
    }
    return listOf(finish(only, element, walk, { published }));
  }
  if (rendered.length > 1) {
    const wrapper: ClrComponentContext = { type: 'generic', element: tagName, children: rendered };
    // A component written to as one thing is named by the control it renders, as an agent would refer to it.
    if (ownsContents(element)) {
      const named = rendered.find(part => part.label && WRITABLE_ROLES.has(part.type));
      if (named) {
        wrapper.label = named.label;
      }
      const finished = finish(wrapper, element, walk, { published });
      return listOf(finished && foldRenderedControl(finished));
    }
    return listOf(finish(wrapper, element, walk, { published }));
  }
  if (holdsExcludedRole(element, walk)) {
    return [];
  }
  if (
    !readClrElementContext(element, walk.options) &&
    !annotationOf(element, walk) &&
    !accessibleText(element, undefined, walk.excludeSelector).trim()
  ) {
    return [];
  }
  return null;
}

/** Application controls in a summarised collection's cells, which the summary does not cover. */
function* describeCellControls(collection: Element, walk: Walk): Step {
  // Hidden, inert, ignored or excluded cells are skipped, as the walk would skip them.
  const cells = new Map<Element, boolean>();
  for (const control of queryRendered(collection, VALUE_CONTROL_SELECTOR)) {
    const role = resolveRole(control);
    const cell = role && WRITABLE_ROLES.has(role) ? closestAcrossShadow(control, CELL_SELECTOR) : null;
    if (!cell || cells.has(cell) || !containsAcrossShadow(collection, cell)) {
      continue;
    }
    const path = ancestryUntil(cell, collection);
    if (path.some(element => shouldSkipSubtree(element, walk))) {
      continue;
    }
    cells.set(
      cell,
      path.some(element => element.hasAttribute(CLR_CONTEXT_REDACT_ATTRIBUTE))
    );
  }
  const nodes: ClrComponentContext[] = [];
  for (const [cell, redacted] of cells) {
    const counters: DepthCounter[] = redacted ? ['textDepth', 'redactedDepth'] : ['textDepth'];
    nodes.push(...(yield* within(walk, counters, describeNested(cell, walk, null))));
  }
  return nodes;
}

function ancestryUntil(element: Element, boundary: Element): Element[] {
  const path: Element[] = [];
  for (let current: Element | null = element; current && current !== boundary; current = parentAcrossShadow(current)) {
    path.push(current);
  }
  return path;
}

function isTextBlock(element: Element, walk: Walk): boolean {
  if (!walk.options.includeText || walk.textDepth > 0 || walk.redactedDepth > 0) {
    return false;
  }
  if (NAMING_TAGS.has(element.tagName.toLowerCase()) || isLabel(element, walk)) {
    return false;
  }
  const hasOwnText = renderedChildNodes(element).some(
    node => node.nodeType === Node.TEXT_NODE && !!node.textContent?.trim()
  );
  return hasOwnText && !isVisuallyHidden(element);
}

function* describeTextBlock(element: Element, walk: Walk, owner: Element | null, type: 'text' | 'paragraph'): Step {
  const node: ClrComponentContext = { type };
  if (owner) {
    node.element = owner.tagName.toLowerCase();
  }
  const label = truncate(
    accessibleText(element, undefined, walk.excludeSelector, child => isExcludedRole(child, walk)),
    walk.options.maxTextLength
  );
  if (label) {
    node.label = label;
  }
  const live = liveSetting(element);
  if (live) {
    node.state = { live };
  }
  const children = yield* within(walk, ['textDepth'], describeNested(element, walk, owner));
  if (children.length) {
    node.children = children;
  }
  return listOf(finish(node, element, walk));
}

function liveSetting(element: Element): string | null {
  const region = closestAcrossShadow(element, '[aria-live]');
  return region && (region === element || !resolveRole(region)) ? ariaEnumValue(region, 'aria-live') : null;
}

/**
 * A same-origin frame is walked in place; a cross-origin one is reported
 * as an empty frame so an agent knows there is UI it cannot see.
 */
function* describeFrame(frame: HTMLIFrameElement, walk: Walk): Step {
  if (!walk.options.includeFrames) {
    return [];
  }

  const node: ClrComponentContext = { type: 'frame', element: frame.tagName.toLowerCase() };
  const state: Record<string, unknown> = {};
  const contents = attempt(() => frame.contentDocument, null);
  const roots = contents ? [contents.documentElement, contents.body].filter(root => !!root) : [];
  const ignored = roots.some(root => hidesFromContext(root, walk.excludeSelector));
  const redacted = walk.redactedDepth > 0 || roots.some(root => root.hasAttribute(CLR_CONTEXT_REDACT_ATTRIBUTE));
  // The document title may be a record's name, so it is kept apart as `title` and withheld when redacted.
  const label = nameSafely(frame, null, walk);
  if (label) {
    node.label = truncate(label, walk.options.maxTextLength);
  }
  const title = redacted || ignored ? '' : (contents?.title ?? '');
  if (!label && title.trim()) {
    state.title = truncate(title, walk.options.maxTextLength);
  }

  const location = contents ? contents.location.href : (frame.getAttribute('src') ?? '');
  if (location && !location.startsWith('about:')) {
    state.url = truncate(stripQueryAndFragment(location), walk.options.maxTextLength);
  }

  if (contents === null) {
    state.crossOrigin = true;
  } else if (!contents.body) {
    state.loading = true;
  } else if (isStillNavigating(frame, contents)) {
    state.loading = true;
  } else if (ignored) {
  } else if (contents.designMode === 'on' || contents.body.isContentEditable || isContentEditable(contents.body)) {
    // A rich-text editor document is one text field, and its content is a value.
    node.type = 'textbox';
    if (redacted) {
      state.redacted = true;
    } else {
      state.value = truncate(
        accessibleText(contents.body, undefined, walk.excludeSelector),
        walk.options.maxTextLength
      );
    }
  } else {
    const redactedRoot = redacted && walk.redactedDepth === 0;
    const children = yield* within(
      walk,
      redactedRoot ? ['frameDepth', 'redactedDepth'] : ['frameDepth'],
      describeNested(contents.body, walk, null)
    );
    if (children.length) {
      node.children = children;
    }
  }

  if (Object.keys(state).length) {
    node.state = state;
  }
  return listOf(finish(node, frame, walk));
}

/** The initial blank document has a body too, so the body alone does not tell. */
function isStillNavigating(frame: HTMLIFrameElement, contents: Document): boolean {
  const src = frame.getAttribute('src');
  return (
    contents.location.href === 'about:blank' && !!src && !src.startsWith('about:') && !frame.hasAttribute('srcdoc')
  );
}

/** A name that cannot be computed truncates the snapshot rather than break it. */
function nameSafely(element: Element, role: string | null, walk: Walk): string {
  const name = attempt(() => accessibleName(element, role, walk.options.maxTextLength, walk.excludeSelector), null);
  if (name === null) {
    walk.truncated = true;
  }
  return name ?? '';
}

function* describeNested(parent: ParentNode, walk: Walk, owner: Element | null, looseText?: LooseText): Step {
  // The parent is at level `depth + 1`, so its children would be one level past that.
  if (walk.depth + 1 >= walk.options.depth) {
    return [];
  }
  return yield* within(walk, ['depth'], describeChildren(parent, walk, owner, looseText));
}

interface LooseText {
  label: string;
}

function* describeChildren(parent: ParentNode, walk: Walk, owner: Element | null, looseText?: LooseText): Step {
  const nodes: ClrComponentContext[] = [];
  const withText = !!looseText && walk.options.includeText && walk.textDepth === 0 && walk.redactedDepth === 0;
  // An open shadow root renders in place of the light DOM, which shows only through its slots.
  const children = renderedChildNodes(parent).filter(node => withText || node.nodeType === Node.ELEMENT_NODE);
  let text = '';
  for (const child of children) {
    if (child.nodeType === Node.TEXT_NODE) {
      text += child.textContent ?? '';
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) {
      continue;
    }
    if (withText && isPhrasing(child as Element, walk)) {
      text += phrasingText(child as Element, walk);
      continue;
    }
    nodes.push(...describeLooseText(text, looseText, walk));
    text = '';
    nodes.push(...(yield* descend(describeElement(child as Element, walk, owner))));
  }
  nodes.push(...describeLooseText(text, looseText, walk));
  return nodes;
}

function isPhrasing(element: Element, walk: Walk): boolean {
  return (
    PHRASING_TAGS.has(element.tagName.toLowerCase()) &&
    !resolveRole(element) &&
    !element.hasAttribute('title') &&
    !element.hasAttribute('aria-live') &&
    !element.hasAttribute(CLR_CONTEXT_REDACT_ATTRIBUTE) &&
    !hasElementContext(element) &&
    !hasAnnotation(element) &&
    !isLabel(element, walk) &&
    !element.matches(DESCRIBABLE_SELECTOR) &&
    !hasRendered(element, DESCRIBABLE_SELECTOR) &&
    !walk.extractors.some(extractor => element.matches(extractor.selector))
  );
}

function phrasingText(element: Element, walk: Walk): string {
  if (shouldSkipSubtree(element, walk) || isVisuallyHidden(element)) {
    return '';
  }
  return accessibleText(element, undefined, walk.excludeSelector, child => isExcludedRole(child, walk));
}

const MEANINGFUL_TEXT = /[\p{L}\p{N}]/u;

function describeLooseText(text: string, looseText: LooseText | undefined, walk: Walk): ClrComponentContext[] {
  if (!looseText || !MEANINGFUL_TEXT.test(text)) {
    return [];
  }
  const label = truncate(text, walk.options.maxTextLength);
  if (label === looseText.label) {
    return [];
  }
  return [{ type: 'text', label }];
}

interface FinishOptions {
  foreign?: boolean;
  published?: boolean;
}

/** Redaction is re-applied after merging published context, so a component cannot reinstate a withheld value. */
function finish(
  node: ClrComponentContext,
  element: Element,
  walk: Walk,
  { foreign = false, published = true }: FinishOptions = {}
): ClrComponentContext | null {
  const redacted = isRedacted(element, walk.redactedDepth > 0);
  // Published context is not merged inside a redacted region: it would carry the component's state straight out.
  let described = node;
  if (published) {
    described = redacted
      ? withoutOverriddenLabel(node, element, walk)
      : mergeElementContext(node, element, walk.options, annotationOf(element, walk));
  }
  if (walk.excludeTypes.has(described.type)) {
    return null;
  }
  // Published children are not walked, so excluded categories are dropped from them here.
  if (described.children && (foreign || described.children !== node.children)) {
    described = { ...described, children: withoutTypes(described.children, walk.excludeTypes) };
  }
  const unpruned = foreign || described !== node;

  if (redacted || described.state?.['redacted'] === true) {
    described = redactNode(described);
  }

  const pruned = pruneEmpty(described, { foreign: unpruned });
  if (published) {
    noteRef(pruned, element, walk);
  }
  if (!pruned.ref && isEmptyContainer(pruned)) {
    return null;
  }
  return pruned;
}

/** A container with no name, state or children tells an agent nothing, unlike a widget, whose role alone is news. */
function isEmptyContainer(node: ClrComponentContext): boolean {
  return EMPTY_CONTAINER_ROLES.has(node.type) && !node.label && !node.state && !node.children;
}

/** In a redacted region, a markup name the element overrides is dropped; both may be the withheld content. */
function withoutOverriddenLabel(node: ClrComponentContext, element: Element, walk: Walk): ClrComponentContext {
  // Reading the published label runs the whole callback, so only when there is a label to lose.
  if (node.label === undefined || typeof readClrElementContext(element, walk.options)?.label !== 'string') {
    return node;
  }
  const unnamed = { ...node };
  delete unnamed.label;
  return unnamed;
}

/** The element's annotation; on a view root or an ancestor of one, it describes the view instead. */
function annotationOf(element: Element, walk: Walk): Partial<ClrPublishedContext> | null {
  if (!hasAnnotation(element) || walk.viewRoots.some(root => containsAcrossShadow(element, root))) {
    return null;
  }
  return annotationContext(element);
}

/** The element a snapshot of the whole of `root` starts from. */
function topOf(root: ParentNode): Element[] {
  const top =
    root.nodeType === Node.DOCUMENT_NODE
      ? ((root as Document).body ?? (root as Document).documentElement)
      : (root as Element);
  return top ? [top] : [];
}

/** Whether a label read from content leaves the element out: only its resolved role counts, not any `role`. */
function isExcludedRole(element: Element, walk: Walk): boolean {
  const role = walk.excludeTypes.size ? resolveRole(element) : null;
  return !!role && walk.excludeTypes.has(role);
}

function listOf(node: ClrComponentContext | null): ClrComponentContext[] {
  return node ? [node] : [];
}

/**
 * Whether the element holds an excluded role the walk would otherwise show; with `renderedOnly`,
 * only one its own template renders (the grid in `clr-datagrid`).
 */
function holdsExcludedRole(
  element: Element,
  walk: Pick<Walk, 'excludeTypes' | 'excludeRoleCandidates' | 'excludeSelector'>,
  renderedOnly = false
): boolean {
  if (!walk.excludeRoleCandidates) {
    return false;
  }
  return queryRendered(element, walk.excludeRoleCandidates).some(descendant => {
    const role = resolveRole(descendant);
    return (
      !!role &&
      walk.excludeTypes.has(role) &&
      !isLeftOutAnyway(descendant, walk.excludeSelector) &&
      (!renderedOnly || isRenderedBy(descendant, element))
    );
  });
}

/** No custom element between them: a datagrid renders its grid, not the input in one of its cells. */
function isRenderedBy(descendant: Element, element: Element): boolean {
  let owner: Element | null = parentAcrossShadow(descendant);
  while (owner && owner !== element && !isCustomElementTag(owner)) {
    owner = parentAcrossShadow(owner);
  }
  return owner === element;
}

function isLeftOutAnyway(element: Element, excludeSelector: string): boolean {
  return (
    !!closestAcrossShadow(element, `[${CLR_CONTEXT_IGNORE_ATTRIBUTE}]`) ||
    (!!excludeSelector && !!closestAcrossShadow(element, excludeSelector))
  );
}

function shouldSkipSubtree(element: Element, walk: Walk): boolean {
  if (SKIPPED_TAGS.has(element.tagName.toLowerCase())) {
    return true;
  }
  if (hidesFromContext(element, walk.excludeSelector)) {
    return true;
  }
  // Only role-less text without controls folds into a description; page content can point
  // `aria-describedby` at any id.
  if (isDescription(element, walk) && !hasRendered(element, CONTROL_SELECTOR) && !resolveRole(element)) {
    return true;
  }
  return !isVisible(element);
}

/** Without empty fields; a foreign node's descendants too, since nothing pruned them as they were read. */
function pruneEmpty(context: ClrComponentContext, { foreign = false } = {}): ClrComponentContext {
  return foreign ? mapTree([context], prunedNode)[0] : prunedNode(context);
}

function prunedNode(context: ClrComponentContext): ClrComponentContext {
  const pruned: ClrComponentContext = { type: context.type };
  if (context.ref) {
    pruned.ref = context.ref;
  }
  if (context.element) {
    pruned.element = context.element;
  }
  if (context.label) {
    pruned.label = context.label;
  }
  if (context.state && Object.keys(context.state).length) {
    pruned.state = context.state;
  }
  if (context.children?.length) {
    pruned.children = context.children;
  }
  return pruned;
}

/**
 * Gives a writable node a ref and records its element; a node finished again for its host keeps the ref.
 * Nothing in a frame, a redacted region or a component that owns its contents gets one.
 */
function noteRef(node: ClrComponentContext, element: Element, walk: Walk): void {
  if (!walk.refs || walk.frameDepth > 0 || walk.redactedDepth > 0 || walk.mutatorDepth > 0) {
    return;
  }
  if (node.ref || WRITABLE_ROLES.has(node.type) || readElementMutator(element) !== null) {
    if (node.state?.['redacted'] === true) {
      return;
    }
    walk.refs.note(node, element);
  }
}

/** Folds a host's rendered part with the same role and name into the host, so the control is not listed twice. */
function foldRenderedControl(node: ClrComponentContext): ClrComponentContext {
  const children = node.children ?? [];
  const index = children.findIndex(
    child => child.type === node.type && child.label === node.label && WRITABLE_ROLES.has(child.type)
  );
  if (index < 0) {
    return node;
  }
  const part = children[index];
  children.splice(index, 1, ...(part.children ?? []));
  if (!children.length) {
    delete node.children;
  }
  return node;
}

function ownsContents(element: Element): boolean {
  return readElementMutator(element)?.ownsContents === true;
}
