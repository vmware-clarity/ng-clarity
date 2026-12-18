import { Rule } from '@angular-devkit/schematics';
export declare const CLARITY_MODULE_TODO = "// TODO(@clr/angular v19): ClarityModule is deprecated. Import the modules you use from their entry points instead, e.g. ClrDatagridModule from '@clr/angular/data/datagrid'.";
/** Applies the v19 changes to the text of one TypeScript file. */
export declare function transformV19(text: string): string;
/**
 * Migrates @clr/angular v18 to v19:
 * - renames `ClrPopoverModuleNext` to `ClrPopoverCommonModule`,
 * - moves imports from the deprecated '@clr/angular' root to the entry points that own the symbols,
 * - adds a TODO above imports of the deprecated `ClarityModule`,
 * - updates the removed and changed TypeScript APIs (see `migrateApi`),
 * - updates templates and styles for the removed inputs, classes and tokens (see `migrateResources`),
 * - renames `cds-icon` to `clr-icon` and replaces the removed icon symbols with `ClrIcon`,
 * - warns about files that still import from the root, e.g. through `export * from '@clr/angular'`.
 */
export declare function migrate(): Rule;
