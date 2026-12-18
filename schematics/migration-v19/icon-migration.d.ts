import { Rule } from '@angular-devkit/schematics';
/** Symbols removed in v19; the standalone `ClrIcon` replaces each of them. */
export declare const REMOVED_ICON_SYMBOLS: string[];
/** Renames `<cds-icon>` tags in markup. Attribute values, such as `class="cds-icon"`, are left alone. */
export declare function renameInMarkup(text: string): string;
/** Renames `cds-icon` element selectors in a stylesheet. */
export declare function renameInStyles(text: string): string;
/**
 * Renames `cds-icon` in the string literals of a TypeScript file: tags in inline templates and other markup
 * strings, element selectors in the rest (`querySelector('a > cds-icon')`, inline styles). Comments,
 * identifiers and `customElements` calls are left alone.
 */
export declare function renameInTypeScript(text: string, fileName?: string): string;
/**
 * Replaces the removed icon symbols imported from `@clr/angular` with `ClrIcon`, then removes the `ClrIcon`
 * entries this repeats across the `@clr/angular` imports or within an array such as `imports: [...]`.
 */
export declare function replaceRemovedSymbols(text: string): string;
export declare function migrateIcons(): Rule;
