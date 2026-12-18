import { Rule } from '@angular-devkit/schematics';
/**
 * Migrates the TypeScript API changes of v19:
 * - removes the constructor arguments that Clarity classes no longer take,
 * - removes `super` calls to lifecycle methods that Clarity classes no longer have,
 * - adds a TODO above `ClrHeader.toggleNav()` calls,
 * - removes the change detection helpers, or adds a TODO where they are used outside an array,
 * - adds a TODO above imports of the removed animation helpers.
 */
export declare function migrateApi(): Rule;
