"use strict";
/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.HEADING_TOKEN_TEXT = exports.SETTINGS_CLASS_TEXT = exports.FILE_INPUT_CLASS_TEXT = exports.PROGRESS_FLASH_CLASS_TEXT = exports.PROGRESS_FLASH_INPUT_TEXT = exports.TOGGLE_NAV_TEXT = exports.TODO_MARKER = void 0;
exports.removedHelperText = removedHelperText;
exports.removedAnimationHelpersText = removedAnimationHelpersText;
exports.tsTodo = tsTodo;
exports.htmlTodo = htmlTodo;
exports.cssTodo = cssTodo;
/**
 * The TODO comments that the v19 migration adds where it cannot change the code itself.
 *
 * Markup and style texts can end up inside a TypeScript string (an inline template or style), so they contain no
 * quotes, backticks, backslashes or `${`.
 */
exports.TODO_MARKER = 'TODO(@clr/angular v19):';
exports.TOGGLE_NAV_TEXT = 'ClrHeader.toggleNav() was removed. Use openNav(navLevel) to open a nav level and closeOpenNav() to close it.';
exports.PROGRESS_FLASH_INPUT_TEXT = 'clrFlash and clrFlashDanger were removed from clr-progress-bar. Show completion or failure with a text label or an alert next to the bar.';
exports.PROGRESS_FLASH_CLASS_TEXT = 'the flash and flash-danger progress bar classes were removed. Show completion or failure with a text label or an alert next to the bar.';
exports.FILE_INPUT_CLASS_TEXT = 'the legacy file input classes clr-file-wrapper and clr-file were removed. Use clr-file-input-container.';
exports.SETTINGS_CLASS_TEXT = 'the settings class of the header was renamed to header-actions. Rename it here if this selector styles a header.';
exports.HEADING_TOKEN_TEXT = 'the heading typography tokens were removed. Use the headline or title tokens.';
function removedHelperText(name) {
    return `${name} was removed. It is no longer needed, remove this usage.`;
}
function removedAnimationHelpersText(names) {
    return `${names.join(', ')} ${names.length === 1 ? 'was' : 'were'} removed. Use the CSS animation classes or animateHeight() from @clr/angular/utils, see the Update v18 to v19 guide.`;
}
function tsTodo(text) {
    return `// ${exports.TODO_MARKER} ${text}`;
}
function htmlTodo(text) {
    return `<!-- ${exports.TODO_MARKER} ${text} -->`;
}
function cssTodo(text) {
    return `/* ${exports.TODO_MARKER} ${text} */`;
}
//# sourceMappingURL=todos.js.map