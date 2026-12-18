/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { applyEdits, TextEdit, todoAboveLine, todoAtStart } from './edits';
import { cssTodo, FILE_INPUT_CLASS_TEXT, HEADING_TOKEN_TEXT, PROGRESS_FLASH_CLASS_TEXT, TODO_MARKER } from './todos';

// The -click interaction tokens and their Sass variables. Their values were the same as the -active ones in the light
// and dark themes.
const CLICK_TOKEN_RE =
  /(--|\$)cds-alias-object-interaction-(info|success|warning|danger|neutral|inverse)-click(?![\w-])/g;

// Every .sub-nav selector shared its rules with .subnav.
const SUB_NAV_SELECTOR_RE = /\.sub-nav(?![\w-])/g;

const HEADING_TOKEN_RE =
  /(?:--|\$)(?:cds-alias-typography-heading-[\w-]+|clr-base-typography-font-size-heading(?![\w-]))/;
const FILE_INPUT_SELECTOR_RE = /\.clr-file(?:-wrapper)?(?![\w-])/;
const PROGRESS_FLASH_SELECTOR_RE = /\.progress\.flash(?:-danger)?(?![\w-])|\.flash(?:-danger)?\.progress(?![\w-])/;

const STYLE_TODOS: readonly { regex: RegExp; comment: string }[] = [
  { regex: HEADING_TOKEN_RE, comment: cssTodo(HEADING_TOKEN_TEXT) },
  { regex: FILE_INPUT_SELECTOR_RE, comment: cssTodo(FILE_INPUT_CLASS_TEXT) },
  { regex: PROGRESS_FLASH_SELECTOR_RE, comment: cssTodo(PROGRESS_FLASH_CLASS_TEXT) },
];

/** Strings that a stylesheet, template or TypeScript file must contain for this migration to change it. */
export const STYLE_CANDIDATES: readonly string[] = [
  '-click',
  'typography-heading',
  'font-size-heading',
  'sub-nav',
  'clr-file',
  'flash',
];

/** Renames the removed `-click` interaction tokens to `-active`. */
export function renameTokens(text: string): string {
  return text.replace(CLICK_TOKEN_RE, '$1cds-alias-object-interaction-$2-active');
}

/** Whether the text uses one of the removed heading typography tokens. */
export function usesHeadingToken(text: string): boolean {
  return HEADING_TOKEN_RE.test(text);
}

/**
 * Migrates a stylesheet: renames the `-click` tokens and `.sub-nav` selectors, and adds a TODO above lines that use a
 * removed heading token, legacy file input class or flash progress bar class.
 *
 * @param inline The text is a single-line inline style, so the TODO comments go at its start.
 */
export function transformStyles(text: string, inline = false): string {
  text = renameTokens(text).replace(SUB_NAV_SELECTOR_RE, '.subnav');

  const edits: (TextEdit | undefined)[] = [];
  if (inline) {
    for (const { regex, comment } of STYLE_TODOS) {
      if (regex.test(text)) {
        edits.push(todoAtStart(text, comment));
      }
    }
  } else {
    let lineStart = 0;
    for (const line of text.split('\n')) {
      if (!line.includes(TODO_MARKER)) {
        for (const { regex, comment } of STYLE_TODOS) {
          if (regex.test(line)) {
            edits.push(todoAboveLine(text, lineStart, comment));
          }
        }
      }
      lineStart += line.length + 1;
    }
  }

  return applyEdits(text, edits);
}
