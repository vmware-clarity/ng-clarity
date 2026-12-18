/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { describe, expect, it } from 'vitest';

import { transformMarkup } from '../markup-migration';
import {
  FILE_INPUT_CLASS_TEXT,
  HEADING_TOKEN_TEXT,
  htmlTodo,
  PROGRESS_FLASH_CLASS_TEXT,
  PROGRESS_FLASH_INPUT_TEXT,
  TOGGLE_NAV_TEXT,
} from '../todos';

const FLASH_TODO = htmlTodo(PROGRESS_FLASH_INPUT_TEXT);
const TOGGLE_TODO = htmlTodo(TOGGLE_NAV_TEXT);

describe('v19 markup migration', () => {
  describe('clrFlash and clrFlashDanger', () => {
    it('should remove the bindings from clr-progress-bar and add a TODO above it', () => {
      const result = transformMarkup(`<div>
  <clr-progress-bar [clrValue]="value" clrFlash [clrFlashDanger]="failed"></clr-progress-bar>
</div>`);

      expect(result).toBe(`<div>
  ${FLASH_TODO}
  <clr-progress-bar [clrValue]="value"></clr-progress-bar>
</div>`);
    });

    it('should remove static values and attributes on their own lines', () => {
      const result = transformMarkup(`<clr-progress-bar
  clrValue="50"
  clrFlash="true"
  clrFlashDanger='false'
></clr-progress-bar>`);

      expect(result).toBe(`${FLASH_TODO}
<clr-progress-bar
  clrValue="50"
></clr-progress-bar>`);
    });

    it('should put the TODO directly before the tag when the tag does not start its line', () => {
      expect(transformMarkup(`<td><clr-progress-bar clrFlash></clr-progress-bar></td>`)).toBe(
        `<td>${FLASH_TODO}<clr-progress-bar></clr-progress-bar></td>`
      );
    });

    it('should not touch other elements or inputs with longer names', () => {
      const text = `<my-bar clrFlash></my-bar>
<clr-progress-bar [clrFlashing]="x"></clr-progress-bar>`;

      expect(transformMarkup(text)).toBe(text);
    });

    it('should not change a progress bar inside an HTML comment', () => {
      const text = `<!-- <clr-progress-bar clrFlash></clr-progress-bar> -->`;

      expect(transformMarkup(text)).toBe(text);
    });

    it('should not add a second TODO when run again', () => {
      const once = transformMarkup(`  <clr-progress-bar clrFlash></clr-progress-bar>`);

      expect(transformMarkup(once)).toBe(once);
    });

    it('should keep the TODO on the same line in a single-line inline template', () => {
      expect(transformMarkup(`<clr-progress-bar clrFlash></clr-progress-bar>`, true)).toBe(
        `${FLASH_TODO}<clr-progress-bar></clr-progress-bar>`
      );
    });
  });

  describe('ClrHeader.toggleNav', () => {
    it('should add a TODO above elements that call toggleNav on a clr-header reference', () => {
      const result = transformMarkup(`<clr-header #header></clr-header>
<button (click)="header.toggleNav(1)">Menu</button>
<button (click)="other.toggleNav(1)">Other</button>`);

      expect(result).toBe(`<clr-header #header></clr-header>
${TOGGLE_TODO}
<button (click)="header.toggleNav(1)">Menu</button>
<button (click)="other.toggleNav(1)">Other</button>`);
    });

    it('should not add a TODO for toggleNav calls without a clr-header reference', () => {
      const text = `<button (click)="toggleNav()">Menu</button>`;

      expect(transformMarkup(text)).toBe(text);
    });
  });

  describe('removed classes', () => {
    it('should rename the sub-nav class to subnav', () => {
      expect(transformMarkup(`<nav class="sub-nav clr-nav-level-1" [class.sub-nav]="on"></nav>`)).toBe(
        `<nav class="subnav clr-nav-level-1" [class.subnav]="on"></nav>`
      );
    });

    it('should rename the settings class to header-actions inside a header only', () => {
      const result = transformMarkup(`<clr-header>
  <div class="settings"></div>
</clr-header>
<header class="header header-6">
  <div class="settings"></div>
</header>
<div class="settings"></div>`);

      expect(result).toBe(`<clr-header>
  <div class="header-actions"></div>
</clr-header>
<header class="header header-6">
  <div class="header-actions"></div>
</header>
<div class="settings"></div>`);
    });

    it('should rename the settings class in every kind of v18 header, up to its own closing tag', () => {
      const result = transformMarkup(`<header class="header-6">
  <div class="settings"></div>
</header>
<header>
  <div class="settings"></div>
</header>
<div class="header">
  <div class="branding"><div></div></div>
  <div class="settings"></div>
</div>
<clr-header><div class="settings"></div></clr-header>
<!-- <header> -->
<div class="settings"></div>`);

      expect(result).toBe(`<header class="header-6">
  <div class="header-actions"></div>
</header>
<header>
  <div class="header-actions"></div>
</header>
<div class="header">
  <div class="branding"><div></div></div>
  <div class="header-actions"></div>
</div>
<clr-header><div class="header-actions"></div></clr-header>
<!-- <header> -->
<div class="settings"></div>`);
    });

    it('should add a TODO above elements with the legacy file input classes', () => {
      const result = transformMarkup(`<div class="clr-file-wrapper">
  <input type="file" class="clr-file" />
</div>
<div class="clr-file-input-wrapper"></div>`);

      expect(result).toBe(`${htmlTodo(FILE_INPUT_CLASS_TEXT)}
<div class="clr-file-wrapper">
  ${htmlTodo(FILE_INPUT_CLASS_TEXT)}
  <input type="file" class="clr-file" />
</div>
<div class="clr-file-input-wrapper"></div>`);
    });

    it('should add a TODO above progress elements with a flash class', () => {
      const result = transformMarkup(`<div class="progress flash-danger"><progress value="0"></progress></div>
<div class="flash"></div>`);

      expect(result).toBe(`${htmlTodo(PROGRESS_FLASH_CLASS_TEXT)}
<div class="progress flash-danger"><progress value="0"></progress></div>
<div class="flash"></div>`);
    });
  });

  describe('design tokens', () => {
    it('should rename -click tokens and add a TODO above elements that use heading tokens', () => {
      const result = transformMarkup(`<p style="color: var(--cds-alias-object-interaction-info-click)"></p>
<h2 style="font-size: var(--cds-alias-typography-heading-font-size)"></h2>`);

      expect(result).toBe(`<p style="color: var(--cds-alias-object-interaction-info-active)"></p>
${htmlTodo(HEADING_TOKEN_TEXT)}
<h2 style="font-size: var(--cds-alias-typography-heading-font-size)"></h2>`);
    });
  });

  it('should leave markup without removed names unchanged', () => {
    const text = `<clr-progress-bar [clrValue]="50" clrLabeled></clr-progress-bar>
<nav class="subnav"></nav>`;

    expect(transformMarkup(text)).toBe(text);
  });
});
