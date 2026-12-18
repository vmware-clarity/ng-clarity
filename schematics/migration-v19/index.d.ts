import { Rule } from '@angular-devkit/schematics';
export declare const CLARITY_MODULE_TODO = "// TODO(@clr/angular v19): ClarityModule is deprecated. Import the modules you use from their entry points instead, e.g. ClrDatagridModule from '@clr/angular/data/datagrid'.";
/** Applies the v19 changes to the text of one TypeScript file. */
export declare function transformV19(text: string): string;
/**
 * Migrates @clr/angular v18 to v19:
 * - renames `ClrPopoverModuleNext` to `ClrPopoverCommonModule`,
 * - adds a TODO above imports of the deprecated `ClarityModule`,
 * - renames `cds-icon` to `clr-icon` and replaces the removed icon symbols with `ClrIcon`.
 */
export declare function migrate(): Rule;
