/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import * as ts from 'typescript';

import {
  CONSTRUCTOR_CHANGES,
  ConstructorChange,
  REMOVED_ANIMATION_HELPERS,
  REMOVED_HELPERS,
  REMOVED_LIFECYCLE_METHODS,
} from './api-changes';
import {
  clarityBaseClass,
  extendsExpression,
  isClarityClass,
  isClarityModule,
  resolveClassReference,
  resolveExpressionClass,
} from './clarity-classes';
import { applyEdits, lineStartOf, TextEdit, todoAboveLine } from './edits';
import { createProgram } from './program';
import { removedAnimationHelpersText, removedHelperText, TOGGLE_NAV_TEXT, tsTodo } from './todos';
import { visitFiles } from '../ng-update/utils/file-visitor';

const LIFECYCLE_METHODS = new Set(Object.values(REMOVED_LIFECYCLE_METHODS).flat());
const HELPERS = new Set(REMOVED_HELPERS);
const ANIMATION_HELPERS = new Set(REMOVED_ANIMATION_HELPERS);

const CLARITY_NAMES = [
  ...Object.keys(CONSTRUCTOR_CHANGES),
  ...Object.keys(REMOVED_LIFECYCLE_METHODS),
  ...REMOVED_HELPERS,
  ...REMOVED_ANIMATION_HELPERS,
];

/**
 * Whether a file may use a changed API. A file that subclasses a Clarity class through an application class does not
 * mention Clarity, but calls `super.ng...()`.
 */
function isCandidate(text: string): boolean {
  return (
    (text.includes('@clr/angular') && CLARITY_NAMES.some(name => text.includes(name))) ||
    text.includes('super.ng') ||
    text.includes('toggleNav')
  );
}

/**
 * Migrates the TypeScript API changes of v19:
 * - removes the constructor arguments that Clarity classes no longer take,
 * - removes `super` calls to lifecycle methods that Clarity classes no longer have,
 * - adds a TODO above `ClrHeader.toggleNav()` calls,
 * - removes the change detection helpers, or adds a TODO where they are used outside an array,
 * - adds a TODO above imports of the removed animation helpers.
 */
export function migrateApi(): Rule {
  return (tree: Tree, context: SchematicContext) => {
    context.logger.info('  Migrating removed and changed TypeScript APIs');

    const files: string[] = [];
    visitFiles(tree, '**/*.ts', filePath => {
      const text = tree.read(filePath)?.toString('utf-8');
      if (text && isCandidate(text)) {
        files.push(filePath);
      }
    });

    let updateCount = 0;
    if (files.length) {
      const program = createProgram(tree, files);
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

function migrateSourceFile(source: ts.SourceFile, checker: ts.TypeChecker): string {
  const text = source.text;
  const edits: (TextEdit | undefined)[] = [];
  const arrayRemovals = new Map<ts.ArrayLiteralExpression, number[]>();

  const removeArguments = (call: ts.CallExpression | ts.NewExpression, change: ConstructorChange | undefined) => {
    const args = call.arguments;
    if (!change || !args || args.length !== change.oldParameterCount || args.some(ts.isSpreadElement)) {
      return;
    }
    edits.push(...removeListElements(source, args, change.removedIndexes, call.getEnd() - 1));
  };

  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      if (callee.kind === ts.SyntaxKind.SuperKeyword) {
        const owner = enclosingClass(node);
        const expression = owner && extendsExpression(owner);
        const base = expression && resolveClassReference(expression, checker);
        if (base && 'clarity' in base) {
          removeArguments(node, CONSTRUCTOR_CHANGES[base.clarity]);
        }
      } else if (ts.isPropertyAccessExpression(callee) && callee.expression.kind === ts.SyntaxKind.SuperKeyword) {
        const method = callee.name.text;
        const owner = enclosingClass(node);
        if (LIFECYCLE_METHODS.has(method) && owner && ts.isExpressionStatement(node.parent)) {
          const clarity = clarityBaseClass(owner, checker, method);
          if (clarity && REMOVED_LIFECYCLE_METHODS[clarity]?.includes(method)) {
            edits.push(removeStatement(source, node.parent), removeOverride(source, node, method));
          }
        }
      } else if (ts.isPropertyAccessExpression(callee) && callee.name.text === 'toggleNav') {
        const receiver = resolveExpressionClass(callee.expression, checker);
        if (isClarityClass(receiver, 'ClrHeader', checker, 'toggleNav')) {
          edits.push(todoAboveLine(text, enclosingStatement(node).getStart(source), tsTodo(TOGGLE_NAV_TEXT)));
        }
      }
    } else if (ts.isNewExpression(node)) {
      const reference = resolveClassReference(node.expression, checker);
      if (reference && 'clarity' in reference) {
        removeArguments(node, CONSTRUCTOR_CHANGES[reference.clarity]);
      }
    } else if (ts.isImportDeclaration(node) && isClarityModule(node.moduleSpecifier)) {
      edits.push(...migrateImport(source, node, checker, arrayRemovals));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  for (const [array, indexes] of arrayRemovals) {
    edits.push(...removeListElements(source, array.elements, indexes, array.getEnd() - 1));
  }

  return applyEdits(text, edits);
}

/** Removes the change detection helpers from an import and adds a TODO above imports of the animation helpers. */
function migrateImport(
  source: ts.SourceFile,
  declaration: ts.ImportDeclaration,
  checker: ts.TypeChecker,
  arrayRemovals: Map<ts.ArrayLiteralExpression, number[]>
): (TextEdit | undefined)[] {
  const clause = declaration.importClause;
  const bindings = clause?.namedBindings;
  if (!clause || !bindings || !ts.isNamedImports(bindings)) {
    return [];
  }

  const edits: (TextEdit | undefined)[] = [];
  const importedName = (specifier: ts.ImportSpecifier) => (specifier.propertyName ?? specifier.name).text;

  const removedSpecifiers: number[] = [];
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
      } else {
        used = true;
        edits.push(
          todoAboveLine(
            source.text,
            enclosingStatement(reference).getStart(source),
            tsTodo(removedHelperText(importedName(specifier)))
          )
        );
      }
    }
    if (!used) {
      removedSpecifiers.push(index);
    }
  });

  if (removedSpecifiers.length === bindings.elements.length && !clause.name) {
    edits.push(removeStatement(source, declaration));
  } else if (removedSpecifiers.length) {
    edits.push(...removeListElements(source, bindings.elements, removedSpecifiers, bindings.getEnd() - 1));
  }

  const animationHelpers = bindings.elements.map(importedName).filter(name => ANIMATION_HELPERS.has(name));
  if (animationHelpers.length) {
    edits.push(
      todoAboveLine(source.text, declaration.getStart(source), tsTodo(removedAnimationHelpersText(animationHelpers)))
    );
  }

  return edits;
}

