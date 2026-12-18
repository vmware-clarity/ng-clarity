/** Strings that a template must contain for this migration to change it. */
export declare const MARKUP_CANDIDATES: readonly string[];
/**
 * Migrates an Angular template:
 * - removes `clrFlash` and `clrFlashDanger` from `clr-progress-bar`, with a TODO,
 * - adds a TODO above elements that call `toggleNav()` on a `clr-header` reference,
 * - renames the `sub-nav` class to `subnav`, and `settings` to `header-actions` inside a header,
 * - adds a TODO above elements with a legacy file input class, a flash progress bar class or a heading token,
 * - renames the `-click` tokens to `-active`.
 *
 * @param inline The text is a single-line inline template, so TODO comments go directly before the element.
 */
export declare function transformMarkup(text: string, inline?: boolean): string;
