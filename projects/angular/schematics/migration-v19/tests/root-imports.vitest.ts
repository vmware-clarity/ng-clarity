/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { describe, expect, it } from 'vitest';

import { CLARITY_MODULE_TODO, transformV19 } from '../index';
import { ROOT_IMPORT_MAP } from '../root-import-map.generated';
import { hasRootReference, migrateRootImports, NAMESPACE_IMPORT_TODO } from '../root-imports';

const map = {
  ClarityIcons: '@clr/angular/icon',
  ClrModal: '@clr/angular/modal',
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

  it('should leave an empty root import as it is', () => {
    const text = `import {} from '@clr/angular';`;

    expect(migrateRootImports(text, map)).toBe(text);
  });

  it('should use the line ending of a CRLF file', () => {
    expect(
      migrateRootImports(`import { ClrModalModule, ClrDatagridModule } from '@clr/angular';\r\nconst a = 1;\r\n`, map)
    ).toBe(
      `import { ClrDatagridModule } from '@clr/angular/data/datagrid';\r\nimport { ClrModalModule } from '@clr/angular/modal';\r\nconst a = 1;\r\n`
    );
  });

  describe('with an existing import from the entry point', () => {
    it('should add the names to that import', () => {
      const result = migrateRootImports(
        `import { ClrDatagridModule, ClrModalModule } from '@clr/angular';
import { ClrModal } from '@clr/angular/modal';`,
        map
      );

      expect(result).toBe(`import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClrModalModule, ClrModal } from '@clr/angular/modal';`);
    });

    it('should add the names to a multi-line import', () => {
      const result = migrateRootImports(
        `import { ClrModalModule } from '@clr/angular';
import {
  ClrModal, // the modal
} from '@clr/angular/modal';`,
        map
      );

      expect(result).toBe(`import {
  ClrModalModule,
  ClrModal, // the modal
} from '@clr/angular/modal';`);
    });

    it('should remove the root import line when every name moved into existing imports', () => {
      const result = migrateRootImports(
        `import { ClrModalModule } from '@clr/angular';
import { ClrModal } from '@clr/angular/modal';
const a = 1;`,
        map
      );

      expect(result).toBe(`import { ClrModalModule, ClrModal } from '@clr/angular/modal';
const a = 1;`);
    });

    it('should not add a name the import already has', () => {
      const result = migrateRootImports(
        `import { ClrModalModule } from '@clr/angular';
import { ClrModalModule } from '@clr/angular/modal';`,
        map
      );

      expect(result).toBe(`import { ClrModalModule } from '@clr/angular/modal';`);
    });

    it('should merge two root imports that move to the same entry point', () => {
      const result = migrateRootImports(
        `import { ClrModalModule } from '@clr/angular';
import { ClrDatagridModule, ClrModalModule as Modal } from '@clr/angular';`,
        map
      );

      expect(result).toBe(`import { ClrModalModule as Modal, ClrModalModule } from '@clr/angular/modal';
import { ClrDatagridModule } from '@clr/angular/data/datagrid';`);
    });

    it('should not merge an import into an import type or a re-export', () => {
      const text = `import { ClrDatagridModule, ClrModalModule } from '@clr/angular';
import type { ClrDatagridStateInterface } from '@clr/angular/data/datagrid';
export { ClrModal } from '@clr/angular/modal';`;

      expect(migrateRootImports(text, map)).toBe(`import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClrModalModule } from '@clr/angular/modal';
import type { ClrDatagridStateInterface } from '@clr/angular/data/datagrid';
export { ClrModal } from '@clr/angular/modal';`);
    });
  });

  describe('with imports in code examples and comments', () => {
    it('should not move a real import into an import in a template literal', () => {
      const result = migrateRootImports(
        `import { ClrModalModule } from '@clr/angular';

const code = \`
import { ClrModal } from '@clr/angular/modal';
\`;`,
        map
      );

      expect(result).toBe(`import { ClrModalModule } from '@clr/angular/modal';

const code = \`
import { ClrModal } from '@clr/angular/modal';
\`;`);
    });

    it('should not move an import in a template literal into a real import', () => {
      const result = migrateRootImports(
        `import { ClrModalModule } from '@clr/angular';

const code = \`
import { ClrModal, ClrModalModule } from '@clr/angular';
\`;`,
        map
      );

      expect(result).toBe(`import { ClrModalModule } from '@clr/angular/modal';

const code = \`
import { ClrModal, ClrModalModule } from '@clr/angular/modal';
\`;`);
    });

    it('should not move an import in a template literal into an existing real import', () => {
      const result = migrateRootImports(
        `import { ClrModal } from '@clr/angular/modal';

const code = \`
import { ClrModalModule } from '@clr/angular';
\`;`,
        map
      );

      expect(result).toBe(`import { ClrModal } from '@clr/angular/modal';

const code = \`
import { ClrModalModule } from '@clr/angular/modal';
\`;`);
    });

    it('should not move a real import into an import in a block comment', () => {
      const result = migrateRootImports(
        `/*
import { ClrModal } from '@clr/angular/modal';
*/
import { ClrModalModule } from '@clr/angular';`,
        map
      );

      expect(result).toBe(`/*
import { ClrModal } from '@clr/angular/modal';
*/
import { ClrModalModule } from '@clr/angular/modal';`);
    });

    it('should still merge real imports after strings that contain quotes and backticks', () => {
      const result = migrateRootImports(
        `const tick = '\`';
const nested = \`\${\`it's\`} "\`;
import { ClrModalModule } from '@clr/angular';
import { ClrModal } from '@clr/angular/modal';`,
        map
      );

      expect(result).toBe(`const tick = '\`';
const nested = \`\${\`it's\`} "\`;
import { ClrModalModule, ClrModal } from '@clr/angular/modal';`);
    });
  });

  describe('hasRootReference', () => {
    it.each([
      ['a re-export of everything', `export * from '@clr/angular';`],
      ['a dynamic import', `const clr = await import("@clr/angular");`],
      ['a list with a closing brace in a comment', `import { ClrModalModule /* } */ } from '@clr/angular';`],
      ['a namespace import', `import * as clr from '@clr/angular';`],
      ['a name that stays on the root', `import { ClarityModule, Unknown } from '@clr/angular';`],
    ])('should be true for %s', (_, text) => {
      expect(hasRootReference(text)).toBe(true);
    });

    it.each([
      ['an import of only ClarityModule', `import { ClarityModule } from '@clr/angular';`],
      ['an import type of only ClarityModule', `import type { ClarityModule } from "@clr/angular"`],
      ['entry point imports', `import { ClrModalModule } from '@clr/angular/modal';`],
      ['other packages', `import { Foo } from '@clr/angular-extras';`],
    ])('should be false for %s', (_, text) => {
      expect(hasRootReference(text)).toBe(false);
    });
  });

  describe('in transformV19', () => {
    it('should add names to an existing import from the entry point', () => {
      const result =
        transformV19(`import { ClrAlertModule, ClrDropdownModule, commonStringsDefault } from '@clr/angular';
import { ALERT_TYPES } from '@clr/angular/emphasis/alert';`);

      expect(result).toBe(`import { ClrDropdownModule } from '@clr/angular/popover/dropdown';
import { commonStringsDefault } from '@clr/angular/utils';
import { ClrAlertModule, ALERT_TYPES } from '@clr/angular/emphasis/alert';`);
    });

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
