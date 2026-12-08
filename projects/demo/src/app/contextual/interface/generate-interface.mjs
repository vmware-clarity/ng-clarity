/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

/**
 * Writes interface.data.ts: every export of @clr/angular/ai and of the context helpers in @clr/angular/utils,
 * with its signature and documentation, read from the sources by the TypeScript compiler.
 *
 * Run from the repository root: node projects/demo/src/app/contextual/interface/generate-interface.mjs
 */
import { writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as prettier from 'prettier';
import ts from 'typescript';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../../../..');
const ENTRIES = [
  { pkg: '@clr/angular/ai', file: 'projects/angular/ai/index.ts' },
  { pkg: '@clr/angular/utils', file: 'projects/angular/utils/context/index.ts' },
];
const LIFECYCLE = new Set(['ngOnInit', 'ngOnDestroy', 'ngOnChanges', 'ngAfterViewInit', 'constructor']);

const config = ts.readConfigFile(join(root, 'tsconfig.json'), ts.sys.readFile).config;
const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
const program = ts.createProgram(
  ENTRIES.map(entry => join(root, entry.file)),
  { ...options, noEmit: true }
);
const checker = program.getTypeChecker();

const oneLine = text => text.replace(/\s+/g, ' ').trim();
const docOf = symbol => ts.displayPartsToString(symbol?.getDocumentationComment(checker) ?? []).trim();
const tagsOf = symbol =>
  (symbol?.getJsDocTags(checker) ?? []).map(tag => ({ name: tag.name, text: ts.displayPartsToString(tag.text ?? []) }));
const textBefore = (node, end) => oneLine(node.getSourceFile().text.slice(node.getStart(), end.getStart()));
/** `export class X implements Y`, without decorators, members or the brace. */
const headerOf = decl =>
  oneLine(decl.getSourceFile().text.slice(decl.getStart(), decl.members.pos))
    .replace(/\{$/, '')
    .replace(/^@[\s\S]*?\)\s*(?=export)/, '')
    .trim();
/** Types as written: `InputSignal<boolean>`, not `import("@angular/core").InputSignal<boolean>`. */
const typeText = (node, at) =>
  checker
    .typeToString(checker.getTypeAtLocation(node), at, ts.TypeFormatFlags.NoTruncation)
    .replace(/import\("[^"]+"\)\./g, '');
const isPublic = member =>
  !ts.getCombinedModifierFlags(member) ||
  !(ts.getCombinedModifierFlags(member) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected));

function decoratorOf(node) {
  const decorator = ts.getDecorators?.(node)?.[0];
  if (!decorator || !ts.isCallExpression(decorator.expression)) {
    return null;
  }
  const name = decorator.expression.expression.getText();
  const meta = decorator.expression.arguments[0];
  const selector =
    meta && ts.isObjectLiteralExpression(meta)
      ? meta.properties
          .find(p => p.name?.getText() === 'selector')
          ?.initializer?.getText()
          .slice(1, -1)
      : undefined;
  return { name, selector };
}

function memberOf(member) {
  const symbol = member.name && checker.getSymbolAtLocation(member.name);
  const name = member.name?.getText();
  if (!name || name.startsWith('_') || name.startsWith('#') || LIFECYCLE.has(name) || !isPublic(member)) {
    return null;
  }
  let signature;
  if ((ts.isMethodDeclaration(member) || ts.isGetAccessor(member)) && member.body) {
    signature = textBefore(member, member.body);
  } else if (ts.isPropertyDeclaration(member) && member.initializer) {
    const type = typeText(member.name, member);
    const readonly = ts.getCombinedModifierFlags(member) & ts.ModifierFlags.Readonly ? 'readonly ' : '';
    signature = `${readonly}${name}: ${type}`;
  } else {
    signature = oneLine(member.getText());
  }
  return {
    name,
    signature: signature.replace(/^public /, '').replace(/;$/, ''),
    doc: docOf(symbol),
    tags: tagsOf(symbol),
  };
}

function describe(name, symbol) {
  const decl = symbol.declarations?.[0];
  const file = relative(root, decl.getSourceFile().fileName);
  const base = { name, file, doc: docOf(symbol), tags: tagsOf(symbol) };
  if (ts.isClassDeclaration(decl)) {
    const decorator = decoratorOf(decl);
    const kind =
      decorator?.name === 'Directive' || decorator?.name === 'Component'
        ? 'directive'
        : decorator?.name === 'Injectable'
          ? 'service'
          : decorator?.name === 'NgModule'
            ? 'module'
            : 'class';
    return {
      ...base,
      kind,
      selector: decorator?.selector,
      signature: headerOf(decl),
      members: decl.members.map(memberOf).filter(Boolean),
    };
  }
  if (ts.isInterfaceDeclaration(decl)) {
    return {
      ...base,
      kind: 'interface',
      signature: headerOf(decl),
      members: decl.members.map(memberOf).filter(Boolean),
    };
  }
  if (ts.isTypeAliasDeclaration(decl)) {
    return { ...base, kind: 'type', signature: oneLine(decl.getText()) };
  }
  if (ts.isFunctionDeclaration(decl)) {
    return { ...base, kind: 'function', signature: decl.body ? textBefore(decl, decl.body) : oneLine(decl.getText()) };
  }
  if (ts.isVariableDeclaration(decl)) {
    const initializer = decl.initializer ? oneLine(decl.initializer.getText()) : '';
    const type = decl.type ? oneLine(decl.type.getText()) : typeText(decl.name, decl);
    const value = initializer.length <= 90 ? ` = ${initializer}` : '';
    // A schema's type is the whole schema; the page shows the value itself.
    const shownType = type.length <= 140 ? type : '{ … }';
    return { ...base, kind: 'const', signature: `const ${name}: ${shownType}${value}` };
  }
  return { ...base, kind: 'other', signature: name };
}

const byName = new Map();
for (const entry of ENTRIES) {
  const source = program.getSourceFile(join(root, entry.file));
  for (const exported of checker.getExportsOfModule(checker.getSymbolAtLocation(source))) {
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    // Shared between Clarity's own entry points, not part of the public API.
    if (exported.name.startsWith('ɵ') || tagsOf(symbol).some(tag => tag.name === 'internal')) {
      continue;
    }
    const known = byName.get(exported.name);
    if (known) {
      known.packages.push(entry.pkg);
      continue;
    }
    byName.set(exported.name, { ...describe(exported.name, symbol), packages: [entry.pkg] });
  }
}

const exportsList = [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
const banner = `/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

// Generated by generate-interface.mjs from the library sources; do not edit by hand.

import { InterfaceExport } from './interface.model';

export const INTERFACE_EXPORTS: InterfaceExport[] = ${JSON.stringify(exportsList, null, 2)};
`;
const target = join(here, 'interface.data.ts');
const style = await prettier.resolveConfig(target);
writeFileSync(target, await prettier.format(banner, { ...style, filepath: target }));
console.log(`${exportsList.length} exports written to ${relative(root, join(here, 'interface.data.ts'))}`);
