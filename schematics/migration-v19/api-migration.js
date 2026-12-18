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
exports.migrateApi = migrateApi;
const ts = __importStar(require("typescript"));
const api_changes_1 = require("./api-changes");
const clarity_classes_1 = require("./clarity-classes");
const edits_1 = require("./edits");
const program_1 = require("./program");
const todos_1 = require("./todos");
const file_visitor_1 = require("../ng-update/utils/file-visitor");
const LIFECYCLE_METHODS = new Set(Object.values(api_changes_1.REMOVED_LIFECYCLE_METHODS).flat());
const HELPERS = new Set(api_changes_1.REMOVED_HELPERS);
const ANIMATION_HELPERS = new Set(api_changes_1.REMOVED_ANIMATION_HELPERS);
const CLARITY_NAMES = [
    ...Object.keys(api_changes_1.CONSTRUCTOR_CHANGES),
    ...Object.keys(api_changes_1.REMOVED_LIFECYCLE_METHODS),
    ...api_changes_1.REMOVED_HELPERS,
    ...api_changes_1.REMOVED_ANIMATION_HELPERS,
];
/**
 * Whether a file may use a changed API. A file that subclasses a Clarity class through an application class does not
 * mention Clarity, but calls `super.ng...()`.
 */
function isCandidate(text) {
    return ((text.includes('@clr/angular') && CLARITY_NAMES.some(name => text.includes(name))) ||
        text.includes('super.ng') ||
        text.includes('toggleNav'));
}
/**
 * Migrates the TypeScript API changes of v19:
 * - removes the constructor arguments that Clarity classes no longer take,
 * - removes `super` calls to lifecycle methods that Clarity classes no longer have,
 * - adds a TODO above `ClrHeader.toggleNav()` calls,
 * - removes the change detection helpers, or adds a TODO where they are used outside an array,
 * - adds a TODO above imports of the removed animation helpers.
 */
