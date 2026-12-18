"use strict";
/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.STYLE_CANDIDATES = void 0;
exports.renameTokens = renameTokens;
exports.usesHeadingToken = usesHeadingToken;
exports.transformStyles = transformStyles;
const edits_1 = require("./edits");
const todos_1 = require("./todos");
// The -click interaction tokens and their Sass variables. Their values were the same as the -active ones in the light
// and dark themes.
const CLICK_TOKEN_RE = /(--|\$)cds-alias-object-interaction-(info|success|warning|danger|neutral|inverse)-click(?![\w-])/g;
// Every .sub-nav selector shared its rules with .subnav.
const SUB_NAV_SELECTOR_RE = /\.sub-nav(?![\w-])/g;
// v18 styled `header .settings, .header .settings` like .header-actions. The markup migration renames the class inside
// headers, so a selector with a header before .settings is renamed too.
const HEADER_SELECTOR = '(?<![\\w-])(?:clr-header|header|\\.header)(?![\\w-])';
const HEADER_SETTINGS_SELECTOR_RE = new RegExp(`(${HEADER_SELECTOR}[^{};,]*?)\\.settings(?![\\w-])`, 'g');
const HEADER_SELECTOR_RE = new RegExp(HEADER_SELECTOR);
const SETTINGS_SELECTOR_RE = /\.settings(?![\w-])/;
const BLOCK_COMMENT_RE = /\/\*[\s\S]*?\*\//g;
const HEADING_TOKEN_RE = /(?:--|\$)(?:cds-alias-typography-heading-[\w-]+|clr-base-typography-font-size-heading(?![\w-]))/;
const FILE_INPUT_SELECTOR_RE = /\.clr-file(?:-wrapper)?(?![\w-])/;
const PROGRESS_FLASH_SELECTOR_RE = /\.progress\.flash(?:-danger)?(?![\w-])|\.flash(?:-danger)?\.progress(?![\w-])/;
const STYLE_TODOS = [
    { regex: HEADING_TOKEN_RE, comment: (0, todos_1.cssTodo)(todos_1.HEADING_TOKEN_TEXT) },
    { regex: FILE_INPUT_SELECTOR_RE, comment: (0, todos_1.cssTodo)(todos_1.FILE_INPUT_CLASS_TEXT) },
    { regex: PROGRESS_FLASH_SELECTOR_RE, comment: (0, todos_1.cssTodo)(todos_1.PROGRESS_FLASH_CLASS_TEXT) },
];
/** Strings that a stylesheet, template or TypeScript file must contain for this migration to change it. */
exports.STYLE_CANDIDATES = [
    '-click',
    'typography-heading',
    'font-size-heading',
    'sub-nav',
    'settings',
    'clr-file',
    'flash',
];
/** Renames the removed `-click` interaction tokens to `-active`. */
function renameTokens(text) {
    return text.replace(CLICK_TOKEN_RE, '$1cds-alias-object-interaction-$2-active');
}
/** Whether the text uses one of the removed heading typography tokens. */
function usesHeadingToken(text) {
    return HEADING_TOKEN_RE.test(text);
}
/**
 * Migrates a stylesheet: renames the `-click` tokens, `.sub-nav` selectors and `.settings` selectors after a header,
 * and adds a TODO above lines that use a removed heading token, legacy file input class or flash progress bar class,
 * and above other `.settings` selectors of a stylesheet that styles headers.
 *
 * @param inline The text is a single-line inline style, so the TODO comments go at its start.
 */
function transformStyles(text, inline = false) {
    text = renameTokens(text)
        .replace(SUB_NAV_SELECTOR_RE, '.subnav')
        .replace(HEADER_SETTINGS_SELECTOR_RE, '$1.header-actions');
    // TODO comments go outside block comments: a TODO inside one would end it early.
    const masked = text.replace(BLOCK_COMMENT_RE, comment => comment.replace(/[^\n]/g, ' '));
    const todos = HEADER_SELECTOR_RE.test(masked)
        ? [...STYLE_TODOS, { regex: SETTINGS_SELECTOR_RE, comment: (0, todos_1.cssTodo)(todos_1.SETTINGS_CLASS_TEXT) }]
        : STYLE_TODOS;
    const edits = [];
    if (inline) {
        for (const { regex, comment } of todos) {
            if (regex.test(masked)) {
                edits.push((0, edits_1.todoAtStart)(text, comment));
            }
        }
    }
    else {
        let lineStart = 0;
        for (const line of masked.split('\n')) {
            if (!line.includes(todos_1.TODO_MARKER)) {
                for (const { regex, comment } of todos) {
                    if (regex.test(line)) {
                        edits.push((0, edits_1.todoAboveLine)(text, lineStart, comment));
                    }
                }
            }
            lineStart += line.length + 1;
        }
    }
    return (0, edits_1.applyEdits)(text, edits);
}
//# sourceMappingURL=style-migration.js.map