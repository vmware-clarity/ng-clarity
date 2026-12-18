/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { logging } from '@angular-devkit/core';
import { HostTree, SchematicContext } from '@angular-devkit/schematics';
import { describe, expect, it } from 'vitest';

import { migrateApi } from '../api-migration';
import { removedAnimationHelpersText, removedHelperText, TOGGLE_NAV_TEXT, tsTodo } from '../todos';

const TOGGLE_TODO = tsTodo(TOGGLE_NAV_TEXT);

function run(files: Record<string, string>): HostTree {
  const tree = new HostTree();
  for (const [path, content] of Object.entries(files)) {
    tree.create(path, content);
  }
  migrateApi()(tree, { logger: new logging.NullLogger() } as unknown as SchematicContext);
  return tree;
}

/** Runs the migration on one file and returns its new content. */
function migrateFile(content: string, extraFiles: Record<string, string> = {}): string {
  return run({ '/src/file.ts': content, ...extraFiles }).readText('/src/file.ts');
}

describe('v19 API migration', () => {
  describe('constructor arguments', () => {
    it('should remove the arguments that ClrAlert no longer takes from super()', () => {
      const result = migrateFile(`import { ClrAlert } from '@clr/angular/emphasis/alert';
export class MyAlert extends ClrAlert {
  constructor(i: any, cdr: any, m: any, s: any, r: any, el: any) {
    super(i, cdr, m, s, r, el);
  }
}`);

      expect(result).toBe(`import { ClrAlert } from '@clr/angular/emphasis/alert';
export class MyAlert extends ClrAlert {
  constructor(i: any, cdr: any, m: any, s: any, r: any, el: any) {
    super(i, m, s);
  }
}`);
    });

    it('should keep the formatting of arguments on separate lines', () => {
      const result = migrateFile(`import { ClrAlert } from '@clr/angular';
export class MyAlert extends ClrAlert {
  constructor(i: any, cdr: any, m: any, s: any, r: any, el: any) {
    super(
      i,
      cdr,
      m,
      s,
      r,
      el
    );
  }
}`);

      expect(result).toBe(`import { ClrAlert } from '@clr/angular';
export class MyAlert extends ClrAlert {
  constructor(i: any, cdr: any, m: any, s: any, r: any, el: any) {
    super(
      i,
      m,
      s
    );
  }
}`);
    });

    it('should remove all arguments of a CDK wrapper', () => {
      const result = migrateFile(`import { ClrStandaloneCdkTrapFocus } from '@clr/angular/utils';
export class MyTrap extends ClrStandaloneCdkTrapFocus {
  constructor(el: any, factory: any, doc: any) {
    super(el, factory, doc);
  }
}`);

      expect(result).toContain(`    super();`);
    });

    it('should resolve a class imported through a namespace or under another name', () => {
      const result = migrateFile(`import * as clr from '@clr/angular';
import { ClrWizard as Wizard } from '@clr/angular/wizard';
export class A extends clr.ClrDropdown {
  constructor(p: any, s: any, f: any, cdr: any, d: any) {
    super(p, s, f, cdr, d);
  }
}
export class B extends Wizard {
  constructor(a: any, b: any, c: any, d: any, e: any, f: any, g: any, differs: any) {
    super(a, b, c, d, e, f, g, differs);
  }
}`);

      expect(result).toContain(`    super(p, s, f, d);`);
      expect(result).toContain(`    super(a, b, c, d, e, f, g);`);
    });

    it('should remove the FiltersProvider argument that ClrDatagridColumnActions no longer takes', () => {
      const result = migrateFile(`import { ClrDatagridColumnActions } from '@clr/angular/data/datagrid';
export class MyActions extends ClrDatagridColumnActions {
  constructor(a: any, b: any, c: any, d: any, e: any, f: any, filters: any, h: any, i: any, j: any, k: any) {
    super(a, b, c, d, e, f, filters, h, i, j, k);
  }
}`);

      expect(result).toContain('super(a, b, c, d, e, f, h, i, j, k);');
    });

    it('should remove arguments from new expressions', () => {
      const result = migrateFile(`import { RecursiveTreeNodeModel } from '@clr/angular/data/tree-view';
const node = new RecursiveTreeNodeModel(model, null, getChildren, features);`);

      expect(result).toContain(`new RecursiveTreeNodeModel(model, null, getChildren);`);
    });

    it('should not change calls that already have the v19 number of arguments', () => {
      const text = `import { ClrAlert } from '@clr/angular';
export class MyAlert extends ClrAlert {
  constructor(i: any, m: any, s: any) {
    super(i, m, s);
  }
}`;

      expect(migrateFile(text)).toBe(text);
      expect(migrateFile(migrateFile(text))).toBe(text);
    });

    it('should not change classes with the same name from other modules or indirect subclasses', () => {
      const text = `import { ClrAlert } from './my-alert';
import { Base } from './base';
export class A extends ClrAlert {
  constructor(a: any, b: any, c: any, d: any, e: any, f: any) {
    super(a, b, c, d, e, f);
  }
}
export class B extends Base {
  constructor(a: any, b: any, c: any, d: any, e: any, f: any) {
    super(a, b, c, d, e, f);
  }
}`;

      expect(
        migrateFile(text, {
          '/src/my-alert.ts': `export class ClrAlert { constructor(...args: any[]) {} }`,
          '/src/base.ts': `import { ClrAlert } from '@clr/angular';
export class Base extends ClrAlert {
  constructor(a: any, b: any, c: any, d: any, e: any, f: any) {
    super(a, b, c);
  }
}`,
        })
      ).toBe(text);
    });
  });

  describe('removed lifecycle methods', () => {
    it('should remove super calls to lifecycle methods that the Clarity base class no longer has', () => {
      const result = migrateFile(`import { ClrHeader } from '@clr/angular/layout/nav';
export class MyHeader extends ClrHeader {
  ngOnDestroy() {
    super.ngOnDestroy();
    this.cleanUp();
  }
  cleanUp() {}
}`);

      expect(result).toBe(`import { ClrHeader } from '@clr/angular/layout/nav';
export class MyHeader extends ClrHeader {
  ngOnDestroy() {
    this.cleanUp();
  }
  cleanUp() {}
}`);
    });

    it('should remove the override modifier of the method that made the call', () => {
      const result = migrateFile(`import { ClrStackBlock, ClrStackViewLabel } from '@clr/angular/data/stack-view';
export class MyBlock extends ClrStackBlock {
  override ngOnInit() {
    super.ngOnInit();
  }
}
export class MyLabel extends ClrStackViewLabel {
  protected override ngOnInit(): void {
    super.ngOnInit();
    this.init();
  }
  init() {}
}`);

      expect(result).toBe(`import { ClrStackBlock, ClrStackViewLabel } from '@clr/angular/data/stack-view';
export class MyBlock extends ClrStackBlock {
  ngOnInit() {
  }
}
export class MyLabel extends ClrStackViewLabel {
  protected ngOnInit(): void {
    this.init();
  }
  init() {}
}`);
    });

    it('should keep super calls to lifecycle methods that still exist', () => {
      const result = migrateFile(`import { ClrAlerts } from '@clr/angular';
export class MyAlerts extends ClrAlerts {
  ngAfterContentInit() {
    super.ngAfterContentInit();
  }
  ngOnDestroy() {
    super.ngOnDestroy();
  }
}`);

      expect(result).toBe(`import { ClrAlerts } from '@clr/angular';
export class MyAlerts extends ClrAlerts {
  ngAfterContentInit() {
  }
  ngOnDestroy() {
    super.ngOnDestroy();
  }
}`);
    });

    it('should follow a user base class in another file that does not declare the method', () => {
      const result = migrateFile(
        `import { BaseHeader } from './base-header';
export class MyHeader extends BaseHeader {
  ngOnDestroy() {
    super.ngOnDestroy();
  }
}`,
        {
          '/src/base-header.ts': `import { ClrHeader } from '@clr/angular';
export class BaseHeader extends ClrHeader {}`,
        }
      );

      expect(result).not.toContain('super.ngOnDestroy()');
    });

    it('should keep the call when a user base class declares the method', () => {
      const text = `import { BaseHeader } from './base-header';
export class MyHeader extends BaseHeader {
  override ngOnDestroy() {
    super.ngOnDestroy();
  }
}`;

      expect(
        migrateFile(text, {
          '/src/base-header.ts': `import { ClrHeader } from '@clr/angular';
export class BaseHeader extends ClrHeader {
  ngOnDestroy() {}
}`,
        })
      ).toBe(text);
    });
  });

  describe('ClrHeader.toggleNav', () => {
    it('should add a TODO above calls on a ClrHeader property and in a subclass', () => {
      const result = migrateFile(`import { ClrHeader } from '@clr/angular';
export class AppComponent {
  @ViewChild(ClrHeader) header: ClrHeader;

  close() {
    this.header.toggleNav(1);
  }
}
export class MyHeader extends ClrHeader {
  open = () => this.toggleNav(2);
}`);

      expect(result).toBe(`import { ClrHeader } from '@clr/angular';
export class AppComponent {
  @ViewChild(ClrHeader) header: ClrHeader;

  close() {
    ${TOGGLE_TODO}
    this.header.toggleNav(1);
  }
}
export class MyHeader extends ClrHeader {
  ${TOGGLE_TODO}
  open = () => this.toggleNav(2);
}`);
    });

    it('should resolve the receiver type from the installed @clr/angular declarations', () => {
      const result = migrateFile(
        `import { ClrHeader } from '@clr/angular';
declare function getHeader(): ClrHeader;
const header = getHeader();
header.toggleNav(1);`,
        {
          '/node_modules/@clr/angular/package.json': `{ "name": "@clr/angular", "types": "index.d.ts" }`,
          '/node_modules/@clr/angular/index.d.ts': `export declare class ClrHeader { openNav(navLevel: number): void; }`,
        }
      );

      expect(result).toContain(`${TOGGLE_TODO}\nheader.toggleNav(1);`);
    });

    it('should not add a TODO for other toggleNav methods', () => {
      const text = `export class VerticalNavDemo {
  collapsed = false;
  toggleNav(): void {
    this.collapsed = !this.collapsed;
  }
  run() {
    this.toggleNav();
  }
}`;

      expect(migrateFile(text)).toBe(text);
    });

    it('should not add the TODO again when run twice', () => {
      const once = migrateFile(`import { ClrHeader } from '@clr/angular';
function close(header: ClrHeader) {
  header.toggleNav(1);
}`);

      expect(migrateFile(once)).toBe(once);
      expect(once.split(TOGGLE_TODO).length).toBe(2);
    });
  });

  describe('removed change detection helpers', () => {
    it('should remove the helper from the import and from arrays', () => {
      const result = migrateFile(`import { ClrDatagridModule, DatagridWillyWonka } from '@clr/angular';
@Component({ imports: [ClrDatagridModule, DatagridWillyWonka] })
export class A {}`);

      expect(result).toBe(`import { ClrDatagridModule } from '@clr/angular';
@Component({ imports: [ClrDatagridModule] })
export class A {}`);
    });

    it('should remove an import of only helpers', () => {
      const result = migrateFile(`import { WillyWonka, OompaLoompa } from '@clr/angular/utils';
import { Component } from '@angular/core';
@Component({ imports: [WillyWonka, OompaLoompa] })
export class A {}`);

      expect(result).toBe(`import { Component } from '@angular/core';
@Component({ imports: [] })
export class A {}`);
    });

    it('should keep the import and add a TODO above other usages', () => {
      const result = migrateFile(`import { WillyWonka } from '@clr/angular';
export class A {
  constructor(private ww: WillyWonka) {}
}`);

      expect(result).toBe(`import { WillyWonka } from '@clr/angular';
export class A {
  ${tsTodo(removedHelperText('WillyWonka'))}
  constructor(private ww: WillyWonka) {}
}`);
    });

    it('should not change symbols with the same name from other modules', () => {
      const text = `import { WillyWonka } from './factory';
const list = [WillyWonka];`;

      expect(migrateFile(text)).toBe(text);
    });
  });

  describe('removed animation helpers', () => {
    it('should add a TODO above imports of removed animation helpers', () => {
      const result = migrateFile(`import { fade, slide, animateHeight } from '@clr/angular/utils';
export const animations = [fade(), slide('left')];`);

      expect(result).toBe(`${tsTodo(removedAnimationHelpersText(['fade', 'slide']))}
import { fade, slide, animateHeight } from '@clr/angular/utils';
export const animations = [fade(), slide('left')];`);
      expect(migrateFile(result)).toBe(result);
    });

    it('should not change helpers with the same name from other modules', () => {
      const text = `import { fade } from './my-animations';`;

      expect(migrateFile(text)).toBe(text);
    });
  });

  describe('schematic', () => {
    it('should only change TypeScript files outside node_modules', () => {
      const code = `import { ClrHeader } from '@clr/angular';
export class H extends ClrHeader {
  ngOnDestroy() {
    super.ngOnDestroy();
  }
}`;
      const tree = run({ '/src/h.ts': code, '/src/h.md': code, '/node_modules/x/h.ts': code });

      expect(tree.readText('/src/h.ts')).not.toContain('super.ngOnDestroy()');
      expect(tree.readText('/src/h.md')).toBe(code);
      expect(tree.readText('/node_modules/x/h.ts')).toBe(code);
    });

    it('should keep a byte order mark at the start of a file', () => {
      const tree = run({
        '/src/h.ts': `\uFEFFimport { ClrHeader } from '@clr/angular';
export class H extends ClrHeader {
  ngOnDestroy() {
    super.ngOnDestroy();
  }
}`,
      });

      // readText() drops a byte order mark, so read the bytes.
      expect(tree.read('/src/h.ts')?.toString('utf-8')).toBe(`\uFEFFimport { ClrHeader } from '@clr/angular';
export class H extends ClrHeader {
  ngOnDestroy() {
  }
}`);
    });

    it('should use the compiler options of tsconfig.base.json when there is no tsconfig.json', () => {
      const tree = run({
        '/tsconfig.base.json': `{ "compilerOptions": { "paths": { "@app/*": ["./src/app/*"] } } }`,
        '/src/app/base-header.ts': `import { ClrHeader } from '@clr/angular';
export class BaseHeader extends ClrHeader {}`,
        '/src/main.ts': `import { BaseHeader } from '@app/base-header';
export class MyHeader extends BaseHeader {
  ngOnDestroy() {
    super.ngOnDestroy();
  }
}`,
      });

      expect(tree.readText('/src/main.ts')).not.toContain('super.ngOnDestroy()');
    });

    it('should use the compiler options of the workspace tsconfig.json', () => {
      const tree = run({
        '/tsconfig.json': `{
  // Comments are allowed in tsconfig.json
  "compilerOptions": { "paths": { "@app/*": ["./src/app/*"] } }
}`,
        '/src/app/base-header.ts': `import { ClrHeader } from '@clr/angular';
export class BaseHeader extends ClrHeader {}`,
        '/src/main.ts': `import { BaseHeader } from '@app/base-header';
export class MyHeader extends BaseHeader {
  ngOnDestroy() {
    super.ngOnDestroy();
  }
}`,
      });

      expect(tree.readText('/src/main.ts')).not.toContain('super.ngOnDestroy()');
    });
  });
});
