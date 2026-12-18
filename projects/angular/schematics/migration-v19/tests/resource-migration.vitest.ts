/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { logging } from '@angular-devkit/core';
import { HostTree, SchematicContext } from '@angular-devkit/schematics';
import { describe, expect, it } from 'vitest';

import { migrateResources, transformInlineResources } from '../resource-migration';
import { cssTodo, HEADING_TOKEN_TEXT, htmlTodo, PROGRESS_FLASH_INPUT_TEXT } from '../todos';

describe('v19 resource migration', () => {
  describe('inline resources', () => {
    it('should migrate a multi-line inline template', () => {
      const result = transformInlineResources(`@Component({
  selector: 'app-root',
  template: \`
    <clr-progress-bar clrFlash></clr-progress-bar>
  \`,
})
export class AppComponent {}`);

      expect(result).toBe(`@Component({
  selector: 'app-root',
  template: \`
    ${htmlTodo(PROGRESS_FLASH_INPUT_TEXT)}
    <clr-progress-bar></clr-progress-bar>
  \`,
})
export class AppComponent {}`);
    });

    it('should keep a single-quoted inline template on one line', () => {
      const result = transformInlineResources(
        `@Component({ selector: 'a', template: '<clr-progress-bar clrFlash></clr-progress-bar>' })\nexport class A {}`
      );

      expect(result).toBe(
        `@Component({ selector: 'a', template: '${htmlTodo(PROGRESS_FLASH_INPUT_TEXT)}<clr-progress-bar></clr-progress-bar>' })\nexport class A {}`
      );
    });

    it('should migrate inline styles given as a string or an array', () => {
      const result =
        transformInlineResources(`@Component({ selector: 'a', template: '', styles: ['.sub-nav { color: red; }'] })
export class A {}
@Component({
  selector: 'b',
  template: '',
  styles: \`
    h2 { font-size: var(--cds-alias-typography-heading-font-size); }
  \`,
})
export class B {}`);

      expect(result).toBe(`@Component({ selector: 'a', template: '', styles: ['.subnav { color: red; }'] })
export class A {}
@Component({
  selector: 'b',
  template: '',
  styles: \`
    ${cssTodo(HEADING_TOKEN_TEXT)}
    h2 { font-size: var(--cds-alias-typography-heading-font-size); }
  \`,
})
export class B {}`);
    });

    it('should rename -click tokens in other strings', () => {
      expect(
        transformInlineResources(`el.style.setProperty('color', 'var(--cds-alias-object-interaction-info-click)');`)
      ).toBe(`el.style.setProperty('color', 'var(--cds-alias-object-interaction-info-active)');`);
    });

    it('should not change templates with substitutions or strings outside a Component decorator', () => {
      const text = `const sample = '<clr-progress-bar clrFlash></clr-progress-bar>';
@Component({ selector: 'a', template: \`<clr-progress-bar clrFlash>\${x}</clr-progress-bar>\` })
export class A {}`;

      expect(transformInlineResources(text)).toBe(text);
    });
  });

  describe('schematic', () => {
    it('should update templates, stylesheets and TypeScript files in the tree', () => {
      const tree = new HostTree();
      tree.create('/src/app.html', `<clr-progress-bar clrFlash></clr-progress-bar>`);
      tree.create('/src/app.scss', `.sub-nav { color: red; }`);
      tree.create(
        '/src/app.ts',
        `@Component({ selector: 'a', template: '<nav class="sub-nav"></nav>' })\nexport class A {}`
      );
      tree.create('/node_modules/lib/x.scss', `.sub-nav { color: red; }`);

      migrateResources()(tree, { logger: new logging.NullLogger() } as unknown as SchematicContext);

      expect(tree.readText('/src/app.html')).toBe(
        `${htmlTodo(PROGRESS_FLASH_INPUT_TEXT)}\n<clr-progress-bar></clr-progress-bar>`
      );
      expect(tree.readText('/src/app.scss')).toBe(`.subnav { color: red; }`);
      expect(tree.readText('/src/app.ts')).toBe(
        `@Component({ selector: 'a', template: '<nav class="subnav"></nav>' })\nexport class A {}`
      );
      expect(tree.readText('/node_modules/lib/x.scss')).toBe(`.sub-nav { color: red; }`);
    });
  });
});
