/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { booleanAttribute, Directive, input } from '@angular/core';

/**
 * Marks an element whose value, and everything inside it, never appears in a snapshot.
 * The element is still described, so an agent knows the value is withheld rather than absent.
 * In a template, prefer the `clrContextRedact` directive, which sets it.
 */
export const CLR_CONTEXT_REDACT_ATTRIBUTE = 'data-clr-context-redact';

/**
 * Elements carrying this attribute, and everything inside them, are invisible to the engine.
 * In a template, prefer the `clrContextIgnore` directive, which sets it.
 */
export const CLR_CONTEXT_IGNORE_ATTRIBUTE = 'data-clr-context-ignore';

/**
 * An editing host; what it holds is user input, never text to read into a name.
 * @internal
 */
export const CLR_CONTEXT_EDITING_HOST_SELECTOR = '[contenteditable]:not([contenteditable="false" i])';

/**
 * Whether the element is hidden from page-context tooling: `hidden`, `aria-hidden="true"`, `inert` or marked `ignore`.
 * @internal
 */
export function isContextHidden(element: Element): boolean {
  return element.matches(`[hidden], [aria-hidden="true"], [inert], [${CLR_CONTEXT_IGNORE_ATTRIBUTE}]`);
}

/**
 * Hides the element and everything inside it from AI page context, by setting `data-clr-context-ignore`.
 * Put it on UI that consumes context, such as a chat panel, to avoid feedback loops.
 *
 * @experimental
 * @beta
 */
@Directive({
  selector: '[clrContextIgnore]',
  host: { '[attr.data-clr-context-ignore]': 'clrContextIgnore() ? "" : null' },
})
export class ClrContextIgnore {
  /** `false` lifts the mark, such as `[clrContextIgnore]="isInternal(item)"` on one item of a list. */
  readonly clrContextIgnore = input(true, { transform: booleanAttribute });
}

/**
 * Withholds the values and text of the element and everything inside it from AI page context, by setting
 * `data-clr-context-redact`. The element is still described, so an agent knows the value is withheld.
 *
 * @experimental
 * @beta
 */
@Directive({
  selector: '[clrContextRedact]',
  host: { '[attr.data-clr-context-redact]': 'clrContextRedact() ? "" : null' },
})
export class ClrContextRedact {
  /** `false` lifts the mark, such as `[clrContextRedact]="account.private"` on one row of a grid. */
  readonly clrContextRedact = input(true, { transform: booleanAttribute });
}
