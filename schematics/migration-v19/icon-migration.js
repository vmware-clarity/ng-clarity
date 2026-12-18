"use strict";
/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.REMOVED_ICON_SYMBOLS = void 0;
exports.renameInMarkup = renameInMarkup;
exports.renameInStyles = renameInStyles;
exports.renameInTypeScript = renameInTypeScript;
exports.replaceRemovedSymbols = replaceRemovedSymbols;
exports.migrateIcons = migrateIcons;
const ts = __importStar(require("typescript"));
const file_visitor_1 = require("../ng-update/utils/file-visitor");
/** Symbols removed in v19; the standalone `ClrIcon` replaces each of them. */
exports.REMOVED_ICON_SYMBOLS = ['ClrIconModule', 'ClrIconCustomTag', 'CdsIconCustomTag', 'CLR_ICON_DIRECTIVES'];
// `cds-icon` as a tag name in markup, including HTML-escaped code samples (`&lt;cds-icon`).
const TAG_RE = /(?<=<\/?|&lt;\/?)cds-icon(?![\w-])/g;
// `cds-icon` as an element selector. Not part of a longer name (`.cds-icon-item`, `--cds-icon-size`, `./cds-icon`),
// a class or id (`.cds-icon`, `#cds-icon`), an attribute selector (`[cds-icon]`) or a quoted path (`@use 'cds-icon'`).
const SELECTOR_RE = /(?<![\w$.#/@'"[-])cds-icon(?![\w-])/g;
// In a string literal the opening quote may come right before the selector: `querySelector('cds-icon')`.
const STRING_SELECTOR_RE = /(?<![\w$.#/@[-])cds-icon(?![\w-])/g;
const CLR_IMPORT_RE = /import\s*\{[^}]*\}\s*from\s*['"]@clr\/angular(?:\/icon)?['"];?\n?/g;
const ARRAY_RE = /\[[^[\]]*\]/g;
const REMOVED_SYMBOL = new RegExp(`\\b(?:${exports.REMOVED_ICON_SYMBOLS.join('|')})\\b`);
// A removed symbol, or a spread of one (`...CLR_ICON_DIRECTIVES`), anywhere in the file.
const REMOVED_SYMBOL_RE = new RegExp(`(?:\\.\\.\\.)?${REMOVED_SYMBOL.source}`, 'g');
// A `ClrIcon` entry of an import or array list; `ClrIcon as Alias` is a separate name and is kept.
const CLR_ICON_ENTRY = /\bClrIcon\b(?!\s+as\b)/;
/** Renames `<cds-icon>` tags in markup. Attribute values, such as `class="cds-icon"`, are left alone. */
function renameInMarkup(text) {
    return text.replace(TAG_RE, 'clr-icon');
}
/** Renames `cds-icon` element selectors in a stylesheet. */
function renameInStyles(text) {
    return text.replace(SELECTOR_RE, 'clr-icon');
}
/**
 * Renames `cds-icon` in the string literals of a TypeScript file: tags in inline templates and other markup
 * strings, element selectors in the rest (`querySelector('a > cds-icon')`, inline styles). Comments,
 * identifiers and `customElements` calls are left alone.
 */
function renameInTypeScript(text, fileName = 'file.ts') {
    if (!text.includes('cds-icon')) {
        return text;
    }
    const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const edits = [];
    const visit = (node) => {
        if (isStringPart(node) && !isCustomElementsArgument(node)) {
            const original = node.getText(source);
            const renamed = original.includes('<')
                ? renameInMarkup(original)
                : original.replace(STRING_SELECTOR_RE, 'clr-icon');
            if (renamed !== original) {
                edits.push({ start: node.getStart(source), end: node.getEnd(), text: renamed });
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(source);
    return edits.reduceRight((result, edit) => result.slice(0, edit.start) + edit.text + result.slice(edit.end), text);
}
/**
 * Replaces the removed icon symbols imported from `@clr/angular` with `ClrIcon`, then removes the `ClrIcon`
 * entries this repeats across the `@clr/angular` imports or within an array such as `imports: [...]`.
 */
function replaceRemovedSymbols(text) {
    const clrImports = text.match(CLR_IMPORT_RE) ?? [];
    if (!clrImports.some(statement => REMOVED_SYMBOL.test(statement))) {
        return text;
    }
    text = text.replace(REMOVED_SYMBOL_RE, 'ClrIcon');
    // The file's own imports share one ClrIcon; an import inside a string (a code sample) stands alone.
    const source = ts.createSourceFile('file.ts', text, ts.ScriptTarget.Latest);
    const importStarts = new Set(source.statements.filter(ts.isImportDeclaration).map(node => node.getStart(source)));
    let imported = false;
    text = text.replace(CLR_IMPORT_RE, (statement, offset) => {
        const isFileImport = importStarts.has(offset);
        const deduped = removeRepeatedClrIcon(statement, isFileImport && imported);
        imported || (imported = isFileImport && CLR_ICON_ENTRY.test(deduped));
        return /\{\s*\}/.test(deduped) ? '' : deduped;
    });
    return text.replace(ARRAY_RE, list => removeRepeatedClrIcon(list, false));
}
/** Removes the `ClrIcon` entries of a list after the first, or all of them when one is already imported. */
function removeRepeatedClrIcon(list, alreadyImported) {
    const positions = [...list.matchAll(new RegExp(CLR_ICON_ENTRY, 'g'))].map(match => match.index);
    const repeated = alreadyImported ? positions : positions.slice(1);
    return repeated.reduceRight((result, index) => removeEntry(result, index, 'ClrIcon'.length), list);
}
/** Removes a list entry with its separator: the comma before it, or the one after it for a first entry. */
function removeEntry(list, index, length) {
    const separatorBefore = /\s*,\s*$/.exec(list.slice(0, index));
    if (separatorBefore) {
        return list.slice(0, separatorBefore.index) + list.slice(index + length);
    }
    const separatorAfter = /^\s*,\s*/.exec(list.slice(index + length));
    return list.slice(0, index) + list.slice(index + length + (separatorAfter?.[0].length ?? 0));
}
function isStringPart(node) {
    return (ts.isStringLiteral(node) ||
        ts.isNoSubstitutionTemplateLiteral(node) ||
        ts.isTemplateHead(node) ||
        ts.isTemplateMiddle(node) ||
        ts.isTemplateTail(node));
}
/** `customElements.get('cds-icon')` and the like refer to the @cds/core web component, not to Clarity's. */
function isCustomElementsArgument(node) {
    const call = node.parent;
    return (ts.isCallExpression(call) &&
        ts.isPropertyAccessExpression(call.expression) &&
        call.expression.expression.getText() === 'customElements');
}
function migrateIcons() {
    return (tree, context) => {
        context.logger.info('  Migrating cds-icon to clr-icon and the removed icon symbols to ClrIcon');
        let updateCount = 0;
        (0, file_visitor_1.visitFiles)(tree, '**/*.{ts,html,css,scss,sass,less}', filePath => {
            const original = tree.read(filePath)?.toString('utf-8');
            if (!original || (!original.includes('cds-icon') && !REMOVED_SYMBOL.test(original))) {
                return;
            }
            let text;
            if (filePath.endsWith('.ts')) {
                text = replaceRemovedSymbols(renameInTypeScript(original, filePath));
            }
            else if (filePath.endsWith('.html')) {
                text = renameInMarkup(original);
            }
            else {
                text = renameInStyles(original);
            }
            if (text !== original) {
                tree.overwrite(filePath, text);
                updateCount++;
                context.logger.info(`    UPDATE ${filePath}`);
            }
        });
        context.logger.info(`  ${updateCount} file(s) updated.`);
    };
}
//# sourceMappingURL=icon-migration.js.map