/** Strings that a stylesheet, template or TypeScript file must contain for this migration to change it. */
export declare const STYLE_CANDIDATES: readonly string[];
/** Renames the removed `-click` interaction tokens to `-active`. */
export declare function renameTokens(text: string): string;
/** Whether the text uses one of the removed heading typography tokens. */
export declare function usesHeadingToken(text: string): boolean;
/**
 * Migrates a stylesheet: renames the `-click` tokens, `.sub-nav` selectors and `.settings` selectors after a header,
 * and adds a TODO above lines that use a removed heading token, legacy file input class or flash progress bar class,
 * and above other `.settings` selectors of a stylesheet that styles headers.
 *
 * @param inline The text is a single-line inline style, so the TODO comments go at its start.
 */
export declare function transformStyles(text: string, inline?: boolean): string;
