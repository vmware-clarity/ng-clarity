/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import * as ts from 'typescript';

import { applyEdits, TextEdit } from './edits';
import { MARKUP_CANDIDATES, transformMarkup } from './markup-migration';
import { renameTokens, STYLE_CANDIDATES, transformStyles } from './style-migration';
import { visitFiles } from '../ng-update/utils/file-visitor';

const CANDIDATES = [...MARKUP_CANDIDATES, ...STYLE_CANDIDATES];

/**
 * Migrates the inline templates and styles of `@Component` decorators, and renames the `-click` tokens in the other
 * strings of a TypeScript file. Templates with `${...}` substitutions are left alone.
 */
export function transformInlineResources(text: string, fileName = 'file.ts'): string {
  if (!CANDIDATES.some(candidate => text.includes(candidate))) {
    return text;
  }

  const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
  const edits: TextEdit[] = [];
  const resources = new Set<ts.Node>();

  const replaceContent = (literal: ts.StringLiteral | ts.NoSubstitutionTemplateLiteral, transform: Transform) => {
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

  const visit = (node: ts.Node) => {
    if (ts.isDecorator(node)) {
      for (const property of componentMetadata(node)) {
        const name = property.name.getText(source).replace(/['"]/g, '');
        const value = property.initializer;
        if (name === 'template' && isPlainString(value)) {
          replaceContent(value, transformMarkup);
        } else if (name === 'styles') {
          const literals = ts.isArrayLiteralExpression(value) ? [...value.elements] : [value];
          literals.filter(isPlainString).forEach(literal => replaceContent(literal, transformStyles));
        }
      }
    } else if (isPlainString(node) && !resources.has(node)) {
      const content = node.getText(source);
      const renamed = renameTokens(content);
      if (renamed !== content) {
        edits.push({ start: node.getStart(source), end: node.getEnd(), text: renamed });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  return applyEdits(text, edits);
}

/** Migrates templates, stylesheets and the inline templates and styles of TypeScript files. */
export function migrateResources(): Rule {
  return (tree: Tree, context: SchematicContext) => {
    context.logger.info('  Migrating templates and styles');

    let updateCount = 0;
    visitFiles(tree, '**/*.{ts,html,css,scss,sass,less}', filePath => {
      const original = tree.read(filePath)?.toString('utf-8');
      if (!original || !CANDIDATES.some(candidate => original.includes(candidate))) {
        return;
      }

      const updated = filePath.endsWith('.ts')
        ? transformInlineResources(original, filePath)
        : filePath.endsWith('.html')
          ? transformMarkup(original)
          : transformStyles(original);

      if (updated !== original) {
        tree.overwrite(filePath, updated);
        updateCount++;
        context.logger.info(`    UPDATE ${filePath}`);
      }
    });

    context.logger.info(`  ${updateCount} file(s) updated.`);
  };
}

type Transform = (text: string, inline: boolean) => string;

function isPlainString(node: ts.Node): node is ts.StringLiteral | ts.NoSubstitutionTemplateLiteral {
  return ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
}

/** The properties of the object passed to a `@Component(...)` decorator. */
function componentMetadata(decorator: ts.Decorator): ts.PropertyAssignment[] {
  const call = decorator.expression;
  if (!ts.isCallExpression(call) || !ts.isIdentifier(call.expression) || call.expression.text !== 'Component') {
    return [];
  }
  const metadata = call.arguments[0];
  return metadata && ts.isObjectLiteralExpression(metadata) ? metadata.properties.filter(ts.isPropertyAssignment) : [];
}
