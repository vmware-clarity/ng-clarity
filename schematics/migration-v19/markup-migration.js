"use strict";
/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.MARKUP_CANDIDATES = void 0;
exports.transformMarkup = transformMarkup;
const edits_1 = require("./edits");
const style_migration_1 = require("./style-migration");
const todos_1 = require("./todos");
const COMMENT_RE = /<!--[\s\S]*?-->/g;
const ATTRIBUTE_NAME = `[^\\s"'>/=]+`;
const ATTRIBUTE_VALUE = `"[^"]*"|'[^']*'|[^\\s"'=<>\`]+`;
const TAG_RE = new RegExp(`<([a-zA-Z][\\w-]*)((?:\\s+${ATTRIBUTE_NAME}(?:\\s*=\\s*(?:${ATTRIBUTE_VALUE}))?)*)\\s*/?>`, 'g');
const ATTRIBUTE_RE = new RegExp(`(${ATTRIBUTE_NAME})(?:\\s*=\\s*(${ATTRIBUTE_VALUE}))?`, 'g');
const FLASH_INPUT_RE = /^\[?(?:clrFlash|clrFlashDanger)\]?$/;
const SUB_NAV_CLASS_RE = /(?<![\w-])sub-nav(?![\w-])/g;
const SETTINGS_CLASS_RE = /(?<![\w-])settings(?![\w-])/g;
/** Strings that a template must contain for this migration to change it. */
exports.MARKUP_CANDIDATES = ['clrFlash', 'toggleNav', 'settings'];
/**
 * Migrates an Angular template:
 * - removes `clrFlash` and `clrFlashDanger` from `clr-progress-bar`, with a TODO,
 * - adds a TODO above elements that call `toggleNav()` on a `clr-header` reference,
 * - renames the `sub-nav` class to `subnav`, and `settings` to `header-actions` inside a header,
 * - adds a TODO above elements with a legacy file input class, a flash progress bar class or a heading token,
 * - renames the `-click` tokens to `-active`.
 *
 * @param inline The text is a single-line inline template, so TODO comments go directly before the element.
 */
function transformMarkup(text, inline = false) {
    const masked = text.replace(COMMENT_RE, comment => ' '.repeat(comment.length));
    const tags = parseTags(masked);
    const headerRanges = findHeaderRanges(masked, tags);
    const headerRefs = tags
        .filter(tag => tag.name === 'clr-header')
        .flatMap(tag => tag.attributes.map(attribute => /^(?:#|ref-)([\w$]+)$/.exec(attribute.name)?.[1]))
        .filter((name) => !!name);
    const toggleNavRes = headerRefs.map(ref => new RegExp(`(?<![\\w$.])${ref}\\s*\\.\\s*toggleNav\\s*\\(`));
    const edits = [];
    const todo = (tag, message) => {
        const comment = (0, todos_1.htmlTodo)(message);
        edits.push(!inline && (0, edits_1.startsLine)(text, tag.start)
            ? (0, edits_1.todoAboveLine)(text, tag.start, comment)
            : (0, edits_1.todoBefore)(text, tag.start, comment));
    };
    for (const tag of tags) {
        const values = tag.attributes.map(attribute => attribute.value ?? '');
        if (tag.name === 'clr-progress-bar') {
            const flashInputs = tag.attributes.filter(attribute => FLASH_INPUT_RE.test(attribute.name));
            if (flashInputs.length) {
                todo(tag, todos_1.PROGRESS_FLASH_INPUT_TEXT);
                edits.push(...flashInputs.map(attribute => removeAttribute(text, attribute)));
            }
        }
        if (values.some(value => toggleNavRes.some(regex => regex.test(value)))) {
            todo(tag, todos_1.TOGGLE_NAV_TEXT);
        }
        const inHeader = headerRanges.some(([start, end]) => tag.start >= start && tag.start < end);
        for (const attribute of tag.attributes) {
            if (attribute.name === 'class' && attribute.value !== undefined) {
                edits.push(...renameClass(attribute, SUB_NAV_CLASS_RE, 'subnav'));
                if (inHeader) {
                    edits.push(...renameClass(attribute, SETTINGS_CLASS_RE, 'header-actions'));
                }
            }
            else if (attribute.name === '[class.sub-nav]' || (inHeader && attribute.name === '[class.settings]')) {
                const renamed = attribute.name === '[class.sub-nav]' ? '[class.subnav]' : '[class.header-actions]';
                edits.push({ start: attribute.start, end: attribute.start + attribute.name.length, text: renamed });
            }
        }
        const classes = tag.attributes.find(attribute => attribute.name === 'class')?.value?.split(/\s+/) ?? [];
        if (classes.includes('clr-file-wrapper') || classes.includes('clr-file')) {
            todo(tag, todos_1.FILE_INPUT_CLASS_TEXT);
        }
        if (classes.includes('progress') && (classes.includes('flash') || classes.includes('flash-danger'))) {
            todo(tag, todos_1.PROGRESS_FLASH_CLASS_TEXT);
        }
        if (values.some(style_migration_1.usesHeadingToken)) {
            todo(tag, todos_1.HEADING_TOKEN_TEXT);
        }
    }
    return (0, style_migration_1.renameTokens)((0, edits_1.applyEdits)(text, edits));
}
/** The opening tags of the text, with its HTML comments masked. */
function parseTags(masked) {
    return [...masked.matchAll(TAG_RE)].map(match => {
        const start = match.index;
        const attributesStart = start + 1 + match[1].length;
        const attributes = [...match[2].matchAll(ATTRIBUTE_RE)].map(attribute => {
            const attributeStart = attributesStart + attribute.index;
            const raw = attribute[2];
            const quoted = raw !== undefined && /^["']/.test(raw);
            return {
                name: attribute[1],
                value: raw === undefined ? undefined : quoted ? raw.slice(1, -1) : raw,
                valueStart: raw === undefined ? -1 : attributeStart + attribute[0].length - raw.length + (quoted ? 1 : 0),
                start: attributeStart,
                end: attributeStart + attribute[0].length,
            };
        });
        return { name: match[1].toLowerCase(), start, end: start + match[0].length, attributes };
    });
}
/**
 * The ranges between the opening and closing tags of the headers: `clr-header`, `header` and elements with the `header`
 * class, which v18 styled with `header .settings, .header .settings`.
 */
function findHeaderRanges(masked, tags) {
    return tags
        .filter(tag => tag.name === 'clr-header' ||
        tag.name === 'header' ||
        tag.attributes.some(attribute => attribute.name === 'class' && /(?<![\w-])header(?![\w-])/.test(attribute.value ?? '')))
        .map(tag => [tag.end, closingTagStart(masked, tag)]);
}
/** The position of the tag that closes `tag`, skipping nested elements with the same name. */
function closingTagStart(masked, tag) {
    let depth = 1;
    for (const match of masked.slice(tag.end).matchAll(new RegExp(`<(/?)${tag.name}(?![\\w-])`, 'gi'))) {
        depth += match[1] ? -1 : 1;
        if (depth === 0) {
            return tag.end + match.index;
        }
    }
    return masked.length;
}
/** Removes an attribute and the whitespace before it. */
function removeAttribute(text, attribute) {
    let start = attribute.start;
    while (start > 0 && /\s/.test(text[start - 1])) {
        start--;
    }
    return { start, end: attribute.end, text: '' };
}
function renameClass(attribute, regex, name) {
    return [...(attribute.value ?? '').matchAll(regex)].map(match => ({
        start: attribute.valueStart + match.index,
        end: attribute.valueStart + match.index + match[0].length,
        text: name,
    }));
}
//# sourceMappingURL=markup-migration.js.map