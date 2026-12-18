/** Replaces `text.slice(start, end)` with `text`. An insertion has `start === end`. */
export interface TextEdit {
    readonly start: number;
    readonly end: number;
    readonly text: string;
}
/**
 * Applies the edits to the text. Identical edits are applied once, and an edit that overlaps one already applied is
 * skipped. Insertions at the same position keep their order.
 */
export declare function applyEdits(text: string, edits: readonly (TextEdit | undefined)[]): string;
export declare function lineStartOf(text: string, position: number): number;
/** Whether only spaces and tabs come before `position` on its line. */
export declare function startsLine(text: string, position: number): boolean;
/**
 * Puts `comment` on its own line above the line that contains `position`, with the indentation and the line ending of
 * that line.
 */
export declare function todoAboveLine(text: string, position: number, comment: string): TextEdit | undefined;
/** Puts `comment` directly before `position`, unless it is already among the TODO comments right before it. */
export declare function todoBefore(text: string, position: number, comment: string, separator?: string): TextEdit | undefined;
/** Puts `comment` at the start of the text, unless it is already among the TODO comments the text starts with. */
export declare function todoAtStart(text: string, comment: string, separator?: string): TextEdit | undefined;
