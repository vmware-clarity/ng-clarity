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
exports.isClarityModule = isClarityModule;
exports.resolveClassReference = resolveClassReference;
exports.resolveExpressionClass = resolveExpressionClass;
exports.clarityBaseClass = clarityBaseClass;
exports.isClarityClass = isClarityClass;
exports.extendsExpression = extendsExpression;
const ts = __importStar(require("typescript"));
const CLARITY_MODULE_RE = /^@clr\/angular(?:\/|$)/;
const CLARITY_FILE_RE = /\/node_modules\/@clr\/angular\//;
function isClarityModule(specifier) {
    return ts.isStringLiteral(specifier) && CLARITY_MODULE_RE.test(specifier.text);
}
/**
 * Resolves a reference to a class: `ClrAlert`, `Alias` (`import { ClrAlert as Alias }`) or `clr.ClrAlert`
 * (`import * as clr`). A name imported from `@clr/angular` is recognized even when the package cannot be resolved.
 */
function resolveClassReference(node, checker) {
    if (ts.isPropertyAccessExpression(node) || ts.isQualifiedName(node)) {
        const namespace = ts.isPropertyAccessExpression(node) ? node.expression : node.left;
        const declaration = checker.getSymbolAtLocation(namespace)?.declarations?.[0];
        if (declaration &&
            ts.isNamespaceImport(declaration) &&
            isClarityModule(declaration.parent.parent.moduleSpecifier)) {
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
function resolveExpressionClass(expression, checker) {
    const fromType = fromSymbol(checker.getTypeAtLocation(expression).getSymbol());
    if (fromType) {
        return fromType;
    }
    const name = ts.isPropertyAccessExpression(expression) ? expression.name : expression;
    const symbol = checker.getSymbolAtLocation(name);
    const declaration = symbol?.valueDeclaration ?? symbol?.declarations?.[0];
    const type = declaration && declaration.type;
    return type && ts.isTypeReferenceNode(type) ? resolveClassReference(type.typeName, checker) : undefined;
}
/**
 * The Clarity class that `declaration` extends, directly or through classes of the application. When `member` is
 * given, stops at an application class that declares it, because `super.member` then refers to that class.
 */
function clarityBaseClass(declaration, checker, member) {
    const visited = new Set();
    let current = declaration;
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
function isClarityClass(reference, name, checker, member) {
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
function extendsExpression(declaration) {
    return declaration.heritageClauses?.find(clause => clause.token === ts.SyntaxKind.ExtendsKeyword)?.types[0]
        ?.expression;
}
function declaresMember(declaration, member) {
    return declaration.members.some(node => !!node.name && (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) && node.name.text === member);
}
function fromSymbol(symbol) {
    const declaration = symbol?.declarations?.find(ts.isClassDeclaration);
    if (!declaration?.name) {
        return undefined;
    }
    return CLARITY_FILE_RE.test(declaration.getSourceFile().fileName)
        ? { clarity: declaration.name.text }
        : { declaration };
}
//# sourceMappingURL=clarity-classes.js.map