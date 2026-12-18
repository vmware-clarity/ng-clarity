/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { describe, expect, it } from 'vitest';

import { transformStyles } from '../style-migration';
import {
  cssTodo,
  FILE_INPUT_CLASS_TEXT,
  HEADING_TOKEN_TEXT,
  PROGRESS_FLASH_CLASS_TEXT,
  SETTINGS_CLASS_TEXT,
} from '../todos';

describe('v19 style migration', () => {
  describe('interaction -click tokens', () => {
    it('should rename every -click custom property to -active', () => {
      const result = transformStyles(
        ['info', 'success', 'warning', 'danger', 'neutral', 'inverse']
          .map(name => `a { color: var(--cds-alias-object-interaction-${name}-click); }`)
          .join('\n')
      );

      expect(result).toBe(
        ['info', 'success', 'warning', 'danger', 'neutral', 'inverse']
          .map(name => `a { color: var(--cds-alias-object-interaction-${name}-active); }`)
          .join('\n')
      );
    });

    it('should rename the -click Sass variables to -active', () => {
      expect(transformStyles(`a { color: $cds-alias-object-interaction-danger-click; }`)).toBe(
        `a { color: $cds-alias-object-interaction-danger-active; }`
      );
    });

    it('should not rename longer names or interaction tokens that were not removed', () => {
      const text = `a { color: var(--cds-alias-object-interaction-info-click-x); background: var(--cds-alias-object-interaction-background-active); }`;

      expect(transformStyles(text)).toBe(text);
    });
  });

  describe('heading typography tokens', () => {
    it('should add a TODO above each line that uses a heading token, keeping the indentation', () => {
      const result = transformStyles(`h2 {
  font-size: var(--cds-alias-typography-heading-font-size);
  font-weight: $cds-alias-typography-heading-font-weight;
  line-height: 1;
}`);

      expect(result).toBe(`h2 {
  ${cssTodo(HEADING_TOKEN_TEXT)}
  font-size: var(--cds-alias-typography-heading-font-size);
  ${cssTodo(HEADING_TOKEN_TEXT)}
  font-weight: $cds-alias-typography-heading-font-weight;
  line-height: 1;
}`);
    });

    it('should add a TODO for --clr-base-typography-font-size-heading and the -static Sass variables', () => {
      const result = transformStyles(`a { font-size: var(--clr-base-typography-font-size-heading); }
b { font-size: $cds-alias-typography-heading-font-size-static; }`);

      expect(result).toBe(`${cssTodo(HEADING_TOKEN_TEXT)}
a { font-size: var(--clr-base-typography-font-size-heading); }
${cssTodo(HEADING_TOKEN_TEXT)}
b { font-size: $cds-alias-typography-heading-font-size-static; }`);
    });

    it('should not add a TODO for the headline and title tokens', () => {
      const text = `a { font-size: var(--cds-alias-typography-headline-font-size); line-height: var(--cds-alias-typography-title-line-height); }`;

      expect(transformStyles(text)).toBe(text);
    });

    it('should not add the TODO again when run twice', () => {
      const once = transformStyles(`  font-size: var(--cds-alias-typography-heading-font-size);`);

      expect(transformStyles(once)).toBe(once);
    });

    it('should put the TODO at the start of a single-line inline style', () => {
      const result = transformStyles(`h2 { font-size: var(--cds-alias-typography-heading-font-size); }`, true);

      expect(result).toBe(
        `${cssTodo(HEADING_TOKEN_TEXT)} h2 { font-size: var(--cds-alias-typography-heading-font-size); }`
      );
      expect(transformStyles(result, true)).toBe(result);
    });
  });

  describe('removed classes', () => {
    it('should rename .sub-nav selectors to .subnav', () => {
      expect(transformStyles(`.sub-nav .nav-link, .sub-nav.clr-nav-level-1 { color: red; }`)).toBe(
        `.subnav .nav-link, .subnav.clr-nav-level-1 { color: red; }`
      );
    });

    it('should not rename longer class names that start with sub-nav', () => {
      const text = `.sub-nav-item, .my-sub-nav { color: red; }`;

      expect(transformStyles(text)).toBe(text);
    });

    it('should add a TODO above selectors of the legacy file input classes', () => {
      const result = transformStyles(`.clr-file-wrapper { display: block; }
.clr-file { opacity: 0; }
.clr-file-input-wrapper { display: block; }`);

      expect(result).toBe(`${cssTodo(FILE_INPUT_CLASS_TEXT)}
.clr-file-wrapper { display: block; }
${cssTodo(FILE_INPUT_CLASS_TEXT)}
.clr-file { opacity: 0; }
.clr-file-input-wrapper { display: block; }`);
    });

    it('should add a TODO above selectors of the flash progress bar classes', () => {
      const result = transformStyles(`.progress.flash > progress { color: red; }
.progress.flash-danger > progress { color: red; }
.flash { color: blue; }`);

      expect(result).toBe(`${cssTodo(PROGRESS_FLASH_CLASS_TEXT)}
.progress.flash > progress { color: red; }
${cssTodo(PROGRESS_FLASH_CLASS_TEXT)}
.progress.flash-danger > progress { color: red; }
.flash { color: blue; }`);
    });

    it('should rename .settings selectors after a header to .header-actions', () => {
      expect(
        transformStyles(`header .settings .nav-link, .header > .settings, clr-header .settings { color: red; }`)
      ).toBe(`header .header-actions .nav-link, .header > .header-actions, clr-header .header-actions { color: red; }`);
    });

    it('should add a TODO above other .settings selectors of a stylesheet that styles headers', () => {
      const result = transformStyles(`.header {
  .settings { color: red; }
}`);

      expect(result).toBe(`.header {
  ${cssTodo(SETTINGS_CLASS_TEXT)}
  .settings { color: red; }
}`);
    });

    it('should leave .settings selectors alone in a stylesheet without headers', () => {
      const text = `.page-header .settings, .header-6 .settings { color: red; }`;

      expect(transformStyles(text)).toBe(text);
    });

    it('should not add a TODO inside a block comment', () => {
      const result = transformStyles(`/*
 .clr-file-wrapper is styled below
*/
.clr-file-wrapper { display: block; }`);

      expect(result).toBe(`/*
 .clr-file-wrapper is styled below
*/
${cssTodo(FILE_INPUT_CLASS_TEXT)}
.clr-file-wrapper { display: block; }`);
    });

    it('should keep the line endings of the file', () => {
      expect(transformStyles(`a { color: red; }\r\n.clr-file { opacity: 0; }\r\n`)).toBe(
        `a { color: red; }\r\n${cssTodo(FILE_INPUT_CLASS_TEXT)}\r\n.clr-file { opacity: 0; }\r\n`
      );
    });
  });

  it('should leave a stylesheet without removed names unchanged', () => {
    const text = `.subnav { color: var(--cds-alias-object-interaction-info-active); }`;

    expect(transformStyles(text)).toBe(text);
  });
});
