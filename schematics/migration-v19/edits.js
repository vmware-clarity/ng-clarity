"use strict";
/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyEdits = applyEdits;
exports.lineStartOf = lineStartOf;
exports.startsLine = startsLine;
exports.todoAboveLine = todoAboveLine;
exports.todoBefore = todoBefore;
exports.todoAtStart = todoAtStart;
const todos_1 = require("./todos");
/**
 * Applies the edits to the text. Identical edits are applied once, and an edit that overlaps one already applied is
 * skipped. Insertions at the same position keep their order.
 */
function applyEdits(text, edits) {
    const unique = edits.filter((edit, index) => !!edit &&
        edits.findIndex(other => other?.start === edit.start && other.end === edit.end && other.text === edit.text) ===
            index);
    const ordered = unique
        .map((edit, index) => ({ edit, index }))
        .sort((a, b) => b.edit.start - a.edit.start || b.edit.end - a.edit.end || b.index - a.index);
    let result = text;
    let appliedStart = Infinity;
    for (const { edit } of ordered) {
        if (edit.end > appliedStart) {
            continue;
        }
        result = result.slice(0, edit.start) + edit.text + result.slice(edit.end);
        appliedStart = edit.start;
    }
    return result;
}
function lineStartOf(text, position) {
    return text.lastIndexOf('\n', position - 1) + 1;
}
/** Whether only spaces and tabs come before `position` on its line. */
function startsLine(text, position) {
    return /^[ \t]*$/.test(text.slice(lineStartOf(text, position), position));
}
/**
 * Puts `comment` on its own line above the line that contains `position`, with the indentation and the line ending of
 * that line.
 */
function todoAboveLine(text, position, comment) {
    const lineStart = lineStartOf(text, position);
    if (todoLinesAbove(text, lineStart).includes(comment)) {
        return undefined;
    }
    const indent = /^[ \t]*/.exec(text.slice(lineStart))?.[0] ?? '';
    const lineEnd = text.indexOf('\n', lineStart);
    const newline = text[lineEnd - 1] === '\r' ? '\r\n' : '\n';
    return { start: lineStart, end: lineStart, text: `${indent}${comment}${newline}` };
}
/** Puts `comment` directly before `position`, unless it is already among the TODO comments right before it. */
function todoBefore(text, position, comment, separator = '') {
    let end = position;
    for (;;) {
        const before = text.slice(0, end).trimEnd();
        const start = before.endsWith('-->')
            ? before.lastIndexOf('<!--')
            : before.endsWith('*/')
                ? before.lastIndexOf('/*')
                : -1;
        const previous = start < 0 ? '' : before.slice(start);
        if (!previous.includes(todos_1.TODO_MARKER)) {
            break;
        }
        if (previous === comment) {
            return undefined;
        }
        end = start;
    }
    return { start: position, end: position, text: `${comment}${separator}` };
}
/** Puts `comment` at the start of the text, unless it is already among the TODO comments the text starts with. */
function todoAtStart(text, comment, separator = ' ') {
    let rest = text;
    for (;;) {
        rest = rest.trimStart();
        const end = rest.startsWith('<!--') ? rest.indexOf('-->') + 3 : rest.startsWith('/*') ? rest.indexOf('*/') + 2 : 0;
        const next = rest.slice(0, end);
        if (end <= 2 || !next.includes(todos_1.TODO_MARKER)) {
            break;
        }
        if (next === comment) {
            return undefined;
        }
        rest = rest.slice(end);
    }
    return { start: 0, end: 0, text: `${comment}${separator}` };
}
/** The TODO comment lines directly above the line that starts at `lineStart`. */
function todoLinesAbove(text, lineStart) {
    const lines = [];
    let end = lineStart - 1;
    while (end >= 0) {
        const start = text.lastIndexOf('\n', end - 1) + 1;
        const line = text.slice(start, end).trim();
        if (!line.includes(todos_1.TODO_MARKER)) {
            break;
        }
        lines.push(line);
        end = start - 1;
    }
    return lines;
}
//# sourceMappingURL=edits.js.map