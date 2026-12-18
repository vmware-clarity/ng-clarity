/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

/**
 * The TODO comments that the v19 migration adds where it cannot change the code itself.
 *
 * Markup and style texts can end up inside a TypeScript string (an inline template or style), so they contain no
 * quotes, backticks, backslashes or `${`.
 */

export const TODO_MARKER = 'TODO(@clr/angular v19):';

export const TOGGLE_NAV_TEXT =
  'ClrHeader.toggleNav() was removed. Use openNav(navLevel) to open a nav level and closeOpenNav() to close it.';

export const PROGRESS_FLASH_INPUT_TEXT =
  'clrFlash and clrFlashDanger were removed from clr-progress-bar. Show completion or failure with a text label or an alert next to the bar.';

export const PROGRESS_FLASH_CLASS_TEXT =
  'the flash and flash-danger progress bar classes were removed. Show completion or failure with a text label or an alert next to the bar.';

export const FILE_INPUT_CLASS_TEXT =
  'the legacy file input classes clr-file-wrapper and clr-file were removed. Use clr-file-input-container.';

export const SETTINGS_CLASS_TEXT =
  'the settings class of the header was renamed to header-actions. Rename it here if this selector styles a header.';

export const HEADING_TOKEN_TEXT = 'the heading typography tokens were removed. Use the headline or title tokens.';

export function removedHelperText(name: string): string {
  return `${name} was removed. It is no longer needed, remove this usage.`;
}

export function removedAnimationHelpersText(names: readonly string[]): string {
  return `${names.join(', ')} ${names.length === 1 ? 'was' : 'were'} removed. Use the CSS animation classes or animateHeight() from @clr/angular/utils, see the Update v18 to v19 guide.`;
}

export function tsTodo(text: string): string {
  return `// ${TODO_MARKER} ${text}`;
}

export function htmlTodo(text: string): string {
  return `<!-- ${TODO_MARKER} ${text} -->`;
}

export function cssTodo(text: string): string {
  return `/* ${TODO_MARKER} ${text} */`;
}
