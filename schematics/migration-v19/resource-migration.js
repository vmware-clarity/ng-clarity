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
exports.transformInlineResources = transformInlineResources;
exports.migrateResources = migrateResources;
const ts = __importStar(require("typescript"));
const edits_1 = require("./edits");
const markup_migration_1 = require("./markup-migration");
const style_migration_1 = require("./style-migration");
const file_visitor_1 = require("../ng-update/utils/file-visitor");
const CANDIDATES = [...markup_migration_1.MARKUP_CANDIDATES, ...style_migration_1.STYLE_CANDIDATES];
/**
 * Migrates the inline templates and styles of `@Component` decorators, and renames the `-click` tokens in the other
 * strings of a TypeScript file. Templates with `${...}` substitutions are left alone.
 */
function transformInlineResources(text, fileName = 'file.ts') {
    if (!CANDIDATES.some(candidate => text.includes(candidate))) {
        return text;
    }
    const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const edits = [];
    const resources = new Set();
    const replaceContent = (literal, transform) => {
        resources.add(literal);
        const start = literal.getStart(source) + 1;
        const end = literal.getEnd() - 1;
        const content = text.slice(start, end);
        const inline = !(ts.isNoSubstitutionTemplateLiteral(literal) && content.includes('\n'));
        const updated = transform(content, inline);
        if (updated !== content) {
            edits.push({ start, end, text: updated });
        }
    };
    const visit = (node) => {
        if (ts.isDecorator(node)) {
            for (const property of componentMetadata(node)) {
                const name = property.name.getText(source).replace(/['"]/g, '');
                const value = property.initializer;
                if (name === 'template' && isPlainString(value)) {
                    replaceContent(value, markup_migration_1.transformMarkup);
                }
                else if (name === 'styles') {
                    const literals = ts.isArrayLiteralExpression(value) ? [...value.elements] : [value];
                    literals.filter(isPlainString).forEach(literal => replaceContent(literal, style_migration_1.transformStyles));
                }
            }
        }
        else if (isPlainString(node) && !resources.has(node)) {
            const content = node.getText(source);
            const renamed = (0, style_migration_1.renameTokens)(content);
            if (renamed !== content) {
                edits.push({ start: node.getStart(source), end: node.getEnd(), text: renamed });
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(source);
    return (0, edits_1.applyEdits)(text, edits);
}
/** Migrates templates, stylesheets and the inline templates and styles of TypeScript files. */
function migrateResources() {
    return (tree, context) => {
        context.logger.info('  Migrating templates and styles');
        let updateCount = 0;
        (0, file_visitor_1.visitFiles)(tree, '**/*.{ts,html,css,scss,sass,less}', filePath => {
            const original = tree.read(filePath)?.toString('utf-8');
            if (!original || !CANDIDATES.some(candidate => original.includes(candidate))) {
                return;
            }
            const updated = filePath.endsWith('.ts')
                ? transformInlineResources(original, filePath)
                : filePath.endsWith('.html')
                    ? (0, markup_migration_1.transformMarkup)(original)
                    : (0, style_migration_1.transformStyles)(original);
            if (updated !== original) {
                tree.overwrite(filePath, updated);
                updateCount++;
                context.logger.info(`    UPDATE ${filePath}`);
            }
        });
        context.logger.info(`  ${updateCount} file(s) updated.`);
    };
}
function isPlainString(node) {
    return ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
}
/** The properties of the object passed to a `@Component(...)` decorator. */
function componentMetadata(decorator) {
    const call = decorator.expression;
    if (!ts.isCallExpression(call) || !ts.isIdentifier(call.expression) || call.expression.text !== 'Component') {
        return [];
    }
    const metadata = call.arguments[0];
    return metadata && ts.isObjectLiteralExpression(metadata) ? metadata.properties.filter(ts.isPropertyAssignment) : [];
}
//# sourceMappingURL=resource-migration.js.map