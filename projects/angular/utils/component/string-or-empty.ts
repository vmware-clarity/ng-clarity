/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

/**
 * Input transform: `null` and `undefined` become an empty string.
 *
 * Use it whenever possible instead of an inline arrow function. When an `@Input` has an inline transform, the line
 * becomes too long and Prettier wraps it, while eslint's decorator-position rule requires it to be inline.
 */
export function stringOrEmpty(value: string | null | undefined): string {
  return value ?? '';
}