function migrateApi() {
    return (tree, context) => {
        context.logger.info('  Migrating removed and changed TypeScript APIs');
        const files = [];
        (0, file_visitor_1.visitFiles)(tree, '**/*.ts', filePath => {
            const text = tree.read(filePath)?.toString('utf-8');
            if (text && isCandidate(text)) {
                files.push(filePath);
            }
        });
        let updateCount = 0;
        if (files.length) {
            const program = (0, program_1.createProgram)(tree, files);
            const checker = program.getTypeChecker();
            for (const filePath of files) {
                const source = program.getSourceFile(filePath);
                if (!source) {
                    continue;
                }
                const updated = migrateSourceFile(source, checker);
                if (updated !== source.text) {
                    const bom = tree.read(filePath)?.toString('utf-8').startsWith('\uFEFF') ? '\uFEFF' : '';
                    tree.overwrite(filePath, bom + updated);
                    updateCount++;
                    context.logger.info(`    UPDATE ${filePath}`);
                }
            }
        }
        context.logger.info(`  ${updateCount} file(s) updated.`);
    };
}
function migrateSourceFile(source, checker) {
    const text = source.text;
    const edits = [];
    const arrayRemovals = new Map();
    const removeArguments = (call, change) => {
        const args = call.arguments;
        if (!change || !args || args.length !== change.oldParameterCount || args.some(ts.isSpreadElement)) {
            return;
        }
        edits.push(...removeListElements(source, args, change.removedIndexes, call.getEnd() - 1));
    };
    const visit = (node) => {
        if (ts.isCallExpression(node)) {
            const callee = node.expression;
            if (callee.kind === ts.SyntaxKind.SuperKeyword) {
                const owner = enclosingClass(node);
                const expression = owner && (0, clarity_classes_1.extendsExpression)(owner);
                const base = expression && (0, clarity_classes_1.resolveClassReference)(expression, checker);
                if (base && 'clarity' in base) {
                    removeArguments(node, api_changes_1.CONSTRUCTOR_CHANGES[base.clarity]);
                }
            }
            else if (ts.isPropertyAccessExpression(callee) && callee.expression.kind === ts.SyntaxKind.SuperKeyword) {
                const method = callee.name.text;
                const owner = enclosingClass(node);
                if (LIFECYCLE_METHODS.has(method) && owner && ts.isExpressionStatement(node.parent)) {
                    const clarity = (0, clarity_classes_1.clarityBaseClass)(owner, checker, method);
                    if (clarity && api_changes_1.REMOVED_LIFECYCLE_METHODS[clarity]?.includes(method)) {
                        edits.push(removeStatement(source, node.parent), removeOverride(source, node, method));
                    }
                }
            }
            else if (ts.isPropertyAccessExpression(callee) && callee.name.text === 'toggleNav') {
                const receiver = (0, clarity_classes_1.resolveExpressionClass)(callee.expression, checker);
                if ((0, clarity_classes_1.isClarityClass)(receiver, 'ClrHeader', checker, 'toggleNav')) {
                    edits.push((0, edits_1.todoAboveLine)(text, enclosingStatement(node).getStart(source), (0, todos_1.tsTodo)(todos_1.TOGGLE_NAV_TEXT)));
                }
            }
        }
        else if (ts.isNewExpression(node)) {
            const reference = (0, clarity_classes_1.resolveClassReference)(node.expression, checker);
            if (reference && 'clarity' in reference) {
                removeArguments(node, api_changes_1.CONSTRUCTOR_CHANGES[reference.clarity]);
            }
        }
        else if (ts.isImportDeclaration(node) && (0, clarity_classes_1.isClarityModule)(node.moduleSpecifier)) {
            edits.push(...migrateImport(source, node, checker, arrayRemovals));
        }
        ts.forEachChild(node, visit);
    };
    visit(source);
    for (const [array, indexes] of arrayRemovals) {
        edits.push(...removeListElements(source, array.elements, indexes, array.getEnd() - 1));
    }
    return (0, edits_1.applyEdits)(text, edits);
}
/** Removes the change detection helpers from an import and adds a TODO above imports of the animation helpers. */
function migrateImport(source, declaration, checker, arrayRemovals) {
    const clause = declaration.importClause;
    const bindings = clause?.namedBindings;
    if (!clause || !bindings || !ts.isNamedImports(bindings)) {
        return [];
    }
    const edits = [];
    const importedName = (specifier) => (specifier.propertyName ?? specifier.name).text;
    const removedSpecifiers = [];
    bindings.elements.forEach((specifier, index) => {
        if (!HELPERS.has(importedName(specifier))) {
            return;
        }
        let used = false;
        for (const reference of findReferences(source, specifier.name, checker)) {
            const parent = reference.parent;
            if (ts.isArrayLiteralExpression(parent)) {
                const removals = arrayRemovals.get(parent) ?? [];
                removals.push(parent.elements.indexOf(reference));
                arrayRemovals.set(parent, removals);
            }
            else {
                used = true;
                edits.push((0, edits_1.todoAboveLine)(source.text, enclosingStatement(reference).getStart(source), (0, todos_1.tsTodo)((0, todos_1.removedHelperText)(importedName(specifier)))));
            }
        }
        if (!used) {
            removedSpecifiers.push(index);
        }
    });
    if (removedSpecifiers.length === bindings.elements.length && !clause.name) {
        edits.push(removeStatement(source, declaration));
    }
    else if (removedSpecifiers.length) {
        edits.push(...removeListElements(source, bindings.elements, removedSpecifiers, bindings.getEnd() - 1));
    }
    const animationHelpers = bindings.elements.map(importedName).filter(name => ANIMATION_HELPERS.has(name));
    if (animationHelpers.length) {
        edits.push((0, edits_1.todoAboveLine)(source.text, declaration.getStart(source), (0, todos_1.tsTodo)((0, todos_1.removedAnimationHelpersText)(animationHelpers))));
    }
    return edits;
}
/** The identifiers of the file that refer to the same symbol as `name`, other than `name` itself. */
function findReferences(source, name, checker) {
    const symbol = checker.getSymbolAtLocation(name);
    const references = [];
    const visit = (node) => {
        if (ts.isIdentifier(node) && node !== name && node.text === name.text) {
            const parent = node.parent;
            const referenced = ts.isShorthandPropertyAssignment(parent)
                ? checker.getShorthandAssignmentValueSymbol(parent)
                : checker.getSymbolAtLocation(node);
            if (symbol && referenced === symbol) {
                references.push(node);
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(source);
    return references;
}
/**
 * Removes the elements at `indexes` from a list, keeping the formatting of the other elements.
 *
 * @param closingPosition The position of the token that closes the list, used when all elements are removed.
 */
function removeListElements(source, list, indexes, closingPosition) {
    const sorted = [...new Set(indexes)].sort((a, b) => a - b);
    if (sorted.length === list.length) {
        return [{ start: list.pos, end: closingPosition, text: '' }];
    }
    // Remove runs of consecutive elements, with the separator after them, or before them at the end of the list.
    const edits = [];
    for (let i = 0; i < sorted.length;) {
        const first = sorted[i];
        let last = first;
        while (sorted[i + 1] === last + 1) {
            last = sorted[++i];
        }
        i++;
        edits.push(last + 1 < list.length
            ? { start: list[first].getStart(source), end: list[last + 1].getStart(source), text: '' }
            : { start: list[first - 1].getEnd(), end: list[last].getEnd(), text: '' });
    }
    return edits;
}
/** Removes a statement, with its line when nothing else is on it. */
function removeStatement(source, statement) {
    const text = source.text;
    const start = statement.getStart(source);
    const end = statement.getEnd();
    const lineStart = (0, edits_1.lineStartOf)(text, start);
    const newline = text.indexOf('\n', end);
    const lineEnd = newline < 0 ? text.length : newline;
    if (/^\s*$/.test(text.slice(lineStart, start)) && /^\s*$/.test(text.slice(end, lineEnd))) {
        return { start: lineStart, end: newline < 0 ? lineEnd : newline + 1, text: '' };
    }
    return { start, end, text: '' };
}
/**
 * Removes the `override` modifier of the `method` that contains the node. The Clarity base class no longer declares
 * the method, so `override` would fail to compile (TS4113).
 */
function removeOverride(source, node, method) {
    const declaration = ts.findAncestor(node.parent, ts.isMethodDeclaration);
    if (!declaration || !ts.isIdentifier(declaration.name) || declaration.name.text !== method) {
        return undefined;
    }
    const modifier = declaration.modifiers?.find(modifier => modifier.kind === ts.SyntaxKind.OverrideKeyword);
    if (!modifier) {
        return undefined;
    }
    let end = modifier.getEnd();
    while (/\s/.test(source.text[end])) {
        end++;
    }
    return { start: modifier.getStart(source), end, text: '' };
}
function enclosingClass(node) {
    return ts.findAncestor(node.parent, ts.isClassLike);
}
/** The statement or class member that contains the node. */
function enclosingStatement(node) {
    let current = node;
    while (current.parent &&
        !ts.isBlock(current.parent) &&
        !ts.isSourceFile(current.parent) &&
        !ts.isModuleBlock(current.parent) &&
        !ts.isCaseOrDefaultClause(current.parent) &&
        !ts.isClassLike(current.parent)) {
        current = current.parent;
    }
    return current;
}
//# sourceMappingURL=api-migration.js.map