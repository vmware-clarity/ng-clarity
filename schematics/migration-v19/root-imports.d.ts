export declare const NAMESPACE_IMPORT_TODO = "// TODO(@clr/angular v19): importing from the @clr/angular root is deprecated. Import each symbol from its entry point.";
/**
 * Moves named imports and re-exports from the '@clr/angular' root to the entry points that own them.
 * Names the map doesn't know (`ClarityModule`) stay on the root. Names whose entry point the file already imports
 * from are added to that import. Only imports in code are merged; imports in comments and strings, such as code
 * examples, are rewritten where they are.
 */
export declare function migrateRootImports(text: string, map?: Readonly<Record<string, string>>): string;
/**
 * Whether the text still references the '@clr/angular' root outside imports that hold only `ClarityModule`, which
 * get their own TODO. This covers what `migrateRootImports` can't rewrite: `export * from '@clr/angular'`,
 * `import('@clr/angular')`, namespace imports, lists with a `}` in a comment, and names that stay on the root.
 */
export declare function hasRootReference(text: string): boolean;
