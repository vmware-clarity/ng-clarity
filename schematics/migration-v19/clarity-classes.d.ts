import * as ts from 'typescript';
/** A class reference: a Clarity class by name, or a class declared in the application. */
export type ClassReference = {
    readonly clarity: string;
} | {
    readonly declaration: ts.ClassDeclaration;
} | undefined;
export declare function isClarityModule(specifier: ts.Expression): boolean;
/**
 * Resolves a reference to a class: `ClrAlert`, `Alias` (`import { ClrAlert as Alias }`) or `clr.ClrAlert`
 * (`import * as clr`). A name imported from `@clr/angular` is recognized even when the package cannot be resolved.
 */
export declare function resolveClassReference(node: ts.Node, checker: ts.TypeChecker): ClassReference;
/**
 * Resolves the class of an expression's value: from its type when the types resolve, otherwise from the declared
 * type of the variable, parameter or property.
 */
export declare function resolveExpressionClass(expression: ts.Expression, checker: ts.TypeChecker): ClassReference;
/**
 * The Clarity class that `declaration` extends, directly or through classes of the application. When `member` is
 * given, stops at an application class that declares it, because `super.member` then refers to that class.
 */
export declare function clarityBaseClass(declaration: ts.ClassLikeDeclaration, checker: ts.TypeChecker, member?: string): string | undefined;
/** Whether the class that `reference` points to is the Clarity class `name` or extends it. */
export declare function isClarityClass(reference: ClassReference, name: string, checker: ts.TypeChecker, member?: string): boolean;
export declare function extendsExpression(declaration: ts.ClassLikeDeclaration): ts.Expression | undefined;