/** The identifiers of the file that refer to the same symbol as `name`, other than `name` itself. */
function findReferences(source: ts.SourceFile, name: ts.Identifier, checker: ts.TypeChecker): ts.Identifier[] {
  const symbol = checker.getSymbolAtLocation(name);
  const references: ts.Identifier[] = [];
  const visit = (node: ts.Node) => {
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
function removeListElements(
  source: ts.SourceFile,
  list: ts.NodeArray<ts.Node>,
  indexes: readonly number[],
  closingPosition: number
): TextEdit[] {
  const sorted = [...new Set(indexes)].sort((a, b) => a - b);
  if (sorted.length === list.length) {
    return [{ start: list.pos, end: closingPosition, text: '' }];
  }

  // Remove runs of consecutive elements, with the separator after them, or before them at the end of the list.
  const edits: TextEdit[] = [];
  for (let i = 0; i < sorted.length;) {
    const first = sorted[i];
    let last = first;
    while (sorted[i + 1] === last + 1) {
      last = sorted[++i];
    }
    i++;
    edits.push(
      last + 1 < list.length
        ? { start: list[first].getStart(source), end: list[last + 1].getStart(source), text: '' }
        : { start: list[first - 1].getEnd(), end: list[last].getEnd(), text: '' }
    );
  }
  return edits;
}

/** Removes a statement, with its line when nothing else is on it. */
function removeStatement(source: ts.SourceFile, statement: ts.Node): TextEdit {
  const text = source.text;
  const start = statement.getStart(source);
  const end = statement.getEnd();
  const lineStart = lineStartOf(text, start);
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
function removeOverride(source: ts.SourceFile, node: ts.Node, method: string): TextEdit | undefined {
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

function enclosingClass(node: ts.Node): ts.ClassLikeDeclaration | undefined {
  return ts.findAncestor(node.parent, ts.isClassLike);
}

/** The statement or class member that contains the node. */
function enclosingStatement(node: ts.Node): ts.Node {
  let current = node;
  while (
    current.parent &&
    !ts.isBlock(current.parent) &&
    !ts.isSourceFile(current.parent) &&
    !ts.isModuleBlock(current.parent) &&
    !ts.isCaseOrDefaultClause(current.parent) &&
    !ts.isClassLike(current.parent)
  ) {
    current = current.parent;
  }
  return current;
}
