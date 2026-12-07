/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

function withRole(...roles: string[]): string[] {
  return roles.map(role => `[role="${role}"]`);
}

/** What a user acts on; its text is not part of the surrounding name. */
export const ACTION_SELECTOR = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  '[contenteditable]',
  ...withRole(
    'button',
    'link',
    'checkbox',
    'radio',
    'switch',
    'textbox',
    'searchbox',
    'combobox',
    'listbox',
    'menu',
    'menuitem',
    'tab',
    'slider',
    'spinbutton'
  ),
].join(', ');

/** An action, or anything else focusable or interactive; a described-by target holding one is real content. */
export const CONTROL_SELECTOR = [
  ACTION_SELECTOR,
  '[tabindex]',
  ...withRole('option', 'treeitem', 'grid', 'table', 'dialog', 'alertdialog'),
].join(', ');

/** Anything the walk would describe as a node of its own. */
export const DESCRIBABLE_SELECTOR = `[role], ${CONTROL_SELECTOR}, img, svg, iframe, frame, [aria-label], [aria-labelledby]`;

/** Only a dialog that says it is modal; a non-modal dialog or side panel leaves the page in use. */
export const MODAL_SELECTOR =
  '[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"], dialog:modal';

/** Fallback for browsers without `:modal`: any open `<dialog>` counts as modal. */
export const LEGACY_MODAL_SELECTOR =
  '[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"], dialog[open]';

/** Only a page-level `<header>`/`<footer>` is a landmark, per HTML-AAM. */
export const SECTIONING_SELECTOR = 'article, aside, main, nav, section';

/** HTML sectioning content, which scopes an `aside`; `main` is not part of it. */
export const SECTIONING_CONTENT_SELECTOR = 'article, aside, nav, section';
