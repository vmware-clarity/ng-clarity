/**
 * The TODO comments that the v19 migration adds where it cannot change the code itself.
 *
 * Markup and style texts can end up inside a TypeScript string (an inline template or style), so they contain no
 * quotes, backticks, backslashes or `${`.
 */
export declare const TODO_MARKER = "TODO(@clr/angular v19):";
export declare const TOGGLE_NAV_TEXT = "ClrHeader.toggleNav() was removed. Use openNav(navLevel) to open a nav level and closeOpenNav() to close it.";
export declare const PROGRESS_FLASH_INPUT_TEXT = "clrFlash and clrFlashDanger were removed from clr-progress-bar. Show completion or failure with a text label or an alert next to the bar.";
export declare const PROGRESS_FLASH_CLASS_TEXT = "the flash and flash-danger progress bar classes were removed. Show completion or failure with a text label or an alert next to the bar.";
export declare const FILE_INPUT_CLASS_TEXT = "the legacy file input classes clr-file-wrapper and clr-file were removed. Use clr-file-input-container.";
export declare const SETTINGS_CLASS_TEXT = "the settings class of the header was renamed to header-actions. Rename it here if this selector styles a header.";
export declare const HEADING_TOKEN_TEXT = "the heading typography tokens were removed. Use the headline or title tokens.";
export declare function removedHelperText(name: string): string;
export declare function removedAnimationHelpersText(names: readonly string[]): string;
export declare function tsTodo(text: string): string;
export declare function htmlTodo(text: string): string;
export declare function cssTodo(text: string): string;
