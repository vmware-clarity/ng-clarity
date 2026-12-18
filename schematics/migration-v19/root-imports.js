"use strict";
/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.NAMESPACE_IMPORT_TODO = void 0;
exports.migrateRootImports = migrateRootImports;
exports.hasRootReference = hasRootReference;
const root_import_map_generated_1 = require("./root-import-map.generated");
exports.NAMESPACE_IMPORT_TODO = '// TODO(@clr/angular v19): importing from the @clr/angular root is deprecated. Import each symbol from its entry point.';
const ROOT = '@clr/angular';
// `import { ... } from '@clr/angular'`, `import type { ... }` and `export { ... } from '@clr/angular'`, on one or
// more lines. The list can't contain `}`, so it ends at the first closing brace.
const NAMED_ROOT_IMPORT_REGEX = /^([ \t]*)(import|export)(\s+type)?\s*\{([^}]*)\}\s*from\s*(['"])@clr\/angular\5[ \t]*;?/gm;
// The same for the entry points, e.g. '@clr/angular/modal'.
const NAMED_ENTRY_POINT_IMPORT_REGEX = /^([ \t]*)(import|export)(\s+type)?(\s*\{)([^}]*)(\}\s*from\s*(['"])(@clr\/angular\/[^'"]+)\7)/gm;
const NAMESPACE_ROOT_IMPORT_REGEX = /^([ \t]*)import\s+\*\s+as\s+\w+\s+from\s*(['"])@clr\/angular\2/m;
const ROOT_SPECIFIER_REGEX = /(['"])@clr\/angular\1/;
// Replaces a root import whose names all moved into other imports, so that its line can be removed.
const REMOVED = '\u0000clr-removed-import\u0000';
const REMOVED_LINE_REGEX = new RegExp(`^[ \\t]*${REMOVED}(\\r?\\n)?`, 'gm');
function parseSpecifiers(list) {
    return list
        .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
}
// `type Foo as Bar` -> `Foo`.
function nameOf(specifier) {
    return specifier.replace(/^type\s+/, '').split(/\s+as\s+/)[0];
}
/**
 * Marks which characters of the text are code, as opposed to comments, strings and the text of template literals,
 * which can hold code examples. `${...}` expressions in template literals are code. Regular expression literals
 * aren't recognized; a quote in one ends at the end of its line at the latest.
 */
function codeMask(text) {
    const code = new Uint8Array(text.length);
    // One entry per open template literal: the `{` depth inside its current `${...}` expression.
    const templates = [];
    let inTemplateText = false;
    let i = 0;
    while (i < text.length) {
        const char = text[i];
        const next = text[i + 1];
        if (inTemplateText) {
            if (char === '\\') {
                i += 2;
            }
            else if (char === '`') {
                templates.pop();
                inTemplateText = false;
                i++;
            }
            else if (char === '$' && next === '{') {
                inTemplateText = false;
                i += 2;
            }
            else {
                i++;
            }
        }
        else if (char === '/' && next === '/') {
            i = text.indexOf('\n', i);
            i = i === -1 ? text.length : i;
        }
        else if (char === '/' && next === '*') {
            i = text.indexOf('*/', i + 2);
            i = i === -1 ? text.length : i + 2;
        }
        else if (char === "'" || char === '"') {
            i++;
            while (i < text.length && text[i] !== char && text[i] !== '\n') {
                i += text[i] === '\\' ? 2 : 1;
            }
            i++;
        }
        else if (char === '`') {
            templates.push(0);
            inTemplateText = true;
            i++;
        }
        else {
            if (templates.length && char === '{') {
                templates[templates.length - 1]++;
            }
            else if (templates.length && char === '}') {
                if (templates[templates.length - 1] === 0) {
                    inTemplateText = true;
                }
                else {
                    templates[templates.length - 1]--;
                }
            }
            code[i] = 1;
            i++;
        }
    }
    return code;
}
// Imports and re-exports only merge with the same keyword and the same `type` form.
function importKey(keyword, typeOnly, target) {
    return `${keyword}${typeOnly ? ' type' : ''} ${target}`;
}
/**
 * Moves named imports and re-exports from the '@clr/angular' root to the entry points that own them.
 * Names the map doesn't know (`ClarityModule`) stay on the root. Names whose entry point the file already imports
 * from are added to that import. Only imports in code are merged; imports in comments and strings, such as code
 * examples, are rewritten where they are.
 */
function migrateRootImports(text, map = root_import_map_generated_1.ROOT_IMPORT_MAP) {
    if (!text.includes(ROOT)) {
        return text;
    }
    const eol = text.includes('\r\n') ? '\r\n' : '\n';
    let code = codeMask(text);
    const existing = new Set([...text.matchAll(NAMED_ENTRY_POINT_IMPORT_REGEX)]
        .filter(({ 1: indent, index }) => code[index + indent.length])
        .map(([, , keyword, typeOnly, , , , , target]) => importKey(keyword, typeOnly, target)));
    const emitted = new Set();
    // Names to add to the first import of the key, which is an existing import or one emitted below.
    const pending = new Map();
    text = text.replace(NAMED_ROOT_IMPORT_REGEX, (match, indent, keyword, typeOnly, list, quote, offset) => {
        const inCode = code[offset + indent.length] === 1;
        const specifiers = parseSpecifiers(list);
        if (!specifiers.length) {
            return match;
        }
        const groups = new Map();
        for (const specifier of specifiers) {
            const name = nameOf(specifier);
            const target = Object.prototype.hasOwnProperty.call(map, name) ? map[name] : ROOT;
            groups.set(target, [...(groups.get(target) ?? []), specifier]);
        }
        if (groups.size === 1 && groups.has(ROOT)) {
            return match;
        }
        const lines = [];
        for (const [target, names] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
            const key = importKey(keyword, typeOnly, target);
            if (inCode && target !== ROOT && (existing.has(key) || emitted.has(key))) {
                pending.set(key, [...(pending.get(key) ?? []), ...names]);
                continue;
            }
            if (inCode) {
                emitted.add(key);
            }
            lines.push(`${indent}${keyword}${typeOnly ?? ''} { ${names.join(', ')} } from ${quote}${target}${quote};`);
        }
        return lines.length ? lines.join(eol) : REMOVED;
    });
    if (pending.size) {
        code = codeMask(text);
        text = text.replace(NAMED_ENTRY_POINT_IMPORT_REGEX, (match, indent, keyword, typeOnly, open, list, rest, _quote, target, offset) => {
            const key = importKey(keyword, typeOnly, target);
            if (!code[offset + indent.length] || !pending.has(key)) {
                return match;
            }
            const present = new Set(parseSpecifiers(list));
            const names = [...new Set(pending.get(key))].filter(name => !present.has(name));
            pending.delete(key);
            if (!names.length) {
                return match;
            }
            // Added at the start of the list, so that a trailing comment or comma in the list stays as it is.
            const multiLine = /\r?\n/.test(list);
            const itemIndent = /\n([ \t]*)\S/.exec(list)?.[1] ?? '';
            const added = multiLine
                ? names.map(name => `${eol}${itemIndent}${name},`).join('')
                : ` ${names.join(', ')}${list.trim() ? ',' : ' '}`;
            return `${indent}${keyword}${typeOnly ?? ''}${open}${added}${list}${rest}`;
        });
    }
    text = text.replace(REMOVED_LINE_REGEX, '');
    if (!text.includes(exports.NAMESPACE_IMPORT_TODO)) {
        text = text.replace(NAMESPACE_ROOT_IMPORT_REGEX, (match, indent) => `${indent}${exports.NAMESPACE_IMPORT_TODO}${eol}${match}`);
    }
    return text;
}
/**
 * Whether the text still references the '@clr/angular' root outside imports that hold only `ClarityModule`, which
 * get their own TODO. This covers what `migrateRootImports` can't rewrite: `export * from '@clr/angular'`,
 * `import('@clr/angular')`, namespace imports, lists with a `}` in a comment, and names that stay on the root.
 */
function hasRootReference(text) {
    if (!text.includes(ROOT)) {
        return false;
    }
    const rest = text.replace(NAMED_ROOT_IMPORT_REGEX, (match, _indent, _keyword, _typeOnly, list) => {
        const names = parseSpecifiers(list).map(nameOf);
        return names.length && names.every(name => name === 'ClarityModule') ? '' : match;
    });
    return ROOT_SPECIFIER_REGEX.test(rest);
}
//# sourceMappingURL=root-imports.js.map