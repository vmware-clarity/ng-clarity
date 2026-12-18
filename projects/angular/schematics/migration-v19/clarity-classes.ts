/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import * as ts from 'typescript';

const CLARITY_MODULE_RE = /^@clr\/angular(?:\/|$)/;
const CLARITY_FILE_RE = /\/node_modules\/@clr\/angular\//;

/** A class reference: a Clarity class by name, or a class declared in the application. */
export type ClassReference = { readonly clarity: string } | { readonly declaration: ts.ClassDeclaration } | undefined;

export function isClarityModule(specifier: ts.Expression): boolean {
  return ts.isStringLiteral(specifier) && CLARITY_MODULE_RE.test(specifier.text);
}

/**
 * Resolves a reference to a class: `ClrAlert`, `Alias` (`import { ClrAlert as Alias }`) or `clr.ClrAlert`
 * (`import * as clr`). A name imported from `@clr/angular` is recognized even when the package cannot be resolved.
 */
export function resolveClassReference(node: ts.Node, checker: ts.TypeChecker): ClassReference {
  if (ts.isPropertyAccessExpression(node) || ts.isQualifiedName(node)) {
    const namespace = ts.isPropertyAccessExpression(node) ? node.expression : node.left;
    const declaration = checker.getSymbolAtLocation(namespace)?.declarations?.[0];
    if (
      declaration &&
      ts.isNamespaceImport(declaration) &&
      isClarityModule(declaration.parent.parent.moduleSpecifier)
    ) {
      return { clarity: ts.isPropertyAccessExpression(node) ? node.name.text : node.right.text };
    }
  }

  const name = ts.isPropertyAccessExpression(node) ? node.name : ts.isQualifiedName(node) ? node.right : node;
  let symbol = checker.getSymbolAtLocation(name);
  const declaration = symbol?.declarations?.[0];
  if (declaration && ts.isImportSpecifier(declaration)) {
    if (isClarityModule(declaration.parent.parent.parent.moduleSpecifier)) {
      return { clarity: (declaration.propertyName ?? declaration.name).text };
    }
  }
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) {
    symbol = checker.getAliasedSymbol(symbol);
  }
  return fromSymbol(symbol);
}

/**
 * Resolves the class of an expression's value: from its type when the types resolve, otherwise from the declared
 * type of the variable, parameter or property.
 */
export function resolveExpressionClass(expression: ts.Expression, checker: ts.TypeChecker): ClassReference {
  const fromType = fromSymbol(checker.getTypeAtLocation(expression).getSymbol());
  if (fromType) {
    return fromType;
  }

  const name = ts.isPropertyAccessExpression(expression) ? expression.name : expression;
  const symbol = checker.getSymbolAtLocation(name);
  const declaration = symbol?.valueDeclaration ?? symbol?.declarations?.[0];
  const type = declaration && (declaration as ts.Node & { type?: ts.TypeNode }).type;
  return type && ts.isTypeReferenceNode(type) ? resolveClassReference(type.typeName, checker) : undefined;
}

/**
 * The Clarity class that `declaration` extends, directly or through classes of the application. When `member` is
 * given, stops at an application class that declares it, because `super.member` then refers to that class.
 */
export function clarityBaseClass(
  declaration: ts.ClassLikeDeclaration,
  checker: ts.TypeChecker,
  member?: string
): string | undefined {
  const visited = new Set<ts.ClassLikeDeclaration>();
  let current: ts.ClassLikeDeclaration | undefined = declaration;
  while (current && !visited.has(current)) {
    visited.add(current);
    const expression = extendsExpression(current);
    const base = expression && resolveClassReference(expression, checker);
    if (!base) {
      return undefined;
    }
    if ('clarity' in base) {
      return base.clarity;
    }
    if (member && declaresMember(base.declaration, member)) {
      return undefined;
    }
    current = base.declaration;
  }
  return undefined;
}

/** Whether the class that `reference` points to is the Clarity class `name` or extends it. */
export function isClarityClass(reference: ClassReference, name: string, checker: ts.TypeChecker, member?: string) {
  if (!reference) {
    return false;
  }
  if ('clarity' in reference) {
    return reference.clarity === name;
  }
  if (member && declaresMember(reference.declaration, member)) {
    return false;
  }
  return clarityBaseClass(reference.declaration, checker, member) === name;
}

export function extendsExpression(declaration: ts.ClassLikeDeclaration): ts.Expression | undefined {
  return declaration.heritageClauses?.find(clause => clause.token === ts.SyntaxKind.ExtendsKeyword)?.types[0]
    ?.expression;
}

function declaresMember(declaration: ts.ClassLikeDeclaration, member: string): boolean {
  return declaration.members.some(
    node => !!node.name && (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) && node.name.text === member
  );
}

function fromSymbol(symbol: ts.Symbol | undefined): ClassReference {
  const declaration = symbol?.declarations?.find(ts.isClassDeclaration);
  if (!declaration?.name) {
    return undefined;
  }
  return CLARITY_FILE_RE.test(declaration.getSourceFile().fileName)
    ? { clarity: declaration.name.text }
    : { declaration };
}
