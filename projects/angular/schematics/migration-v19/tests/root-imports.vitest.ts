/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { describe, expect, it } from 'vitest';

import { CLARITY_MODULE_TODO, transformV19 } from '../index';
import { ROOT_IMPORT_MAP } from '../root-import-map.generated';
import { migrateRootImports, NAMESPACE_IMPORT_TODO } from '../root-imports';

const map = {
  ClarityIcons: '@clr/angular/icon',
  angleIcon: '@clr/angular/icon',
  ClrDatagridModule: '@clr/angular/data/datagrid',
  ClrDatagridStateInterface: '@clr/angular/data/datagrid',
  ClrModalModule: '@clr/angular/modal',
};

describe('v19 migration: root imports', () => {
  it('should split a root import by entry point, sorted by entry point', () => {
    const result = migrateRootImports(
      `import { ClrDatagridModule, ClrModalModule, ClarityIcons, angleIcon } from '@clr/angular';`,
      map
    );

    expect(result).toBe(`import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClarityIcons, angleIcon } from '@clr/angular/icon';
import { ClrModalModule } from '@clr/angular/modal';`);
  });

  it('should handle multi-line lists with aliases, type modifiers and comments', () => {
    const result = migrateRootImports(
      `  import {
    // the grid
    ClrDatagridModule as Grid,
    type ClrDatagridStateInterface,
    /* icons */ ClarityIcons,
  } from "@clr/angular"`,
      map
    );

    expect(result)
      .toBe(`  import { ClrDatagridModule as Grid, type ClrDatagridStateInterface } from "@clr/angular/data/datagrid";
  import { ClarityIcons } from "@clr/angular/icon";`);
  });

  it('should keep import type', () => {
    expect(migrateRootImports(`import type { ClrDatagridStateInterface } from '@clr/angular';`, map)).toBe(
      `import type { ClrDatagridStateInterface } from '@clr/angular/data/datagrid';`
    );
  });

  it('should split re-exports', () => {
    expect(migrateRootImports(`export { ClrModalModule, ClarityIcons } from '@clr/angular';`, map)).toBe(
      `export { ClarityIcons } from '@clr/angular/icon';
export { ClrModalModule } from '@clr/angular/modal';`
    );
  });

  it('should keep ClarityModule and unknown names on the root', () => {
    expect(migrateRootImports(`import { ClarityModule, Unknown, ClrModalModule } from '@clr/angular';`, map)).toBe(
      `import { ClarityModule, Unknown } from '@clr/angular';
import { ClrModalModule } from '@clr/angular/modal';`
    );
  });

  it('should leave an import with only ClarityModule as it is', () => {
    const text = `import { ClarityModule } from '@clr/angular';`;

    expect(migrateRootImports(text, map)).toBe(text);
  });

  it('should add a TODO above a namespace import, once', () => {
    const once = migrateRootImports(`  import * as clr from '@clr/angular';`, map);

    expect(once).toBe(`  ${NAMESPACE_IMPORT_TODO}
  import * as clr from '@clr/angular';`);
    expect(migrateRootImports(once, map)).toBe(once);
  });

  it('should leave entry point imports and other packages alone', () => {
    const text = `import { ClrModalModule } from '@clr/angular/modal';
import { Foo } from '@clr/angular-extras';
import { Bar } from '@clr/addons';`;

    expect(migrateRootImports(text, map)).toBe(text);
  });

  it('should not change text that is already migrated', () => {
    const once = migrateRootImports(`import { ClrModalModule, ClarityModule } from '@clr/angular';`, map);

    expect(migrateRootImports(once, map)).toBe(once);
  });

  describe('in transformV19', () => {
    it('should move root imports and add the ClarityModule TODO above what stays on the root', () => {
      const result = transformV19(`import { ClarityModule, ClrModalModule } from '@clr/angular';`);

      expect(result).toBe(`${CLARITY_MODULE_TODO}
import { ClarityModule } from '@clr/angular';
import { ClrModalModule } from '@clr/angular/modal';`);
    });

    it('should move root imports in a file without ClarityModule', () => {
      expect(transformV19(`import { ClrPopoverModuleNext } from '@clr/angular';`)).toBe(
        `import { ClrPopoverCommonModule } from '@clr/angular/popover/common';`
      );
    });
  });

  describe('generated map', () => {
    it('should map root symbols to the entry points that own them', () => {
      expect(ROOT_IMPORT_MAP['ClrDatagridModule']).toBe('@clr/angular/data/datagrid');
      expect(ROOT_IMPORT_MAP['ClarityIcons']).toBe('@clr/angular/icon');
      expect(ROOT_IMPORT_MAP['ClrModalModule']).toBe('@clr/angular/modal');
      expect(ROOT_IMPORT_MAP['ClrPopoverCommonModule']).toBe('@clr/angular/popover/common');
    });

    it('should not map ClarityModule, which only the root exports', () => {
      expect(ROOT_IMPORT_MAP['ClarityModule']).toBeUndefined();
    });
  });
});
