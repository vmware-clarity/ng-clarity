/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

// @vitest-environment node

// The package is partially compiled. Apps link it at build time; here the compiler links it at runtime.
import '@angular/compiler';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Imports the built package in plain Node, as server-side rendering does, to make sure the icon entry point does not
// touch `window` or `document` when it loads. Needs `npm run _build:angular` first.
const iconEntryPoint = resolve('dist/clr-angular/fesm2022/clr-angular-icon.mjs');

describe('icon entry point in Node', () => {
  it('runs without a DOM', () => {
    expect(globalThis.window).toBeUndefined();
    expect(globalThis.document).toBeUndefined();
  });

  it('imports and registers icons', async () => {
    expect(existsSync(iconEntryPoint), `${iconEntryPoint} not found, build clr-angular first`).toBe(true);

    const { ClarityIcons, homeIcon } = await import(pathToFileURL(iconEntryPoint).href);
    ClarityIcons.addIcons(homeIcon);

    expect(ClarityIcons.getIconShape('home')).toBe(homeIcon[1]);
  });
});
