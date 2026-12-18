/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { HostTree, Rule } from '@angular-devkit/schematics';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { createContext } from '../../ng-update/tests/test-helpers';
import {
  migrateIcons,
  renameInMarkup,
  renameInStyles,
  renameInTypeScript,
  replaceRemovedSymbols,
} from '../icon-migration';

describe('v19 icon migration', () => {
  describe('renameInMarkup', () => {
    it('renames opening, closing and self-closing tags', () => {
      expect(renameInMarkup(`<cds-icon shape="user"></cds-icon><cds-icon [shape]="s" />`)).toBe(
        `<clr-icon shape="user"></clr-icon><clr-icon [shape]="s" />`
      );
    });

    it('renames multiline tags', () => {
      expect(renameInMarkup(`<cds-icon\n  shape="user"\n></cds-icon>`)).toBe(`<clr-icon\n  shape="user"\n></clr-icon>`);
    });

    it('renames HTML-escaped tags in code samples', () => {
      expect(renameInMarkup(`&lt;cds-icon shape="user"&gt;&lt;/cds-icon&gt;`)).toBe(
        `&lt;clr-icon shape="user"&gt;&lt;/clr-icon&gt;`
      );
    });

    it('leaves attribute values and text alone', () => {
      const html = `<div class="cds-icon" title="cds-icon"></div><app-cds-icon></app-cds-icon> cds-icon`;
      expect(renameInMarkup(html)).toBe(html);
    });
  });

  describe('renameInStyles', () => {
    it('renames element selectors', () => {
      expect(renameInStyles(`.btn cds-icon, cds-icon.is-error, a > cds-icon[shape='x'], :not(cds-icon) {}`)).toBe(
        `.btn clr-icon, clr-icon.is-error, a > clr-icon[shape='x'], :not(clr-icon) {}`
      );
    });

    it('leaves classes, ids, attribute selectors, custom properties and paths alone', () => {
      const scss = `@use 'cds-icon';\n.cds-icon, #cds-icon, [cds-icon], .cds-icon-item { --cds-icon-size: 1; }`;
      expect(renameInStyles(scss)).toBe(scss);
    });
  });

  describe('renameInTypeScript', () => {
    it('renames tags in inline templates', () => {
      expect(renameInTypeScript(`@Component({ template: \`<cds-icon class="cds-icon"></cds-icon>\` })`)).toBe(
        `@Component({ template: \`<clr-icon class="cds-icon"></clr-icon>\` })`
      );
    });

    it('renames selectors in DOM queries and inline styles', () => {
      expect(
        renameInTypeScript(
          `el.querySelector('cds-icon'); By.css("button cds-icon"); x = \`\${a} cds-icon\`; styles: ['cds-icon { }']`
        )
      ).toBe(
        `el.querySelector('clr-icon'); By.css("button clr-icon"); x = \`\${a} clr-icon\`; styles: ['clr-icon { }']`
      );
    });

    it('leaves customElements calls, comments, imports and attribute selectors alone', () => {
      const code = [
        `import './cds-icon';`,
        `// a cds-icon comment`,
        `customElements.get('cds-icon');`,
        `el.querySelector('[cds-icon]');`,
        `el.className = 'x.cds-icon';`,
      ].join('\n');
      expect(renameInTypeScript(code)).toBe(code);
    });
  });

  describe('replaceRemovedSymbols', () => {
    it('renames ClrIconModule to ClrIcon', () => {
      expect(
        replaceRemovedSymbols(`import { ClrIconModule } from '@clr/angular';\n@NgModule({ imports: [ClrIconModule] })`)
      ).toBe(`import { ClrIcon } from '@clr/angular';\n@NgModule({ imports: [ClrIcon] })`);
    });

    it('renames ClrIconCustomTag, CdsIconCustomTag and a CLR_ICON_DIRECTIVES spread to ClrIcon', () => {
      expect(
        replaceRemovedSymbols(
          `import { CLR_ICON_DIRECTIVES, CdsIconCustomTag, ClrIconCustomTag } from "@clr/angular/icon";\nimports: [...CLR_ICON_DIRECTIVES, ClrIconCustomTag, CdsIconCustomTag]`
        )
      ).toBe(`import { ClrIcon } from "@clr/angular/icon";\nimports: [ClrIcon]`);
    });

    it('drops the removed symbols where ClrIcon is already listed', () => {
      expect(
        replaceRemovedSymbols(
          `import { ClrAlertModule, ClrIcon, ClrIconModule } from '@clr/angular';\nimports: [ClrIcon, ClrIconModule, ClrAlertModule]`
        )
      ).toBe(`import { ClrAlertModule, ClrIcon } from '@clr/angular';\nimports: [ClrIcon, ClrAlertModule]`);
    });

    it('imports ClrIcon once when two import statements bring in removed symbols', () => {
      expect(
        replaceRemovedSymbols(
          `import { ClrIconModule } from '@clr/angular';\nimport { ClrIconModule, renderIcon } from '@clr/angular/icon';\nimports: [ClrIconModule]`
        )
      ).toBe(
        `import { ClrIcon } from '@clr/angular';\nimport { renderIcon } from '@clr/angular/icon';\nimports: [ClrIcon]`
      );
    });

    it('handles the imports of a code sample in a string on their own', () => {
      const code = [
        `import { ClrIcon, ClrIconModule } from '@clr/angular';`,
        "const example = `import { ClrIconModule } from '@clr/angular';`;",
      ].join('\n');
      expect(replaceRemovedSymbols(code)).toBe(
        [`import { ClrIcon } from '@clr/angular';`, "const example = `import { ClrIcon } from '@clr/angular';`;"].join(
          '\n'
        )
      );
    });

    it('drops an import statement left empty', () => {
      expect(
        replaceRemovedSymbols(
          `import { ClrIcon } from '@clr/angular/icon';\nimport { ClrIconModule } from '@clr/angular';\nimports: [ClrIconModule]`
        )
      ).toBe(`import { ClrIcon } from '@clr/angular/icon';\nimports: [ClrIcon]`);
    });

    it('drops removed symbols from multiline lists', () => {
      expect(replaceRemovedSymbols(`import {\n  ClrIcon,\n  ClrIconModule,\n} from '@clr/angular';`)).toBe(
        `import {\n  ClrIcon,\n} from '@clr/angular';`
      );
    });

    it('keeps an aliased import', () => {
      expect(replaceRemovedSymbols(`import { ClrIcon, ClrIconModule as Icons } from '@clr/angular';`)).toBe(
        `import { ClrIcon, ClrIcon as Icons } from '@clr/angular';`
      );
    });

    it('leaves files that do not import the removed symbols from Clarity alone', () => {
      const text = `import { ClrIconModule } from './my-icons';\nimports: [ClrIconModule]`;
      expect(replaceRemovedSymbols(text)).toBe(text);
    });

    it('leaves longer identifiers alone', () => {
      expect(
        replaceRemovedSymbols(`import { ClrIconModule } from '@clr/angular';\nconst c: ClrIconModuleConfig = {};`)
      ).toBe(`import { ClrIcon } from '@clr/angular';\nconst c: ClrIconModuleConfig = {};`);
    });
  });

  describe('migrateIcons', () => {
    it('updates templates, styles and TypeScript files', () => {
      const tree = new HostTree();
      tree.create('/src/app.component.html', `<cds-icon shape="home"></cds-icon>`);
      tree.create('/src/app.component.scss', `cds-icon { color: red; }`);
      tree.create(
        '/src/app.component.ts',
        `import { ClrIconModule } from '@clr/angular';\n@Component({ imports: [ClrIconModule], template: '<cds-icon></cds-icon>' })`
      );
      tree.create('/node_modules/lib/index.html', `<cds-icon></cds-icon>`);

      migrateIcons()(tree, createContext());

      expect(tree.readText('/src/app.component.html')).toBe(`<clr-icon shape="home"></clr-icon>`);
      expect(tree.readText('/src/app.component.scss')).toBe(`clr-icon { color: red; }`);
      expect(tree.readText('/src/app.component.ts')).toBe(
        `import { ClrIcon } from '@clr/angular';\n@Component({ imports: [ClrIcon], template: '<clr-icon></clr-icon>' })`
      );
      expect(tree.readText('/node_modules/lib/index.html')).toBe(`<cds-icon></cds-icon>`);
    });
  });

  // `ng update` resolves the factory with require(), which can't load the TypeScript sources the tests run on,
  // so this resolves each entry's factory the same way and runs it.
  describe('collection.json', () => {
    const collectionDir = join(__dirname, '../..');
    const collection = JSON.parse(readFileSync(join(collectionDir, 'collection.json'), 'utf-8'));

    it('runs migration-v19 on ng update to 19.0.0', () => {
      expect(collection.schematics['migration-v19'].version).toBe('19.0.0');
    });

    for (const name of ['migration-v19', 'migrate-v19']) {
      it(`runs the icon migration as ${name}`, async () => {
        const [modulePath, exportName] = collection.schematics[name].factory.split('#');
        const factory: () => Rule = (await import(join(collectionDir, modulePath)))[exportName];
        const tree = new HostTree();
        tree.create('/src/app.component.html', `<cds-icon shape="home"></cds-icon>`);

        await factory()(tree, createContext());

        expect(tree.readText('/src/app.component.html')).toBe(`<clr-icon shape="home"></clr-icon>`);
      });
    }
  });
});
