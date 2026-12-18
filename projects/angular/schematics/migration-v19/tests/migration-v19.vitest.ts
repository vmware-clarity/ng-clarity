/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { logging } from '@angular-devkit/core';
import { HostTree, SchematicContext } from '@angular-devkit/schematics';
import { readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

import { CLARITY_MODULE_TODO, migrate, transformV19 } from '../index';
import { NAMESPACE_IMPORT_TODO } from '../root-imports';

describe('v19 migration', () => {
  describe('ClrPopoverModuleNext rename', () => {
    it('should rename ClrPopoverModuleNext to ClrPopoverCommonModule in imports and usages', () => {
      const result = transformV19(`import { ClrPopoverModuleNext } from '@clr/angular/popover/common';
@NgModule({ imports: [ClrPopoverModuleNext] })
export class AppModule {}`);

      expect(result).toBe(`import { ClrPopoverCommonModule } from '@clr/angular/popover/common';
@NgModule({ imports: [ClrPopoverCommonModule] })
export class AppModule {}`);
    });

    it('should not rename names that only contain ClrPopoverModuleNext', () => {
      const text = `const MyClrPopoverModuleNextList = [ClrPopoverModuleNextConfig];`;

      expect(transformV19(text)).toBe(text);
    });
  });

  describe('ClarityModule', () => {
    it('should add a TODO above an import of ClarityModule and keep ClarityModule on the root', () => {
      const result = transformV19(`import { ClarityModule, ClrModalModule } from '@clr/angular';`);

      expect(result).toBe(`${CLARITY_MODULE_TODO}
import { ClarityModule } from '@clr/angular';
import { ClrModalModule } from '@clr/angular/modal';`);
    });

    it('should keep the indentation of the import', () => {
      const result = transformV19(`  import {
    ClarityModule,
  } from "@clr/angular"`);

      expect(result).toBe(`  ${CLARITY_MODULE_TODO}
  import {
    ClarityModule,
  } from "@clr/angular"`);
    });

    it('should add a TODO above a namespace import when ClarityModule is used through it', () => {
      const result = transformV19(`import * as clr from '@clr/angular';
@NgModule({ imports: [clr.ClarityModule] })`);

      expect(result).toBe(`${NAMESPACE_IMPORT_TODO}
${CLARITY_MODULE_TODO}
import * as clr from '@clr/angular';
@NgModule({ imports: [clr.ClarityModule] })`);
    });

    it('should add a TODO above a re-export of ClarityModule', () => {
      const result = transformV19(`export { ClarityModule } from '@clr/angular';`);

      expect(result).toBe(`${CLARITY_MODULE_TODO}
export { ClarityModule } from '@clr/angular';`);
    });

    it('should add the TODO once per file, above the first root import', () => {
      const result = transformV19(`import { ClrModalModule } from './local';
import { ClarityModule } from '@clr/angular';
import * as clr from '@clr/angular';`);

      expect(result).toBe(`import { ClrModalModule } from './local';
${CLARITY_MODULE_TODO}
import { ClarityModule } from '@clr/angular';
${NAMESPACE_IMPORT_TODO}
import * as clr from '@clr/angular';`);
    });

    it('should not put the TODO above an earlier import without a semicolon', () => {
      const result = transformV19(`import { Foo } from './foo'
import { ClarityModule } from '@clr/angular'`);

      expect(result).toBe(`import { Foo } from './foo'
${CLARITY_MODULE_TODO}
import { ClarityModule } from '@clr/angular'`);
    });

    it('should not add a TODO when ClarityModule is only mentioned without a root import', () => {
      const text = `import { ClrModalModule } from '@clr/angular/modal';
// ClarityModule was removed from this file`;

      expect(transformV19(text)).toBe(text);
    });

    it('should add the TODO only once when run again', () => {
      const once = transformV19(`import { ClarityModule } from '@clr/angular';`);

      expect(transformV19(once)).toBe(once);
      expect(once.split(CLARITY_MODULE_TODO).length).toBe(2);
    });

    it('should not change imports without ClarityModule or names that only contain it', () => {
      const text = `import { ClrModalModule } from '@clr/angular/modal';
import { MyClarityModule } from './my-clarity.module';`;

      expect(transformV19(text)).toBe(text);
    });
  });

  describe('schematic', () => {
    it('should update TypeScript files in the tree and skip other files', () => {
      const tree = new HostTree();
      tree.create('/src/app.module.ts', `import { ClrPopoverModuleNext } from '@clr/angular/popover/common';`);
      tree.create('/src/readme.md', `import { ClrPopoverModuleNext } from '@clr/angular/popover/common';`);
      tree.create('/src/untouched.ts', `export const a = 1;`);

      migrate()(tree, { logger: new logging.NullLogger() } as unknown as SchematicContext);

      expect(tree.readText('/src/app.module.ts')).toBe(
        `import { ClrPopoverCommonModule } from '@clr/angular/popover/common';`
      );
      expect(tree.readText('/src/readme.md')).toBe(
        `import { ClrPopoverModuleNext } from '@clr/angular/popover/common';`
      );
      expect(tree.readText('/src/untouched.ts')).toBe(`export const a = 1;`);
    });

    it('should run the API, template and style migrations', () => {
      const tree = new HostTree();
      tree.create(
        '/src/header.ts',
        `import { ClrHeader } from '@clr/angular';
export class H extends ClrHeader {
  ngOnDestroy() {
    super.ngOnDestroy();
  }
}`
      );
      tree.create('/src/app.html', `<nav class="sub-nav"></nav>`);
      tree.create('/src/app.css', `a { color: var(--cds-alias-object-interaction-info-click); }`);

      migrate()(tree, { logger: new logging.NullLogger() } as unknown as SchematicContext);

      expect(tree.readText('/src/header.ts')).not.toContain('super.ngOnDestroy()');
      expect(tree.readText('/src/app.html')).toBe(`<nav class="subnav"></nav>`);
      expect(tree.readText('/src/app.css')).toBe(`a { color: var(--cds-alias-object-interaction-info-active); }`);
    });

    it('should not warn about root imports of removed helpers that the API migration removes', () => {
      const tree = new HostTree();
      tree.create(
        '/src/app.ts',
        `import { ClrDatagridModule, DatagridWillyWonka } from '@clr/angular';
@Component({ imports: [ClrDatagridModule, DatagridWillyWonka] })
export class A {}`
      );
      const logger = new logging.Logger('test');
      const warnings: string[] = [];
      logger.subscribe(entry => entry.level === 'warn' && warnings.push(entry.message));

      migrate()(tree, { logger } as unknown as SchematicContext);

      expect(tree.readText('/src/app.ts')).toBe(`import { ClrDatagridModule } from '@clr/angular/data/datagrid';
@Component({ imports: [ClrDatagridModule] })
export class A {}`);
      expect(warnings).toEqual([]);
    });

    it('should move the ClrIcon that replaces a removed icon symbol off the root', () => {
      const tree = new HostTree();
      tree.create('/src/app.ts', `import { ClrIconModule, ClrModalModule } from '@clr/angular';`);
      const logger = new logging.Logger('test');
      const warnings: string[] = [];
      logger.subscribe(entry => entry.level === 'warn' && warnings.push(entry.message));

      migrate()(tree, { logger } as unknown as SchematicContext);

      expect(tree.readText('/src/app.ts')).toBe(`import { ClrIcon } from '@clr/angular/icon';
import { ClrModalModule } from '@clr/angular/modal';`);
      expect(warnings).toEqual([]);
    });

    it('should warn about files that still reference the root after the migration', () => {
      const tree = new HostTree();
      tree.create('/src/re-export.ts', `export * from '@clr/angular';`);
      tree.create('/src/lazy.ts', `const clr = import('@clr/angular');`);
      tree.create('/src/moved.ts', `import { ClrModalModule } from '@clr/angular';`);
      tree.create('/src/clarity.ts', `import { ClarityModule } from '@clr/angular';`);
      const logger = new logging.Logger('test');
      const warnings: string[] = [];
      logger.subscribe(entry => entry.level === 'warn' && warnings.push(entry.message));

      migrate()(tree, { logger } as unknown as SchematicContext);

      expect(warnings).toHaveLength(2);
      expect(warnings).toEqual(
        expect.arrayContaining([expect.stringContaining('/src/re-export.ts'), expect.stringContaining('/src/lazy.ts')])
      );
    });

    it('should be registered in the collection as the 19.0.0 migration', () => {
      const collection = JSON.parse(readFileSync(join(__dirname, '../../collection.json'), 'utf-8'));

      expect(collection.schematics['migration-v19']).toEqual(
        expect.objectContaining({ version: '19.0.0', factory: './migration-v19/index#migrate' })
      );
    });
  });
});
