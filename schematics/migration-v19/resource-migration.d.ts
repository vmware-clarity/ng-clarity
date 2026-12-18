import { Rule } from '@angular-devkit/schematics';
/**
 * Migrates the inline templates and styles of `@Component` decorators, and renames the `-click` tokens in the other
 * strings of a TypeScript file. Templates with `${...}` substitutions are left alone.
 */
export declare function transformInlineResources(text: string, fileName?: string): string;
/** Migrates templates, stylesheets and the inline templates and styles of TypeScript files. */
export declare function migrateResources(): Rule;
